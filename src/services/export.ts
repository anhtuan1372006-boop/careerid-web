import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { safeFilename } from '@/lib/vietnamese';

export type ExportFormat = 'pdf' | 'png';
export type PaperSize = 'a4' | 'letter';

async function waitForImages(element: HTMLElement): Promise<void> {
  const imgs = Array.from(element.querySelectorAll('img'));
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          window.setTimeout(done, 2500);
        }),
    ),
  );
}

/**
 * Renders the exact React CV DOM node to a crisp 3x PNG or multi-page A4/Letter PDF Blob.
 */
export async function renderCvToPdfBlob(
  element: HTMLElement,
  paperSize: PaperSize = 'a4',
): Promise<Blob> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  await waitForImages(element);

  const dataUrl = await toPng(element, {
    pixelRatio: 3,
    cacheBust: true,
    backgroundColor: '#FFFFFF',
    skipFonts: false,
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = (e) => reject(e);
    i.src = dataUrl;
  });

  const isLetter = paperSize === 'letter';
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

  // Avoid spurious 2nd blank page from sub-millimeter rounding
  let remainingHeight = imgHeightMm;
  let positionY = 0;
  let pageCount = 0;

  while (remainingHeight > 2.5) {
    if (pageCount > 0) pdf.addPage();
    pdf.addImage(dataUrl, 'PNG', 0, positionY, imgWidthMm, imgHeightMm, undefined, 'FAST');
    remainingHeight -= pageHeightMm;
    positionY -= pageHeightMm;
    pageCount += 1;
    if (pageCount >= 10) break;
  }

  return pdf.output('blob');
}

export async function exportCvElement(
  element: HTMLElement,
  options: {
    title: string;
    format: ExportFormat;
    paperSize: PaperSize;
  },
): Promise<string> {
  const baseName = safeFilename(options.title);

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  await waitForImages(element);

  if (options.format === 'png') {
    const dataUrl = await toPng(element, {
      pixelRatio: 3,
      cacheBust: true,
      backgroundColor: '#FFFFFF',
      skipFonts: false,
    });
    const fileName = `${baseName}.png`;
    const link = document.createElement('a');
    link.download = fileName;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return fileName;
  }

  const blob = await renderCvToPdfBlob(element, options.paperSize);
  const fileName = `${baseName}.pdf`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = fileName;
  link.href = url;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  return fileName;
}

/**
 * Opens the browser's native Print-to-PDF dialog with a clean cloned A4 CV surface
 * so the output PDF has selectable/searchable Vietnamese text (ATS-friendly).
 */
export function printCvElement(element: HTMLElement, title?: string): void {
  const prevTitle = document.title;
  if (title) document.title = title;

  const existing = document.getElementById('careerid-print-surface');
  if (existing) existing.remove();

  const surface = document.createElement('div');
  surface.id = 'careerid-print-surface';
  surface.style.display = 'none';
  surface.appendChild(element.cloneNode(true));
  document.body.appendChild(surface);
  document.body.classList.add('careerid-printing-cv');

  const cleanup = () => {
    document.body.classList.remove('careerid-printing-cv');
    surface.remove();
    document.title = prevTitle;
  };

  window.addEventListener('afterprint', cleanup, { once: true });
  window.print();
  // Fallback cleanup if afterprint doesn't fire in some browsers
  window.setTimeout(() => {
    if (document.body.classList.contains('careerid-printing-cv')) {
      cleanup();
    }
  }, 1500);
}
