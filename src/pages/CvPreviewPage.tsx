import React, { useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  Download,
  FileText,
  Image as ImageIcon,
  Plus,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserCircle2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { toast } from 'sonner';
import { CvRenderer } from '@/components/cv/CvRenderer';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { buildPublicRouteUrl } from '@/config/env';
import { COLOR_THEMES, STUDIO_THEME_IDS } from '@/cv-templates/themes';
import { generateId } from '@/lib/vietnamese';
import {
  buildWholeCvPolishPlan,
  evaluateCvStrength,
} from '@/services/aiAssistant';
import { exportCvElement, printCvElement, type PaperSize } from '@/services/export';
import { exportVectorCvPdf } from '@/services/vectorPdf';
import { useAuthStore } from '@/store/useAuthStore';
import { useCvStore } from '@/store/useCvStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type {
  ColorTheme,
  DisplayStyle,
  FontPairing,
  LayoutDensity,
} from '@/types/cv';
import { NotFoundPage } from './NotFoundPage';

type StudioExportMode = 'vector-pdf' | 'png' | 'raster-pdf';

const ZOOM_STEPS = [50, 75, 100, 125, 150, 175, 200];

const FLAGSHIP_STYLES: Array<{
  id: DisplayStyle;
  label: string;
  tagline: string;
}> = [
  { id: 'doanh-nghiep', label: 'Doanh nghiệp', tagline: 'Thanh bên đậm sang trọng' },
  { id: 'sang-tao', label: 'Sáng tạo', tagline: 'Tạp chí Portfolio' },
  { id: 'quoc-te', label: 'Quốc tế ATS', tagline: 'Chuẩn Harvard · Tech' },
];

