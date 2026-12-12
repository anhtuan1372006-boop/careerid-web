import React, { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Layers,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { CvRenderer } from '@/components/cv/CvRenderer';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import { PostcardMapPinProp, RibbonSlogan } from '@/components/decorations/Decorations';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { NGA_HO_PREVIEW_DATA } from '@/content/sample-cvs';
import { exportCvElement, type ExportFormat, type PaperSize } from '@/services/export';
import { useCvStore } from '@/store/useCvStore';
import type { DisplayStyle } from '@/types/cv';
import { NotFoundPage } from './NotFoundPage';

const ZOOM_STEPS = [50, 75, 100, 125, 150, 175, 200];

export const CvPreviewPage: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const getCv = useCvStore((s) => s.getCv);
  const updateCv = useCvStore((s) => s.updateCv);

  const cvFromStore = useMemo(() => {
    if (!id) return null;
    return getCv(id) || (id === 'demo' ? getCv('demo-cv-hanh-trinh') : null);
  }, [id, getCv]);

  const [displayStyle, setDisplayStyle] = useState<DisplayStyle>(
    cvFromStore?.displayStyle || 'hanh-trinh',
  );
  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [paperSize, setPaperSize] = useState<PaperSize>('a4');
  const [zoom, setZoom] = useState<number>(100);
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [exporting, setExporting] = useState<boolean>(false);

  const exportRef = useRef<HTMLDivElement>(null);

  if (!cvFromStore) {
    return <NotFoundPage />;
  }

  // Enrich demo CV preview data so it matches PC/06 cleanly on 1 A4 page
  const previewData =
    cvFromStore.id === 'demo-cv-hanh-trinh'
      ? {
          ...cvFromStore.data,
          experiences: NGA_HO_PREVIEW_DATA.experiences,
          skills: NGA_HO_PREVIEW_DATA.skills,
          projects: NGA_HO_PREVIEW_DATA.projects,
          gallery: NGA_HO_PREVIEW_DATA.gallery,
        }
      : cvFromStore.data;

  const handleStyleChange = (style: DisplayStyle) => {
    setDisplayStyle(style);
    updateCv(cvFromStore.id, { displayStyle: style });
    toast.success('Đã cập nhật kiểu hiển thị CV');
  };

  const handleExport = async () => {
    if (!exportRef.current) return;
    setExporting(true);
    try {
      const file = await exportCvElement(exportRef.current, {
        title: cvFromStore.title,
        format,
        paperSize,
      });
      toast.success(`Đã xuất tệp ${file}`);
    } catch {
      toast.error('Có lỗi khi tạo tệp tải xuống. Vui lòng thử lại.');
    } finally {
      setExporting(false);
    }
  };

  const styles: Array<{ id: DisplayStyle; label: string }> = [
    { id: 'hanh-trinh', label: t('preview.styleJourney') },
    { id: 'hien-dai', label: t('preview.styleModern') },
    { id: 'bien-tap', label: t('preview.styleEditorial') },
  ];

  const basePreviewWidth = Math.round((525 * zoom) / 100);

  return (
    <>
      <PageMeta title={`${t('preview.title')} – ${cvFromStore.title} – CareerID`} />

      {/* Clean hidden 794px render surface for crisp 3x export */}
      <div className="pointer-events-none fixed -left-[9999px] top-0 z-[-1]" aria-hidden="true">
        <div ref={exportRef}>
          <CvRenderer
            templateId={cvFromStore.templateId}
            colorTheme={cvFromStore.colorTheme}
            displayStyle={displayStyle}
            language={cvFromStore.language}
            data={previewData}
            variant={displayStyle === 'hanh-trinh' ? 'preview-rich' : 'standard'}
          />
        </div>
      </div>

      <div className="relative min-h-[968px] pb-14">
        <HeroBand variant="tall" />

        <div className="relative mx-auto max-w-[1536px] px-4 sm:px-6 lg:px-[44px]">
          <RibbonSlogan className="hidden md:block absolute left-0 top-0 z-10 w-[355px] pc:w-[405px]" />
          <PostcardMapPinProp className="hidden xl:block absolute left-0 bottom-[10px] z-10 w-[258px]" />

          {/* Centered Title */}
          <div className="relative z-10 pt-[18px] text-center">
            <h1 className="text-[36px] sm:text-[48px] pc:text-[62px] font-extrabold leading-tight tracking-[-1.2px] text-ink-deep">
              {t('preview.title')}
            </h1>
          </div>

          {/* 3-Column Preview Layout matching PC/06 */}
          <div className="relative z-10 mt-5 grid grid-cols-1 lg:grid-cols-[215px_minmax(0,715px)_1fr] gap-6 items-start">
            {/* Left Back Link */}
            <div className="pt-3">
              <Link
                to={`/cv/${cvFromStore.id}/chinh-sua`}
                className="inline-flex items-center gap-2 text-[20px] font-bold text-ink hover:text-brand-orange transition-colors"
              >
                <ArrowLeft className="h-5 w-5 text-brand-orange stroke-[2.5]" />
                <span>{t('preview.backToEdit')}</span>
              </Link>
            </div>

            {/* Center Mint Frame with Zoomable/Paginated CV */}
            <div className="flex flex-col items-center rounded-[24px] bg-mint-frameSoft p-5 sm:p-7 shadow-inner border border-mint-line/25">
              <div className="w-full overflow-auto rounded-[10px] flex justify-center">
                <div className="overflow-hidden rounded-[8px] bg-white shadow-cv">
                  <ScaledCvFrame
                    templateId={cvFromStore.templateId}
                    colorTheme={cvFromStore.colorTheme}
                    displayStyle={displayStyle}
                    language={cvFromStore.language}
                    data={previewData}
                    variant={displayStyle === 'hanh-trinh' ? 'preview-rich' : 'standard'}
                    pageIndex={pageIndex}
                    onPagesChange={(pages) => {
                      setTotalPages(pages);
                      if (pageIndex >= pages) setPageIndex(pages - 1);
                    }}
                    explicitWidth={basePreviewWidth}
                  />
                </div>
              </div>

              {/* Bottom Pagination & Zoom Toolbar matching PC/06 */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
                <div className="inline-flex items-center gap-3 rounded-full bg-white px-4 py-1.5 text-[16px] font-semibold text-ink shadow-card-sm">
                  <button
                    type="button"
                    disabled={pageIndex === 0}
                    onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                    aria-label="Trang trước"
                    className="rounded-full p-1 hover:bg-paper-deep disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span>
                    {pageIndex + 1} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={pageIndex >= totalPages - 1}
                    onClick={() => setPageIndex((p) => Math.min(totalPages - 1, p + 1))}
                    aria-label="Trang sau"
                    className="rounded-full p-1 hover:bg-paper-deep disabled:opacity-35"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <span className="hidden sm:inline-block h-6 w-[1.5px] bg-ink/25" />

                <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-[16px] font-semibold text-ink shadow-card-sm">
                  <button
                    type="button"
                    disabled={zoom <= 50}
                    onClick={() => setZoom((z) => Math.max(50, z - 25))}
                    aria-label="Thu nhỏ"
                    className="rounded-full p-1 hover:bg-paper-deep disabled:opacity-35"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <select
                    aria-label="Mức thu phóng"
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="bg-transparent text-[15.5px] font-semibold outline-none cursor-pointer"
                  >
                    {ZOOM_STEPS.map((z) => (
                      <option key={z} value={z}>
                        {z}%
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={zoom >= 200}
                    onClick={() => setZoom((z) => Math.min(200, z + 25))}
                    aria-label="Phóng to"
                    className="rounded-full p-1 hover:bg-paper-deep disabled:opacity-35"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Export & Display Style Card matching PC/06 */}
            <aside className="career-card p-6 sm:p-7">
              <h2 className="text-[26px] pc:text-[30px] font-extrabold leading-tight text-ink">
                {cvFromStore.title}
              </h2>

              <div className="mt-6 space-y-4">
                {/* Format Select */}
                <div className="grid grid-cols-[128px_1fr] items-center gap-3">
                  <label htmlFor="export-format" className="text-[18px] font-medium text-ink">
                    {t('preview.fileFormat')}
                  </label>
                  <div className="relative">
                    <FileText className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink" />
                    <select
                      id="export-format"
                      value={format}
                      onChange={(e) => setFormat(e.target.value as ExportFormat)}
                      className="career-input h-[48px] appearance-none pl-11 pr-10 text-[18px] font-semibold"
                    >
                      <option value="pdf">PDF</option>
                      <option value="png">PNG</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-body" />
                  </div>
                </div>

                {/* Paper Size Select */}
                <div className="grid grid-cols-[128px_1fr] items-center gap-3">
                  <label htmlFor="paper-size" className="text-[18px] font-medium text-ink">
                    {t('preview.paperSize')}
                  </label>
                  <div className="relative">
                    <Layers className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink" />
                    <select
                      id="paper-size"
                      value={paperSize}
                      onChange={(e) => setPaperSize(e.target.value as PaperSize)}
                      className="career-input h-[48px] appearance-none pl-11 pr-10 text-[18px] font-semibold"
                    >
                      <option value="a4">A4</option>
                      <option value="letter">Letter</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-body" />
                  </div>
                </div>
              </div>

              {/* Download Button */}
              <button
                type="button"
                disabled={exporting}
                onClick={handleExport}
                className="btn-primary mt-6 h-[56px] w-full rounded-[12px] text-[22px] font-bold"
              >
                <Download className="h-6 w-6" />
                <span>
                  {exporting
                    ? t('preview.exporting')
                    : format === 'pdf'
                      ? t('preview.downloadPdf')
                      : t('preview.downloadPng')}
                </span>
              </button>

              {/* Display Style Picker (3 Thumbnails with yellow corner tape on active matching PC/06!) */}
              <div className="mt-8">
                <h3 className="text-[24px] font-extrabold text-ink">{t('preview.displayStyle')}</h3>
                <div className="mt-4 grid grid-cols-3 gap-3.5">
                  {styles.map((st) => {
                    const active = displayStyle === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleStyleChange(st.id)}
                        className="group relative flex flex-col items-center text-center focus:outline-none"
                      >
                        <div
                          className={`relative w-full overflow-hidden rounded-[12px] bg-white transition-all ${
                            active
                              ? 'ring-[2.5px] ring-brand-border shadow-card-sm'
                              : 'border border-paper-border shadow-sm hover:-translate-y-0.5'
                          }`}
                        >
                          {/* Yellow diagonal tape piece on top-left corner when selected */}
                          {active && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -left-5 top-2 z-20 h-4 w-16 -rotate-45 bg-[#F5C55B]/90 shadow-sm"
                            />
                          )}
                          <ScaledCvFrame
                            templateId={cvFromStore.templateId}
                            colorTheme={cvFromStore.colorTheme}
                            displayStyle={st.id}
                            language={cvFromStore.language}
                            data={previewData}
                            variant={st.id === 'hanh-trinh' ? 'preview-rich' : 'standard'}
                            baseWidth={794}
                            baseHeight={1060}
                          />
                        </div>
                        <span
                          className={`mt-2.5 text-[18px] ${
                            active ? 'font-bold text-brand-orange' : 'font-medium text-ink'
                          }`}
                        >
                          {st.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
};
