import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookmarkPlus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Layers,
  Printer,
  QrCode,
  ShieldCheck,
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
import { buildPublicRouteUrl } from '@/config/env';
import { NGA_HO_PREVIEW_DATA } from '@/content/sample-cvs';
import { COLOR_THEMES } from '@/cv-templates/themes';
import { generateId } from '@/lib/vietnamese';
import { exportCvElement, printCvElement, type ExportFormat, type PaperSize } from '@/services/export';
import { useAuthStore } from '@/store/useAuthStore';
import { useCvStore } from '@/store/useCvStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { ColorTheme, DisplayStyle } from '@/types/cv';
import { NotFoundPage } from './NotFoundPage';

const ZOOM_STEPS = [50, 75, 100, 125, 150, 175, 200];

export const CvPreviewPage: React.FC = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const getCv = useCvStore((s) => s.getCv);
  const updateCv = useCvStore((s) => s.updateCv);
  const upsertEntry = usePortfolioStore((s) => s.upsertEntry);

  const cvFromStore = useMemo(() => {
    if (!id) return null;
    return getCv(id) || (id === 'demo' ? getCv('demo-cv-hanh-trinh') : null);
  }, [id, getCv]);

  const [displayStyle, setDisplayStyle] = useState<DisplayStyle>(
    cvFromStore?.displayStyle || 'hanh-trinh',
  );
  const [colorTheme, setColorTheme] = useState<ColorTheme>(cvFromStore?.colorTheme || 'mint');
  const [showQr, setShowQr] = useState<boolean>(Boolean(cvFromStore?.showQr));
  const [qrUrl, setQrUrl] = useState<string>(
    cvFromStore?.qrUrl || buildPublicRouteUrl('/ho-so-mau'),
  );
  const [showTrustBadges, setShowTrustBadges] = useState<boolean>(
    Boolean(cvFromStore?.showTrustBadges),
  );
  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [paperSize, setPaperSize] = useState<PaperSize>('a4');
  const [zoom, setZoom] = useState<number>(100);
  const [pageIndex, setPageIndex] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [exporting, setExporting] = useState<boolean>(false);
  const [savingToPortfolio, setSavingToPortfolio] = useState<boolean>(false);

  const exportRef = useRef<HTMLDivElement>(null);

  if (!cvFromStore) {
    return <NotFoundPage />;
  }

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

  const activeQrUrl = showQr ? qrUrl.trim() || buildPublicRouteUrl('/ho-so-mau') : undefined;

  const handleStyleChange = (style: DisplayStyle) => {
    setDisplayStyle(style);
    updateCv(cvFromStore.id, { displayStyle: style });
    toast.success('Đã cập nhật kiểu hiển thị CV');
  };

  const handleThemeChange = (nextTheme: ColorTheme) => {
    setColorTheme(nextTheme);
    updateCv(cvFromStore.id, { colorTheme: nextTheme });
    toast.success(`Đã đổi bảng màu sang ${COLOR_THEMES[nextTheme].label}`);
  };

  const handleToggleQr = (checked: boolean) => {
    setShowQr(checked);
    updateCv(cvFromStore.id, { showQr: checked, qrUrl });
  };

  const handleToggleTrust = (checked: boolean) => {
    setShowTrustBadges(checked);
    updateCv(cvFromStore.id, { showTrustBadges: checked });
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
      toast.success(`Đã xuất tệp ${file} sắc nét đúng chuẩn mẫu!`);
    } catch {
      toast.error('Có lỗi khi tạo tệp tải xuống. Bạn có thể dùng nút "In / Lưu PDF có chữ".');
    } finally {
      setExporting(false);
    }
  };

  const handlePrintPdf = () => {
    if (!exportRef.current) return;
    printCvElement(exportRef.current, `${cvFromStore.title} - CareerID`);
  };

  // Spec Section 3.2 & 4.4 Step 6: 1-click bridge from Quick CV to Digital Portfolio
  const handleSaveToPortfolio = async () => {
    if (!user) {
      toast.info('Đăng ký / đăng nhập miễn phí để lưu các mục CV này vào Hồ sơ số dài hạn.');
      navigate(`/dang-ky?next=/cv/${cvFromStore.id}/xem-truoc`);
      return;
    }

    setSavingToPortfolio(true);
    try {
      const skillsCsv = cvFromStore.data.skills.map((s) => s.name).filter(Boolean).join(', ');
      let added = 0;

      for (const exp of cvFromStore.data.experiences) {
        if (!exp.company.trim() && !exp.position.trim()) continue;
        if (exp.sourceEntryId) continue;
        const startDate = /^\d{4}$/.test(exp.startYear) ? `${exp.startYear}-01-01` : '';
        const endDate =
          !exp.current && exp.endYear && /^\d{4}$/.test(exp.endYear) ? `${exp.endYear}-12-01` : '';
        await upsertEntry({
          id: generateId('entry'),
          title: exp.position || exp.company,
          type: 'Việc làm thêm',
          org: exp.company,
          place: cvFromStore.data.personal.location || '',
          start: startDate,
          end: endDate,
          ongoing: exp.current,
          team: false,
          role: exp.position,
          skills: skillsCsv,
          work: exp.bullets.filter(Boolean).join('\n'),
          result: '',
          url: '',
          files: [],
          history: [],
          at: Date.now(),
          draft: !startDate,
          trustLevel: 0,
          source: 'quick_cv',
        });
        added += 1;
      }

      for (const prj of cvFromStore.data.projects) {
        if (!prj.name.trim() || prj.sourceEntryId) continue;
        await upsertEntry({
          id: generateId('entry'),
          title: prj.name,
          type: 'Dự án',
          org: '',
          place: '',
          start: prj.year && /^\d{4}$/.test(prj.year) ? `${prj.year}-01-01` : '',
          end: '',
          ongoing: false,
          team: false,
          role: prj.role || '',
          skills: skillsCsv,
          work: prj.description || '',
          result: prj.result || '',
          url: '',
          files: [],
          history: [],
          at: Date.now(),
          draft: true,
          trustLevel: 0,
          source: 'quick_cv',
        });
        added += 1;
      }

      toast.success(
        added > 0
          ? `Đã chuyển ${added} mục từ CV này vào Hồ sơ số (nhãn Tự khai — sẵn sàng bổ sung minh chứng)!`
          : 'Các mục trong CV này đã có trong Hồ sơ số của bạn.',
      );
      navigate('/hoc-ky');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Chưa thể chuyển mục sang Hồ sơ số.');
    } finally {
      setSavingToPortfolio(false);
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

      {/* Clean hidden 794px render surface for crisp 3x export & A4 Print */}
      <div className="pointer-events-none fixed -left-[9999px] top-0 z-[-1]" aria-hidden="true">
        <div ref={exportRef}>
          <CvRenderer
            templateId={cvFromStore.templateId}
            colorTheme={colorTheme}
            displayStyle={displayStyle}
            language={cvFromStore.language}
            data={previewData}
            variant={displayStyle === 'hanh-trinh' && cvFromStore.templateId === 'hanh-trinh' ? 'preview-rich' : 'standard'}
            qrUrl={activeQrUrl}
            qrLabel={cvFromStore.qrLabel}
            showTrustBadges={showTrustBadges}
          />
        </div>
      </div>

      <div className="relative min-h-[968px] pb-14">
        <HeroBand variant="tall" />

        <div className="relative mx-auto max-w-[1536px] px-4 sm:px-6 lg:px-[44px]">
          <RibbonSlogan className="hidden md:block absolute left-0 top-0 z-10 w-[355px] pc:w-[405px]" />
          <PostcardMapPinProp className="hidden xl:block absolute left-0 bottom-[10px] z-10 w-[258px]" />

          <div className="relative z-10 pt-[18px] text-center">
            <h1 className="text-[34px] sm:text-[46px] pc:text-[58px] font-extrabold leading-tight tracking-[-1.2px] text-ink-deep">
              {t('preview.title')}
            </h1>
          </div>

          <div className="relative z-10 mt-5 grid grid-cols-1 lg:grid-cols-[200px_minmax(0,715px)_1fr] gap-6 items-start">
            <div className="pt-3 space-y-3">
              <Link
                to={`/cv/${cvFromStore.id}/chinh-sua`}
                className="inline-flex items-center gap-2 text-[18px] font-bold text-ink hover:text-brand-orange transition-colors"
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
                    colorTheme={colorTheme}
                    displayStyle={displayStyle}
                    language={cvFromStore.language}
                    data={previewData}
                    variant={displayStyle === 'hanh-trinh' && cvFromStore.templateId === 'hanh-trinh' ? 'preview-rich' : 'standard'}
                    qrUrl={activeQrUrl}
                    qrLabel={cvFromStore.qrLabel}
                    showTrustBadges={showTrustBadges}
                    pageIndex={pageIndex}
                    onPagesChange={(pages) => {
                      setTotalPages(pages);
                      if (pageIndex >= pages) setPageIndex(pages - 1);
                    }}
                    explicitWidth={basePreviewWidth}
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
                <div className="inline-flex items-center gap-3 rounded-full bg-white px-4 py-1.5 text-[15px] font-semibold text-ink shadow-card-sm">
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

                <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-[15px] font-semibold text-ink shadow-card-sm">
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
                    className="bg-transparent text-[15px] font-semibold outline-none cursor-pointer"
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

            {/* Right Export, QR, Theme & Display Style Card */}
            <aside className="career-card p-6 sm:p-7 space-y-5">
              <div>
                <h2 className="text-[24px] pc:text-[28px] font-extrabold leading-tight text-ink">
                  {cvFromStore.title}
                </h2>
                {totalPages > 1 && (
                  <p className="mt-1.5 rounded-[10px] bg-[#FFF8EB] px-3 py-1.5 text-[13px] font-medium text-[#7A4A00]">
                    Nội dung hiện dài {totalPages} trang A4. Sinh viên nên rút gọn trong 1 trang để nhà tuyển dụng đọc nhanh nhất.
                  </p>
                )}
              </div>

              <div className="space-y-3.5">
                <div className="grid grid-cols-[120px_1fr] items-center gap-3">
                  <label htmlFor="export-format" className="text-[16px] font-semibold text-ink">
                    {t('preview.fileFormat')}
                  </label>
                  <div className="relative">
                    <FileText className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink" />
                    <select
                      id="export-format"
                      value={format}
                      onChange={(e) => setFormat(e.target.value as ExportFormat)}
                      className="career-input h-[44px] appearance-none pl-10 pr-8 text-[14.5px] font-semibold"
                    >
                      <option value="pdf">PDF · Chuẩn màu 3x</option>
                      <option value="png">PNG · Ảnh nét cao</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-body" />
                  </div>
                </div>

                <div className="grid grid-cols-[120px_1fr] items-center gap-3">
                  <label htmlFor="paper-size" className="text-[16px] font-semibold text-ink">
                    {t('preview.paperSize')}
                  </label>
                  <div className="relative">
                    <Layers className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink" />
                    <select
                      id="paper-size"
                      value={paperSize}
                      onChange={(e) => setPaperSize(e.target.value as PaperSize)}
                      className="career-input h-[44px] appearance-none pl-10 pr-8 text-[14.5px] font-semibold"
                    >
                      <option value="a4">A4 (210×297 mm)</option>
                      <option value="letter">Letter (216×279)</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-body" />
                  </div>
                </div>
              </div>

              {/* QR & Trust Badge Controls (Spec Section 4.4 & 4.7) */}
              <div className="rounded-[16px] border border-mint-line/60 bg-[#F4FCF9] p-4 space-y-3">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="inline-flex items-center gap-2 text-[14.5px] font-bold text-ink-forest">
                    <QrCode className="h-4 w-4 text-brand-orange" />
                    Chèn mã QR Hồ sơ số vào CV
                  </span>
                  <input
                    type="checkbox"
                    checked={showQr}
                    onChange={(e) => handleToggleQr(e.target.checked)}
                    className="h-4 w-4 accent-brand-orange"
                  />
                </label>

                {showQr && (
                  <div className="space-y-1.5">
                    <input
                      type="url"
                      value={qrUrl}
                      onChange={(e) => {
                        setQrUrl(e.target.value);
                        updateCv(cvFromStore.id, { qrUrl: e.target.value, showQr: true });
                      }}
                      placeholder="https://..."
                      className="career-input h-[38px] bg-white text-[12.5px]"
                    />
                    <div className="flex items-center justify-between text-[12px] text-ink-muted">
                      <span>Quét QR sẽ mở trang minh chứng</span>
                      <Link to="/chia-se" className="font-bold text-[#C2410C] hover:underline">
                        Tạo link riêng →
                      </Link>
                    </div>
                  </div>
                )}

                <label className="flex items-center justify-between gap-3 cursor-pointer border-t border-mint-line/40 pt-2.5">
                  <span className="inline-flex items-center gap-2 text-[14.5px] font-bold text-ink-forest">
                    <ShieldCheck className="h-4 w-4 text-ink-forest" />
                    Hiện nhãn mức tin cậy trên mục
                  </span>
                  <input
                    type="checkbox"
                    checked={showTrustBadges}
                    onChange={(e) => handleToggleTrust(e.target.checked)}
                    className="h-4 w-4 accent-brand-orange"
                  />
                </label>
              </div>

              {/* Primary Download + ATS Print PDF + Save to Digital Portfolio Bridge */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExport}
                  className="btn-primary h-[52px] w-full rounded-[12px] text-[19px] font-bold"
                >
                  <Download className="h-5 w-5" />
                  <span>
                    {exporting
                      ? t('preview.exporting')
                      : format === 'pdf'
                        ? t('preview.downloadPdf')
                        : t('preview.downloadPng')}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="btn-outline-ink h-[44px] w-full rounded-[11px] text-[14.5px] bg-white"
                >
                  <Printer className="h-4 w-4" />
                  <span>In / Lưu PDF có chữ chọn được (ATS)</span>
                </button>

                <button
                  type="button"
                  disabled={savingToPortfolio}
                  onClick={handleSaveToPortfolio}
                  className="flex h-[44px] w-full items-center justify-center gap-2 rounded-[11px] border border-mint-line bg-mint-active/70 text-[14.5px] font-bold text-ink-forest hover:bg-mint-active transition-colors"
                >
                  <BookmarkPlus className="h-4 w-4" />
                  <span>
                    {savingToPortfolio
                      ? 'Đang chuyển sang Hồ sơ số…'
                      : 'Lưu các mục CV này vào Hồ sơ số (1 chạm)'}
                  </span>
                </button>
              </div>

              {/* Color Swatches */}
              <div>
                <h3 className="text-[17px] font-extrabold text-ink">Bảng màu CV</h3>
                <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                  {(['mint', 'lilac', 'cream'] as ColorTheme[]).map((th) => {
                    const pal = COLOR_THEMES[th];
                    const active = colorTheme === th;
                    return (
                      <button
                        key={th}
                        type="button"
                        onClick={() => handleThemeChange(th)}
                        className={`rounded-[12px] border p-2 text-center text-[13px] font-bold transition-all ${
                          active
                            ? 'border-brand-orange bg-brand-peachSoft text-[#C2410C]'
                            : 'border-paper-border bg-white text-ink hover:border-brand-orange/50'
                        }`}
                      >
                        <span
                          className="mb-1.5 block h-5 w-full rounded-[6px]"
                          style={{ backgroundColor: pal.waveTop }}
                        />
                        {pal.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Display Style Picker */}
              <div>
                <h3 className="text-[18px] font-extrabold text-ink">{t('preview.displayStyle')}</h3>
                <div className="mt-3 grid grid-cols-3 gap-3">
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
                          {active && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -left-5 top-2 z-20 h-4 w-16 -rotate-45 bg-[#F5C55B]/90 shadow-sm"
                            />
                          )}
                          <ScaledCvFrame
                            templateId={cvFromStore.templateId}
                            colorTheme={colorTheme}
                            displayStyle={st.id}
                            language={cvFromStore.language}
                            data={previewData}
                            variant={st.id === 'hanh-trinh' && cvFromStore.templateId === 'hanh-trinh' ? 'preview-rich' : 'standard'}
                            baseWidth={794}
                            baseHeight={1060}
                          />
                        </div>
                        <span
                          className={`mt-2 text-[15px] ${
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
