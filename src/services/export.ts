import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { safeFilename } from '@/lib/vietnamese';

export type ExportFormat = 'pdf' | 'png';
export type PaperSize = 'a4' | 'letter';

export async function exportCvElement(
  element: HTMLElement,
  options: {
    title: string;
    format: ExportFormat;
    paperSize: PaperSize;
  },
): Promise<string> {
  const baseName = safeFilename(options.title);

  // Ensure fonts are loaded before rasterizing
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const dataUrl = await toPng(element, {
    pixelRatio: 3,
    cacheBust: true,
    backgroundColor: '#FFFFFF',
    skipFonts: false,
  });

  if (options.format === 'png') {
    const fileName = `${baseName}.png`;
    const link = document.createElement('a');
    link.download = fileName;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return fileName;
  }

  // Load image to determine aspect and multi-page slices
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = (e) => reject(e);
    i.src = dataUrl;
  });

  const isLetter = options.paperSize === 'letter';
  const pageWidthMm = isLetter ? 215.9 : 210;
  const pageHeightMm = isLetter ? 279.4 : 297;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: isLetter ? 'letter' : 'a4',
    compress: true,
  });

  const imgWidthMm = pageWidthMm;
  const imgHeightMm = (img.height * imgWidthMm) / img.width;

  let remainingHeight = imgHeightMm;
  let positionY = 0;
  let pageCount = 0;

  while (remainingHeight > 1) {
    if (pageCount > 0) pdf.addPage();
    pdf.addImage(dataUrl, 'PNG', 0, positionY, imgWidthMm, imgHeightMm, undefined, 'FAST');
    remainingHeight -= pageHeightMm;
    positionY -= pageHeightMm;
    pageCount += 1;
    if (pageCount >= 10) break;
  }

  const fileName = `${baseName}.pdf`;
  pdf.save(fileName);
  return fileName;
}