export const CvPreviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const cvs = useCvStore((s) => s.cvs);
  const getCv = useCvStore((s) => s.getCv);
  const updateCv = useCvStore((s) => s.updateCv);
  const upsertEntry = usePortfolioStore((s) => s.upsertEntry);
  const consents = usePortfolioStore((s) => s.consents);
  const updateConsents = usePortfolioStore((s) => s.updateConsents);

  const cvFromStore = useMemo(() => {
    if (!id) return null;
    return (
      cvs.find((c) => c.id === id) ||
      getCv(id) ||
      (id === 'demo' ? cvs.find((c) => c.id === 'demo-cv-hanh-trinh') || getCv('demo-cv-hanh-trinh') : null)
    );
  }, [id, cvs, getCv]);

  const [exportMode, setExportMode] = useState<StudioExportMode>('vector-pdf');
  const [paperSize, setPaperSize] = useState<PaperSize>('a4');
  const [displayStyle, setDisplayStyle] = useState<DisplayStyle>(
    cvFromStore?.displayStyle || 'doanh-nghiep',
  );
  const [colorTheme, setColorTheme] = useState<ColorTheme>(
    cvFromStore?.colorTheme || 'emerald',
  );
  const [fontPairing, setFontPairing] = useState<FontPairing>(
    cvFromStore?.fontPairing || 'modern',
  );
  const [density, setDensity] = useState<LayoutDensity>(
    cvFromStore?.density || 'balanced',
  );
  const [showMonogram, setShowMonogram] = useState<boolean>(
    cvFromStore?.showMonogram !== false,
  );
  const [showQr, setShowQr] = useState<boolean>(Boolean(cvFromStore?.showQr));
  const [qrUrl, setQrUrl] = useState<string>(
    cvFromStore?.qrUrl || buildPublicRouteUrl('/ho-so-mau'),
  );
  const [showTrustBadges, setShowTrustBadges] = useState<boolean>(
    Boolean(cvFromStore?.showTrustBadges),
  );
  const [zoom, setZoom] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [savingToPortfolio, setSavingToPortfolio] = useState(false);

  // 1-Click AI Whole-CV Polish Drawer state
  const [polishOpen, setPolishOpen] = useState(false);
  const [selectedPolishIds, setSelectedPolishIds] = useState<Record<string, boolean>>({});
  const [selectedSkillAdditions, setSelectedSkillAdditions] = useState<Record<string, boolean>>({});

  const exportRef = useRef<HTMLDivElement>(null);

  const polishPlan = useMemo(
    () =>
      cvFromStore
        ? buildWholeCvPolishPlan(cvFromStore.data)
        : { items: [], suggestedSkills: [] },
    [cvFromStore],
  );

  if (!cvFromStore) {
    return <NotFoundPage />;
  }

  const activeQrUrl = showQr ? qrUrl.trim() || buildPublicRouteUrl('/ho-so-mau') : undefined;
  const strength = evaluateCvStrength(cvFromStore.data, Boolean(activeQrUrl));

  const openPolishModal = () => {
    if (!consents.aiAssist && user) {
      void updateConsents({ aiAssist: true });
    }
    const initItems: Record<string, boolean> = {};
    for (const item of polishPlan.items) initItems[item.id] = true;
    setSelectedPolishIds(initItems);
    setSelectedSkillAdditions({});
    setPolishOpen(true);
  };

  const applyPolishSelections = () => {
    const nextData = structuredClone(cvFromStore.data);
    let appliedCount = 0;

    for (const item of polishPlan.items) {
      if (!selectedPolishIds[item.id]) continue;
      const target = item.target;
      if (target === 'summary') {
        nextData.personal.summary = item.suggested;
        appliedCount += 1;
      } else if ('expId' in target) {
        const exp = nextData.experiences.find((e) => e.id === target.expId);
        if (exp && typeof exp.bullets[target.bulletIdx] === 'string') {
          exp.bullets[target.bulletIdx] = item.suggested;
          appliedCount += 1;
        }
      } else if ('activityId' in target) {
        const act = (nextData.activities || []).find((a) => a.id === target.activityId);
        if (act) {
          act.description = item.suggested;
          appliedCount += 1;
        }
      }
    }

    for (const sk of polishPlan.suggestedSkills) {
      if (selectedSkillAdditions[sk]) {
        nextData.skills.push({ id: generateId('sk'), name: sk });
        appliedCount += 1;
      }
    }

    if (appliedCount === 0) {
      toast.info('Bạn chưa chọn mục gợi ý nào để áp dụng.');
      return;
    }

    updateCv(cvFromStore.id, { data: nextData });
    setPolishOpen(false);
    toast.success(`Đã nâng cấp ${appliedCount} nội dung CV theo lựa chọn bạn duyệt!`);
  };

  const handleStyleChange = (style: DisplayStyle) => {
    setDisplayStyle(style);
    const autoFont: FontPairing =
      style === 'sang-tao' ? 'editorial' : style === 'quoc-te' ? 'classic' : 'modern';
    setFontPairing(autoFont);
    updateCv(cvFromStore.id, { displayStyle: style, fontPairing: autoFont });
  };

  const handleThemeChange = (theme: ColorTheme) => {
    setColorTheme(theme);
    updateCv(cvFromStore.id, { colorTheme: theme });
  };

  const handleFontChange = (fp: FontPairing) => {
    setFontPairing(fp);
    updateCv(cvFromStore.id, { fontPairing: fp });
  };

  const handleDensityChange = (dn: LayoutDensity) => {
    setDensity(dn);
    updateCv(cvFromStore.id, { density: dn });
  };

  const handleToggleMonogram = (next: boolean) => {
    setShowMonogram(next);
    updateCv(cvFromStore.id, { showMonogram: next });
  };

  const handleToggleQr = (next: boolean) => {
    setShowQr(next);
    updateCv(cvFromStore.id, { showQr: next, qrUrl: qrUrl || buildPublicRouteUrl('/ho-so-mau') });
  };

  const handleToggleTrust = (next: boolean) => {
    setShowTrustBadges(next);
    updateCv(cvFromStore.id, { showTrustBadges: next });
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      if (exportMode === 'vector-pdf') {
        const fileName = await exportVectorCvPdf({
          title: cvFromStore.title,
          templateId: cvFromStore.templateId,
          colorTheme,
          displayStyle,
          language: cvFromStore.language,
          fontPairing,
          density,
          showMonogram,
          paperSize,
          qrUrl: activeQrUrl,
          qrLabel: cvFromStore.qrLabel,
          showTrustBadges,
          data: cvFromStore.data,
        });
        toast.success(`Đã xuất PDF Vector sắc nét (${fileName}) — bôi đen chữ & bấm link được!`);
      } else {
        if (!exportRef.current) return;
        const fileName = await exportCvElement(exportRef.current, {
          title: cvFromStore.title,
          format: exportMode === 'png' ? 'png' : 'pdf',
          paperSize,
        });
        toast.success(`Đã tải xuống ${fileName} thành công!`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể xuất tệp. Vui lòng thử lại.');
    } finally {
      setExporting(false);
    }
  };

  const handlePrintPdf = () => {
    if (!exportRef.current) return;
    printCvElement(exportRef.current, cvFromStore.title);
  };

  const handleSaveToPortfolio = async () => {
    if (!user) {
      toast.info('Đăng nhập tài khoản để chuyển các mục trong CV sang Hồ sơ số có minh chứng.');
      navigate('/dang-nhap', { state: { from: `/cv/${cvFromStore.id}/xem-truoc` } });
      return;
    }

    setSavingToPortfolio(true);
    try {
      let added = 0;
      const skillsCsv = cvFromStore.data.skills.map((s) => s.name).filter(Boolean).join(', ');
      for (const exp of cvFromStore.data.experiences) {
        if (!exp.company.trim() && !exp.position.trim()) continue;
        if (exp.sourceEntryId) continue;
        const startDate = exp.startYear && /^\d{4}$/.test(exp.startYear) ? `${exp.startYear}-01-01` : '';
        const endDate = exp.current
          ? ''
          : exp.endYear && /^\d{4}$/.test(exp.endYear)
            ? `${exp.endYear}-12-31`
            : '';

        await upsertEntry({
          id: generateId('entry'),
          title: exp.position || exp.company,
          type: 'Thực tập',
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
          ? `Đã chuyển ${added} mục từ CV này vào Hồ sơ số (sẵn sàng bổ sung minh chứng)!`
          : 'Các mục trong CV này đã có trong Hồ sơ số của bạn.',
      );
      navigate('/hoc-ky');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Chưa thể chuyển mục sang Hồ sơ số.');
    } finally {
      setSavingToPortfolio(false);
    }
  };

  const basePreviewWidth = Math.round((560 * zoom) / 100);

  return (
    <>
      <PageMeta title={`Studio Xem trước & Xuất CV – ${cvFromStore.title} – CareerID`} />

      {/* Hidden full-resolution 794px surface for crisp 3x PNG / raster PDF / ATS browser Print */}
      <div className="pointer-events-none fixed -left-[9999px] top-0 z-[-1]" aria-hidden="true">
        <div ref={exportRef}>
          <CvRenderer
            templateId={cvFromStore.templateId}
            colorTheme={colorTheme}
            displayStyle={displayStyle}
            language={cvFromStore.language}
            data={cvFromStore.data}
            variant={displayStyle === 'hanh-trinh' && cvFromStore.templateId === 'hanh-trinh' ? 'preview-rich' : 'standard'}
            fontPairing={fontPairing}
            density={density}
            showMonogram={showMonogram}
            qrUrl={activeQrUrl}
            qrLabel={cvFromStore.qrLabel}
            showTrustBadges={showTrustBadges}
          />
        </div>
      </div>

      <div className="relative min-h-[calc(100vh-60px)] overflow-x-clip pb-16">
        <HeroBand variant="thin" />

        <div className="relative z-10 mx-auto max-w-[1460px] px-4 pt-5 sm:px-6 lg:px-8">
          {/* Top Studio Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to={`/cv/${cvFromStore.id}/chinh-sua`}
              className="inline-flex items-center gap-2 rounded-full border border-paper-border bg-white/95 px-4 py-2 text-[14.5px] font-bold text-ink shadow-sm hover:border-brand-orange hover:text-[#C2410C] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại chỉnh sửa</span>
            </Link>

            <div className="text-center">
              <h1 className="text-[28px] sm:text-[36px] font-extrabold tracking-tight text-ink-deep leading-tight">
                Studio Xem trước & Xuất CV
              </h1>
            </div>

            {/* CV Strength Score + 1-Click Whole-CV AI Polish CTA */}
            <div className="flex items-center gap-2.5">
              <div className="hidden sm:flex items-center gap-2 rounded-full border border-mint-line bg-white/95 px-3.5 py-1.5 shadow-sm">
                <span className="text-[12px] font-bold uppercase tracking-wider text-ink-muted">Điểm CV</span>
                <span
                  className={`text-[15px] font-extrabold ${
                    strength.score >= 85
                      ? 'text-ink-forest'
                      : strength.score >= 70
                        ? 'text-[#B26A00]'
                        : 'text-[#C2410C]'
                  }`}
                >
                  {strength.score}/100
                </span>
              </div>
              <button
                type="button"
                onClick={openPolishModal}
                className="inline-flex items-center gap-1.5 rounded-full border border-lilac-divider bg-[#F6EEFE] px-4 py-2 text-[13.5px] font-extrabold text-lilac-deep shadow-sm hover:bg-lilac-pill transition-colors"
              >
                <Sparkles className="h-4 w-4" />
                <span>AI nâng cấp CV (1 bấm)</span>
                {polishPlan.items.length > 0 && (
                  <span className="rounded-full bg-lilac-deep px-1.5 py-0.5 text-[11px] font-bold text-white">
                    {polishPlan.items.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* 2-Column Studio Workspace */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_430px] gap-7 items-start">
            {/* LEFT: Architectural Dot-Grid Preview Canvas */}
            <div
              className="relative flex flex-col items-center rounded-[28px] border border-mint-line/50 p-5 sm:p-8 shadow-inner"
              style={{
                backgroundColor: '#EAF7F2',
                backgroundImage: 'radial-gradient(rgba(15, 61, 53, 0.12) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            >
              {/* Floating Live Info Strip */}
              <div className="mb-4 flex w-full max-w-[640px] flex-wrap items-center justify-between gap-2 text-[12.5px] font-semibold text-ink-forest">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 shadow-sm border border-mint-line/40">
                  <Check className="h-3.5 w-3.5 text-brand-orange" />
                  Đang xem: <strong>{FLAGSHIP_STYLES.find((s) => s.id === displayStyle)?.label || 'Mẫu CareerID'}</strong> ·{' '}
                  {COLOR_THEMES[colorTheme]?.label}
                </span>
                <span className="rounded-full bg-white/90 px-3 py-1 shadow-sm border border-mint-line/40">
                  {totalPages === 1 ? 'Chuẩn 1 trang A4 sắc nét' : `${totalPages} trang A4`}
                </span>
              </div>

              {/* A4 Sheet Surface */}
              <div className="w-full overflow-x-auto pb-2">
                <div
                  className="mx-auto overflow-hidden rounded-[8px] bg-white shadow-[0_24px_60px_-14px_rgba(15,61,53,0.28)] ring-1 ring-black/5 transition-all"
                  style={{ width: `${Math.min(basePreviewWidth, 820)}px` }}
                >
                  <ScaledCvFrame
                    templateId={cvFromStore.templateId}
                    colorTheme={colorTheme}
                    displayStyle={displayStyle}
                    language={cvFromStore.language}
                    data={cvFromStore.data}
                    variant={
                      displayStyle === 'hanh-trinh' && cvFromStore.templateId === 'hanh-trinh'
                        ? 'preview-rich'
                        : 'standard'
                    }
                    fontPairing={fontPairing}
                    density={density}
                    showMonogram={showMonogram}
                    qrUrl={activeQrUrl}
                    qrLabel={cvFromStore.qrLabel}
                    showTrustBadges={showTrustBadges}
                    pageIndex={currentPage - 1}
                    onPagesChange={(pages) => {
                      setTotalPages(pages);
                      if (currentPage > pages) setCurrentPage(pages);
                    }}
                    explicitWidth={Math.min(basePreviewWidth, 820)}
                  />
                </div>
              </div>

              {/* Bottom Zoom & Pagination Bar */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-[14.5px] font-semibold text-ink">
                <div className="inline-flex items-center gap-2 rounded-full border border-paper-border bg-white/95 px-3.5 py-1.5 shadow-sm">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="rounded-full px-2 py-0.5 hover:bg-paper-deep disabled:opacity-35"
                    aria-label="Trang trước"
                  >
                    ‹
                  </button>
                  <span>
                    Trang {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-full px-2 py-0.5 hover:bg-paper-deep disabled:opacity-35"
                    aria-label="Trang sau"
                  >
                    ›
                  </button>
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-full border border-paper-border bg-white/95 px-3 py-1.5 shadow-sm">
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
                    aria-label="Tỷ lệ thu phóng"
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="bg-transparent text-[14px] font-bold outline-none cursor-pointer"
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

            {/* RIGHT: Commercial Design Studio Control Panel */}
            <aside className="career-card p-5 sm:p-6 space-y-5">
              {/* Title + CV Strength Pill */}
              <div className="border-b border-paper-border pb-4">
                <h2 className="text-[21px] font-extrabold leading-snug text-ink-deep">
                  {cvFromStore.title}
                </h2>
                <p className="mt-1 text-[13px] font-medium text-ink-muted">
                  Đổi phong cách, màu sắc, mật độ trực tiếp và xuất PDF Vector siêu nét.
                </p>
              </div>

              {/* 1. 3 Flagship Luxury Styles */}
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-[14.5px] font-extrabold uppercase tracking-wider text-ink-forest">
                    1. Phong cách thiết kế
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleStyleChange('hanh-trinh')}
                    className={`text-[12px] font-bold hover:underline ${
                      displayStyle === 'hanh-trinh' ? 'text-brand-orange' : 'text-ink-muted'
                    }`}
                  >
                    {displayStyle === 'hanh-trinh' ? '✓ Mẫu gốc CareerID' : 'Dùng mẫu gốc →'}
                  </button>
                </div>

                <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                  {FLAGSHIP_STYLES.map((st) => {
                    const active =
                      displayStyle === st.id ||
                      (st.id === 'doanh-nghiep' && displayStyle === 'hien-dai') ||
                      (st.id === 'sang-tao' && displayStyle === 'bien-tap');
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleStyleChange(st.id)}
                        className={`group flex flex-col items-center rounded-[14px] border p-1.5 text-center transition-all ${
                          active
                            ? 'border-brand-orange bg-brand-peachSoft/60 ring-2 ring-brand-orange/25'
                            : 'border-paper-border bg-white hover:border-brand-orange/50'
                        }`}
                      >
                        <div className="relative w-full overflow-hidden rounded-[8px] border border-black/5 bg-white">
                          <ScaledCvFrame
                            templateId={cvFromStore.templateId}
                            colorTheme={colorTheme}
                            displayStyle={st.id}
                            language={cvFromStore.language}
                            data={cvFromStore.data}
                            fontPairing={
                              st.id === 'sang-tao' ? 'editorial' : st.id === 'quoc-te' ? 'classic' : 'modern'
                            }
                            density={density}
                            showMonogram={showMonogram}
                            baseWidth={794}
                            baseHeight={1060}
                          />
                        </div>
                        <span
                          className={`mt-1.5 text-[12.5px] font-extrabold leading-tight ${
                            active ? 'text-[#C2410C]' : 'text-ink'
                          }`}
                        >
                          {st.label}
                        </span>
                        <span className="mt-0.5 text-[10.5px] leading-tight text-ink-muted">
                          {st.tagline}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. 6 Luxury Dual-Tone Designer Palettes */}
              <div>
                <h3 className="text-[14.5px] font-extrabold uppercase tracking-wider text-ink-forest">
                  2. Bảng màu cao cấp
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {STUDIO_THEME_IDS.map((th) => {
                    const pal = COLOR_THEMES[th];
                    const active = colorTheme === th;
                    return (
                      <button
                        key={th}
                        type="button"
                        onClick={() => handleThemeChange(th)}
                        className={`flex items-center gap-2 rounded-[11px] border px-2.5 py-2 text-left text-[12px] font-bold transition-all ${
                          active
                            ? 'border-brand-orange bg-brand-peachSoft text-[#C2410C] shadow-sm'
                            : 'border-paper-border bg-white text-ink hover:border-ink-forest/40'
                        }`}
                      >
                        <span
                          className="flex h-5 w-5 shrink-0 overflow-hidden rounded-full border border-black/15"
                          aria-hidden="true"
                        >
                          <span className="h-full w-1/2" style={{ backgroundColor: pal.sidebarBg }} />
                          <span className="h-full w-1/2" style={{ backgroundColor: pal.secondary }} />
                        </span>
                        <span className="truncate">{pal.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Typography & Layout Density */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-extrabold uppercase tracking-wider text-ink-muted">
                    Phông chữ
                  </label>
                  <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-[10px] border border-paper-border bg-paper-input p-1">
                    {(
                      [
                        { id: 'modern', label: 'Inter' },
                        { id: 'editorial', label: 'Lora' },
                        { id: 'classic', label: 'Cổ điển' },
                      ] as Array<{ id: FontPairing; label: string }>
                    ).map((fp) => (
                      <button
                        key={fp.id}
                        type="button"
                        onClick={() => handleFontChange(fp.id)}
                        className={`rounded-[7px] py-1.5 text-[11.5px] font-bold transition-all ${
                          fontPairing === fp.id
                            ? 'bg-ink-forest text-white shadow-sm'
                            : 'text-ink-body hover:bg-white'
                        }`}
                      >
                        {fp.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-extrabold uppercase tracking-wider text-ink-muted">
                    Mật độ bố cục
                  </label>
                  <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-[10px] border border-paper-border bg-paper-input p-1">
                    {(
                      [
                        { id: 'airy', label: 'Thoáng' },
                        { id: 'balanced', label: 'Chuẩn' },
                        { id: 'compact', label: 'Gọn' },
                      ] as Array<{ id: LayoutDensity; label: string }>
                    ).map((dn) => (
                      <button
                        key={dn.id}
                        type="button"
                        onClick={() => handleDensityChange(dn.id)}
                        className={`rounded-[7px] py-1.5 text-[11.5px] font-bold transition-all ${
                          density === dn.id
                            ? 'bg-ink-forest text-white shadow-sm'
                            : 'text-ink-body hover:bg-white'
                        }`}
                      >
                        {dn.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 4. QR, Trust Badges & Monogram Controls */}
              <div className="rounded-[14px] border border-mint-line/60 bg-[#F4FCF9] p-3.5 space-y-2.5">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="inline-flex items-center gap-2 text-[13.5px] font-bold text-ink-forest">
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
                  <div className="space-y-1">
                    <input
                      type="url"
                      value={qrUrl}
                      onChange={(e) => {
                        setQrUrl(e.target.value);
                        updateCv(cvFromStore.id, { qrUrl: e.target.value, showQr: true });
                      }}
                      placeholder="https://..."
                      className="career-input h-[36px] bg-white text-[12px]"
                    />
                    <div className="flex items-center justify-between text-[11.5px] text-ink-muted">
                      <span>Bấm được trực tiếp trong file PDF Vector</span>
                      <Link to="/chia-se" className="font-bold text-[#C2410C] hover:underline">
                        Tạo link riêng →
                      </Link>
                    </div>
                  </div>
                )}

                <label className="flex items-center justify-between gap-3 cursor-pointer border-t border-mint-line/40 pt-2">
                  <span className="inline-flex items-center gap-2 text-[13.5px] font-bold text-ink-forest">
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

                <label className="flex items-center justify-between gap-3 cursor-pointer border-t border-mint-line/40 pt-2">
                  <span className="inline-flex items-center gap-2 text-[13.5px] font-bold text-ink-forest">
                    <UserCircle2 className="h-4 w-4 text-ink-forest" />
                    Hiện huy hiệu Monogram khi chưa có ảnh
                  </span>
                  <input
                    type="checkbox"
                    checked={showMonogram}
                    onChange={(e) => handleToggleMonogram(e.target.checked)}
                    className="h-4 w-4 accent-brand-orange"
                  />
                </label>
              </div>

              {/* 5. Export Format & Primary Vector PDF CTA */}
              <div className="space-y-3 border-t border-paper-border pt-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-extrabold uppercase tracking-wider text-ink-forest">
                    Định dạng tải xuống
                  </span>
                  <div className="inline-flex rounded-[8px] border border-paper-border bg-paper-input p-0.5 text-[11.5px] font-bold">
                    <button
                      type="button"
                      onClick={() => setPaperSize('a4')}
                      className={`rounded-[6px] px-2.5 py-1 ${
                        paperSize === 'a4' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted'
                      }`}
                    >
                      A4
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaperSize('letter')}
                      className={`rounded-[6px] px-2.5 py-1 ${
                        paperSize === 'letter' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted'
                      }`}
                    >
                      Letter
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      {
                        id: 'vector-pdf',
                        label: 'PDF Vector',
                        sub: 'Chữ chọn được',
                        icon: <FileText className="h-3.5 w-3.5" />,
                      },
                      {
                        id: 'png',
                        label: 'PNG 3x',
                        sub: 'Ảnh sắc nét',
                        icon: <ImageIcon className="h-3.5 w-3.5" />,
                      },
                      {
                        id: 'raster-pdf',
                        label: 'PDF Ảnh 3x',
                        sub: 'Nguyên bản DOM',
                        icon: <FileText className="h-3.5 w-3.5" />,
                      },
                    ] as Array<{ id: StudioExportMode; label: string; sub: string; icon: React.ReactNode }>
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setExportMode(mode.id)}
                      className={`flex flex-col items-center rounded-[11px] border px-2 py-2 text-center transition-all ${
                        exportMode === mode.id
                          ? 'border-ink-forest bg-ink-forest text-white shadow-sm'
                          : 'border-paper-border bg-white text-ink hover:border-ink-forest/40'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1 text-[12.5px] font-extrabold">
                        {mode.icon}
                        {mode.label}
                      </span>
                      <span
                        className={`mt-0.5 text-[10.5px] ${
                          exportMode === mode.id ? 'text-mint-active' : 'text-ink-muted'
                        }`}
                      >
                        {mode.sub}
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExport}
                  className="btn-primary h-[52px] w-full rounded-[13px] text-[16.5px] font-extrabold shadow-md"
                >
                  <Download className="h-5 w-5" />
                  <span>
                    {exporting
                      ? 'Đang tạo tệp sắc nét…'
                      : exportMode === 'vector-pdf'
                        ? 'Tải PDF Vector (Chữ chọn được)'
                        : exportMode === 'png'
                          ? 'Tải PNG độ nét cao (3x)'
                          : 'Tải PDF Chuẩn đồ họa (3x)'}
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handlePrintPdf}
                    className="btn-outline-ink h-[40px] rounded-[10px] bg-white text-[13px] font-bold"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>In / Ctrl+P</span>
                  </button>
                  <button
                    type="button"
                    disabled={savingToPortfolio}
                    onClick={handleSaveToPortfolio}
                    className="flex h-[40px] items-center justify-center gap-1.5 rounded-[10px] border border-mint-line bg-mint-active/70 text-[13px] font-bold text-ink-forest hover:bg-mint-active transition-colors"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    <span>{savingToPortfolio ? 'Đang lưu…' : 'Lưu vào Hồ sơ số'}</span>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* 1-Click Whole-CV AI Polish Modal (Luật Trí tuệ nhân tạo 134/2025 compliant) */}
      {polishOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="AI rà soát và nâng cấp toàn bộ CV"
        >
          <div className="flex max-h-[88vh] w-full max-w-[740px] flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl border border-paper-border">
            <div className="flex items-start justify-between gap-4 border-b border-paper-border bg-[#F6EEFE] px-6 py-5">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-lilac-deep px-3 py-0.5 text-[11.5px] font-bold text-white">
                  <Sparkles className="h-3 w-3" /> AI gợi ý · Bạn duyệt từng mục · Không tự bịa số liệu
                </div>
                <h2 className="mt-2 text-[22px] font-extrabold text-ink-deep">
                  Rà soát & Nâng cấp toàn bộ CV
                </h2>
                <p className="mt-0.5 text-[13.5px] text-ink-body">
                  Điểm hiện tại: <strong>{strength.score}/100</strong> ({strength.grade})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPolishOpen(false)}
                className="rounded-full p-2 text-ink-muted hover:bg-white hover:text-ink"
                aria-label="Đóng"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Transparent Rubric Breakdown */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {strength.breakdown.map((b, i) => (
                  <div
                    key={i}
                    className="rounded-[12px] border border-paper-border bg-paper-input p-2.5 text-center"
                  >
                    <div className="text-[11px] font-bold text-ink-muted leading-tight">{b.label}</div>
                    <div className="mt-1 text-[16px] font-extrabold text-ink-forest">
                      {b.score}/{b.max}
                    </div>
                  </div>
                ))}
              </div>

              {/* Checkable Rewrite Suggestions */}
              {polishPlan.items.length > 0 ? (
                <div className="space-y-3">
                  <h3 className="text-[15px] font-extrabold text-ink-deep">
                    Đề xuất nâng cấp câu chữ ({polishPlan.items.length} mục)
                  </h3>
                  {polishPlan.items.map((item) => {
                    const checked = Boolean(selectedPolishIds[item.id]);
                    return (
                      <label
                        key={item.id}
                        className={`block cursor-pointer rounded-[14px] border p-4 transition-all ${
                          checked
                            ? 'border-lilac-deep/50 bg-[#FAF6FF]'
                            : 'border-paper-border bg-white opacity-75'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setSelectedPolishIds((prev) => ({ ...prev, [item.id]: e.target.checked }))
                            }
                            className="mt-1 h-4 w-4 accent-brand-orange"
                          />
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[12.5px] font-extrabold text-lilac-deep">
                                {item.sectionLabel}
                              </span>
                              <span className="rounded-full bg-lilac-pill px-2.5 py-0.5 text-[11px] font-bold text-lilac-deep">
                                {item.aiLabel}
                              </span>
                            </div>
                            <div className="text-[12.5px] text-ink-muted line-through">
                              Gốc: {item.original}
                            </div>
                            <div className="rounded-[10px] border border-lilac-divider bg-white p-2.5 text-[14px] font-semibold text-ink">
                              {item.suggested}
                            </div>
                            <p className="text-[12px] text-ink-muted">{item.note}</p>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-[14px] border border-mint-line bg-[#F4FCF9] p-4 text-[14px] font-semibold text-ink-forest">
                  Các dòng mô tả trong CV của bạn đã khá rõ ràng và đầy đủ! Bạn chỉ cần cân nhắc bổ sung thêm con số kết quả thực tế nếu có.
                </div>
              )}

              {/* Domain-Matched Skill Suggestions */}
              {polishPlan.suggestedSkills.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-[15px] font-extrabold text-ink-deep">
                    Gợi ý bổ sung kỹ năng phù hợp ngành nghề (chỉ chọn kỹ năng bạn thực sự có)
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {polishPlan.suggestedSkills.map((sk) => {
                      const active = Boolean(selectedSkillAdditions[sk]);
                      return (
                        <button
                          key={sk}
                          type="button"
                          onClick={() =>
                            setSelectedSkillAdditions((prev) => ({ ...prev, [sk]: !prev[sk] }))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-bold transition-all ${
                            active
                              ? 'border-brand-orange bg-brand-orange text-white'
                              : 'border-paper-border bg-white text-ink hover:border-brand-orange'
                          }`}
                        >
                          {active ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                          {sk}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-paper-border bg-paper-input px-6 py-4">
              <button
                type="button"
                onClick={() => setPolishOpen(false)}
                className="btn-outline-ink h-[42px] px-5 text-[14px] bg-white"
              >
                Giữ nguyên bản gốc
              </button>
              <button
                type="button"
                onClick={applyPolishSelections}
                className="btn-primary h-[42px] px-6 text-[14.5px] font-extrabold"
              >
                <Sparkles className="h-4 w-4" />
                Áp dụng các mục đã chọn
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
