import React, { useMemo, useRef, useState } from "react";
import { useEntitlements } from "@/hooks/useEntitlements";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Layers,
  Plus,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserCircle2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { toast } from "sonner";
import { CvRenderer } from "@/components/cv/CvRenderer";
import { ScaledCvFrame } from "@/components/cv/ScaledCvFrame";
import { HeroBand } from "@/components/layout/HeroBand";
import {
  PostcardMapPinProp,
  RibbonSlogan,
} from "@/components/decorations/Decorations";
import { refImg } from "@/assets/ref";
import { PageMeta } from "@/components/ui/PageMeta";
import { buildPublicRouteUrl } from "@/config/env";
import { COLOR_THEMES, STUDIO_THEME_IDS } from "@/cv-templates/themes";
import { generateId } from "@/lib/vietnamese";
import {
  buildWholeCvPolishPlan,
  evaluateCvStrength,
} from "@/services/aiAssistant";
import {
  exportCvElement,
  printCvElement,
  type PaperSize,
} from "@/services/export";
import { exportVectorCvPdf } from "@/services/vectorPdf";
import { useAuthStore } from "@/store/useAuthStore";
import { useCvStore } from "@/store/useCvStore";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import type {
  ColorTheme,
  DisplayStyle,
  FontPairing,
  LayoutDensity,
} from "@/types/cv";
import { NotFoundPage } from "./NotFoundPage";

type StudioExportMode = "vector-pdf" | "png" | "raster-pdf" | "docx";

const DISPLAY_STYLE_OPTIONS: Array<{
  id: DisplayStyle;
  label: string;
  aliases: DisplayStyle[];
}> = [
  { id: "hanh-trinh", label: "Hành trình", aliases: [] },
  { id: "hien-dai", label: "Hiện đại", aliases: ["doanh-nghiep"] },
  { id: "bien-tap", label: "Biên tập", aliases: ["sang-tao"] },
];

const ZOOM_STEPS = [50, 75, 100, 125, 150, 175, 200];

const FLAGSHIP_STYLES: Array<{
  id: DisplayStyle;
  label: string;
  tagline: string;
}> = [
  {
    id: "doanh-nghiep",
    label: "Doanh nghiệp",
    tagline: "Thanh bên đậm sang trọng",
  },
  { id: "sang-tao", label: "Sáng tạo", tagline: "Tạp chí Portfolio" },
  { id: "quoc-te", label: "Quốc tế ATS", tagline: "Chuẩn Harvard · Tech" },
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
      (id === "demo"
        ? cvs.find((c) => c.id === "demo-cv-hanh-trinh") ||
          getCv("demo-cv-hanh-trinh")
        : null)
    );
  }, [id, cvs, getCv]);

  const ent = useEntitlements();
  const [exportMode, setExportMode] = useState<StudioExportMode>("vector-pdf");
  const [paperSize, setPaperSize] = useState<PaperSize>("a4");
  const [displayStyle, setDisplayStyle] = useState<DisplayStyle>(
    cvFromStore?.displayStyle ||
      (cvFromStore?.templateId === "hanh-trinh"
        ? "hanh-trinh"
        : "doanh-nghiep"),
  );
  const [colorTheme, setColorTheme] = useState<ColorTheme>(
    cvFromStore?.colorTheme || "emerald",
  );
  const [fontPairing, setFontPairing] = useState<FontPairing>(
    cvFromStore?.fontPairing || "modern",
  );
  const [density, setDensity] = useState<LayoutDensity>(
    cvFromStore?.density || "balanced",
  );
  const [showMonogram, setShowMonogram] = useState<boolean>(
    cvFromStore?.showMonogram !== false,
  );
  const [showQr, setShowQr] = useState<boolean>(Boolean(cvFromStore?.showQr));
  const [qrUrl, setQrUrl] = useState<string>(
    cvFromStore?.qrUrl || buildPublicRouteUrl("/ho-so-mau"),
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
  const [selectedPolishIds, setSelectedPolishIds] = useState<
    Record<string, boolean>
  >({});
  const [selectedSkillAdditions, setSelectedSkillAdditions] = useState<
    Record<string, boolean>
  >({});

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

  const activeQrUrl = showQr
    ? qrUrl.trim() || buildPublicRouteUrl("/ho-so-mau")
    : undefined;
  const strength = evaluateCvStrength(cvFromStore.data, Boolean(activeQrUrl));

  const openPolishModal = () => {
    if (!ent.canPolishWholeCv) {
      ent.requirePlus("ai_polish");
      return;
    }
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
      if (target === "summary") {
        nextData.personal.summary = item.suggested;
        appliedCount += 1;
      } else if ("expId" in target) {
        const exp = nextData.experiences.find((e) => e.id === target.expId);
        if (exp && typeof exp.bullets[target.bulletIdx] === "string") {
          exp.bullets[target.bulletIdx] = item.suggested;
          appliedCount += 1;
        }
      } else if ("activityId" in target) {
        const act = (nextData.activities || []).find(
          (a) => a.id === target.activityId,
        );
        if (act) {
          act.description = item.suggested;
          appliedCount += 1;
        }
      }
    }

    for (const sk of polishPlan.suggestedSkills) {
      if (selectedSkillAdditions[sk]) {
        nextData.skills.push({ id: generateId("sk"), name: sk });
        appliedCount += 1;
      }
    }

    if (appliedCount === 0) {
      toast.info("Bạn chưa chọn mục gợi ý nào để áp dụng.");
      return;
    }

    updateCv(cvFromStore.id, { data: nextData });
    setPolishOpen(false);
    toast.success(
      `Đã nâng cấp ${appliedCount} nội dung CV theo lựa chọn bạn duyệt!`,
    );
  };

  const handleStyleChange = (style: DisplayStyle) => {
    setDisplayStyle(style);
    const autoFont: FontPairing =
      style === "sang-tao" || style === "bien-tap"
        ? "editorial"
        : style === "quoc-te"
          ? "classic"
          : "modern";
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
    updateCv(cvFromStore.id, {
      showQr: next,
      qrUrl: qrUrl || buildPublicRouteUrl("/ho-so-mau"),
    });
  };

  const handleToggleTrust = (next: boolean) => {
    setShowTrustBadges(next);
    updateCv(cvFromStore.id, { showTrustBadges: next });
  };

  const handleExport = async () => {
    if (exportMode === "docx" && !ent.canExportDocx) {
      ent.requirePlus("docx");
      return;
    }
    setExporting(true);
    try {
      if (exportMode === "docx") {
        const { exportCvDocx } = await import("@/services/docxExport");
        const fileName = await exportCvDocx(cvFromStore);
        toast.success(`Đã tải ${fileName} (Word).`);
      } else if (exportMode === "vector-pdf") {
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
        toast.success(
          `Đã xuất PDF Vector sắc nét (${fileName}) — bôi đen chữ & bấm link được!`,
        );
      } else {
        if (!exportRef.current) return;
        const fileName = await exportCvElement(exportRef.current, {
          title: cvFromStore.title,
          format: exportMode === "png" ? "png" : "pdf",
          paperSize,
        });
        toast.success(`Đã tải xuống ${fileName} thành công!`);
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Không thể xuất tệp. Vui lòng thử lại.",
      );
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
      toast.info(
        "Đăng nhập tài khoản để chuyển các mục trong CV sang Hồ sơ số có minh chứng.",
      );
      navigate("/dang-nhap", {
        state: { from: `/cv/${cvFromStore.id}/xem-truoc` },
      });
      return;
    }

    setSavingToPortfolio(true);
    try {
      let added = 0;
      const skillsCsv = cvFromStore.data.skills
        .map((s) => s.name)
        .filter(Boolean)
        .join(", ");
      for (const exp of cvFromStore.data.experiences) {
        if (!exp.company.trim() && !exp.position.trim()) continue;
        if (exp.sourceEntryId) continue;
        const startDate =
          exp.startYear && /^\d{4}$/.test(exp.startYear)
            ? `${exp.startYear}-01-01`
            : "";
        const endDate = exp.current
          ? ""
          : exp.endYear && /^\d{4}$/.test(exp.endYear)
            ? `${exp.endYear}-12-31`
            : "";

        await upsertEntry({
          id: generateId("entry"),
          title: exp.position || exp.company,
          type: "Thực tập",
          org: exp.company,
          place: cvFromStore.data.personal.location || "",
          start: startDate,
          end: endDate,
          ongoing: exp.current,
          team: false,
          role: exp.position,
          skills: skillsCsv,
          work: exp.bullets.filter(Boolean).join("\n"),
          result: "",
          url: "",
          files: [],
          history: [],
          at: Date.now(),
          draft: !startDate,
          trustLevel: 0,
          source: "quick_cv",
        });
        added += 1;
      }

      for (const prj of cvFromStore.data.projects) {
        if (!prj.name.trim() || prj.sourceEntryId) continue;
        await upsertEntry({
          id: generateId("entry"),
          title: prj.name,
          type: "Dự án",
          org: "",
          place: "",
          start:
            prj.year && /^\d{4}$/.test(prj.year) ? `${prj.year}-01-01` : "",
          end: "",
          ongoing: false,
          team: false,
          role: prj.role || "",
          skills: skillsCsv,
          work: prj.description || "",
          result: prj.result || "",
          url: "",
          files: [],
          history: [],
          at: Date.now(),
          draft: true,
          trustLevel: 0,
          source: "quick_cv",
        });
        added += 1;
      }

      toast.success(
        added > 0
          ? `Đã chuyển ${added} mục từ CV này vào Hồ sơ số (sẵn sàng bổ sung minh chứng)!`
          : "Các mục trong CV này đã có trong Hồ sơ số của bạn.",
      );
      navigate("/hoc-ky");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Chưa thể chuyển mục sang Hồ sơ số.",
      );
    } finally {
      setSavingToPortfolio(false);
    }
  };

  const useSheet =
    displayStyle === "hanh-trinh" && cvFromStore.templateId === "hanh-trinh";
  const previewWidth = Math.round((610 * zoom) / 100);

  return (
    <>
      <PageMeta
        title={`Studio Xem trước & Xuất CV – ${cvFromStore.title} – CareerID`}
      />

      {/* Hidden full-resolution 794px surface for crisp 3x PNG / raster PDF / ATS browser Print */}
      <div
        className="pointer-events-none fixed -left-[9999px] top-0 z-[-1]"
        aria-hidden="true"
      >
        <div ref={exportRef}>
          <CvRenderer
            templateId={cvFromStore.templateId}
            colorTheme={colorTheme}
            displayStyle={displayStyle}
            language={cvFromStore.language}
            data={cvFromStore.data}
            variant={
              displayStyle === "hanh-trinh" &&
              cvFromStore.templateId === "hanh-trinh"
                ? "preview-rich"
                : "standard"
            }
            fontPairing={fontPairing}
            density={density}
            showMonogram={showMonogram}
            qrUrl={activeQrUrl}
            qrLabel={cvFromStore.qrLabel}
            showTrustBadges={showTrustBadges}
          />
        </div>
      </div>

      <div className="relative min-h-[calc(100vh-56px)] overflow-x-clip pb-16">
        <HeroBand variant="medium" />

        <div className="relative mx-auto max-w-[1536px]">
          <RibbonSlogan className="hidden md:block absolute left-0 -top-[6px] z-10 w-[340px] pc:w-[410px]" />
          <PostcardMapPinProp className="hidden xl:block absolute left-0 top-[724px] z-10 w-[262px]" />

          <div className="relative z-10 pt-[26px] text-center pc:pt-[34px]">
            <h1 className="text-[34px] font-extrabold leading-[1.15] tracking-[-1px] text-ink-deep sm:text-[46px] pc:text-[57px]">
              Xem trước và tải CV
            </h1>
          </div>

          <div className="relative z-10 mt-6 grid grid-cols-1 items-start gap-6 px-4 sm:px-6 lg:grid-cols-[170px_minmax(0,1fr)_400px] lg:gap-x-5 lg:px-6 pc:mt-[46px] pc:grid-cols-[270px_718px_505px] pc:gap-x-0 pc:px-0">
            <div className="lg:pt-[34px] pc:pl-[40px]">
              <Link
                to={`/cv/${cvFromStore.id}/chinh-sua`}
                className="inline-flex items-center gap-[14px] text-[17px] font-medium text-ink transition-colors hover:text-brand-orange pc:text-[19.5px]"
              >
                <ArrowLeft
                  className="h-[24px] w-[24px] text-brand-orange"
                  strokeWidth={2}
                />
                <span>Quay lại chỉnh sửa</span>
              </Link>
            </div>

            {/* Khung xem trước */}
            <div className="flex flex-col items-center rounded-[18px] bg-[#C9F1E6] px-4 pb-[13px] pt-[29px] sm:px-[53px]">
              <div className="w-full overflow-x-auto">
                <div
                  className="mx-auto overflow-hidden bg-white shadow-[0_6px_18px_-6px_rgba(15,61,53,0.28)]"
                  style={{ width: `${previewWidth}px` }}
                >
                  <ScaledCvFrame
                    templateId={cvFromStore.templateId}
                    colorTheme={colorTheme}
                    displayStyle={displayStyle}
                    language={cvFromStore.language}
                    data={cvFromStore.data}
                    variant={useSheet ? "preview-sheet" : "standard"}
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
                    explicitWidth={previewWidth}
                    {...(useSheet ? { baseWidth: 610, baseHeight: 705 } : {})}
                  />
                </div>
              </div>

              <div className="mt-[15px] flex flex-wrap items-center justify-center gap-[26px] text-[16px] font-medium text-ink">
                <div className="inline-flex h-[38px] w-[180px] items-center justify-between rounded-full bg-white px-[20px]">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="rounded-full p-1 hover:bg-paper-deep disabled:opacity-60"
                    aria-label="Trang trước"
                  >
                    <ChevronLeft
                      className="h-[18px] w-[18px]"
                      strokeWidth={2}
                    />
                  </button>
                  <span>
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    className="rounded-full p-1 hover:bg-paper-deep disabled:opacity-60"
                    aria-label="Trang sau"
                  >
                    <ChevronRight
                      className="h-[18px] w-[18px]"
                      strokeWidth={2}
                    />
                  </button>
                </div>
                <span className="hidden h-[26px] w-[1.5px] bg-ink/70 sm:block" />
                <div className="inline-flex h-[38px] w-[198px] items-center justify-between rounded-full bg-white px-[16px]">
                  <button
                    type="button"
                    disabled={zoom <= 50}
                    onClick={() => setZoom((z) => Math.max(50, z - 25))}
                    aria-label="Thu nhỏ"
                    className="rounded-full p-0.5 hover:bg-paper-deep disabled:opacity-60"
                  >
                    <ZoomOut className="h-[22px] w-[22px]" strokeWidth={1.6} />
                  </button>
                  <div className="relative">
                    <select
                      aria-label="Tỷ lệ thu phóng"
                      value={zoom}
                      onChange={(e) => setZoom(Number(e.target.value))}
                      className="cursor-pointer appearance-none bg-transparent pr-6 text-[16px] font-medium outline-none"
                    >
                      {ZOOM_STEPS.map((z) => (
                        <option key={z} value={z}>
                          {z}%
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2" />
                  </div>
                  <button
                    type="button"
                    disabled={zoom >= 200}
                    onClick={() => setZoom((z) => Math.min(200, z + 25))}
                    aria-label="Phóng to"
                    className="rounded-full p-0.5 hover:bg-paper-deep disabled:opacity-60"
                  >
                    <ZoomIn className="h-[22px] w-[22px]" strokeWidth={1.6} />
                  </button>
                </div>
              </div>
            </div>

            {/* Bảng tải xuống */}
            <aside className="rounded-[20px] border border-[#F1E7DA] bg-[#FFFBF6] px-5 pb-[38px] pt-[26px] shadow-[0_8px_26px_-14px_rgba(60,40,20,0.25)] pc:ml-[24px] pc:mt-[10px] pc:px-0">
              <div className="pc:px-[28px]">
                <h2 className="border-b border-[#E6DCCF] pb-[19px] text-[24px] font-bold leading-tight text-ink-deep pc:text-[28.5px]">
                  {cvFromStore.title}
                </h2>
                <div className="mt-[21px] space-y-[18px]">
                  <div className="grid grid-cols-[150px_1fr] items-center pc:grid-cols-[179px_1fr]">
                    <label
                      htmlFor="export-format"
                      className="text-[18px] text-ink pc:text-[19.5px]"
                    >
                      Định dạng tệp
                    </label>
                    <div className="relative">
                      <FileText
                        className="pointer-events-none absolute left-[22px] top-1/2 h-[24px] w-[24px] -translate-y-1/2 text-ink"
                        strokeWidth={1.6}
                      />
                      <select
                        id="export-format"
                        value={exportMode}
                        onChange={(e) =>
                          setExportMode(e.target.value as StudioExportMode)
                        }
                        className="h-[49px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#D9D2C8] bg-white pl-[63px] pr-10 text-[18.5px] text-ink outline-none focus:border-brand-orange"
                      >
                        <option value="vector-pdf">PDF</option>
                        <option value="png">PNG</option>
                        <option value="raster-pdf">PDF ảnh</option>
                        <option value="docx">
                          {ent.canExportDocx ? "Word (DOCX)" : "Word (DOCX) · Plus"}
                        </option>
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-[16px] top-1/2 h-[20px] w-[20px] -translate-y-1/2 text-ink"
                        strokeWidth={1.8}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-[150px_1fr] items-center pc:grid-cols-[179px_1fr]">
                    <label
                      htmlFor="paper-size"
                      className="text-[18px] text-ink pc:text-[19.5px]"
                    >
                      Khổ giấy
                    </label>
                    <div className="relative">
                      <Layers
                        className="pointer-events-none absolute left-[22px] top-1/2 h-[24px] w-[24px] -translate-y-1/2 text-ink"
                        strokeWidth={1.6}
                      />
                      <select
                        id="paper-size"
                        value={paperSize}
                        onChange={(e) =>
                          setPaperSize(e.target.value as PaperSize)
                        }
                        className="h-[49px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#D9D2C8] bg-white pl-[63px] pr-10 text-[18.5px] text-ink outline-none focus:border-brand-orange"
                      >
                        <option value="a4">A4</option>
                        <option value="letter">Letter</option>
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-[16px] top-1/2 h-[20px] w-[20px] -translate-y-1/2 text-ink"
                        strokeWidth={1.8}
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExport}
                  className="mt-[34px] flex h-[59px] w-full items-center justify-center gap-[16px] rounded-[8px] bg-brand-orange text-[24px] font-semibold text-white shadow-[0_6px_14px_-6px_rgba(236,85,15,0.6)] transition-colors hover:bg-[#D9480A] disabled:opacity-70"
                >
                  <Download className="h-[28px] w-[28px]" strokeWidth={2} />
                  <span>
                    {exporting
                      ? "Đang tạo tệp…"
                      : exportMode === "png"
                        ? "Tải PNG"
                        : exportMode === "docx"
                          ? "Tải Word"
                        : exportMode === "raster-pdf"
                          ? "Tải PDF ảnh"
                          : "Tải PDF"}
                  </span>
                </button>
              </div>

              <div className="mt-[35px] border-t border-[#E6DCCF] pc:mx-[16px]" />

              <div className="pc:px-[24px]">
                <h3 className="mt-[28px] text-[24px] font-bold text-ink-deep pc:text-[25.5px]">
                  Kiểu hiển thị
                </h3>
                <div className="mt-[20px] grid grid-cols-[148fr_141fr_143fr] gap-x-[15px]">
                  {DISPLAY_STYLE_OPTIONS.map((opt) => {
                    const active =
                      displayStyle === opt.id ||
                      opt.aliases.includes(displayStyle);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleStyleChange(opt.id)}
                        className="group relative flex flex-col items-center text-center focus:outline-none"
                        aria-pressed={active}
                      >
                        <span
                          className={`relative block w-full overflow-hidden bg-white transition-all ${
                            active
                              ? "rounded-[9px] border-[3px] border-brand-orange shadow-[0_4px_12px_-4px_rgba(236,85,15,0.5)]"
                              : "rounded-[7px] border border-[#E2DCD3] shadow-[0_3px_8px_-4px_rgba(0,0,0,0.25)] group-hover:border-brand-orange/60"
                          }`}
                        >
                          <img
                            src={refImg(`style-${opt.id}`)}
                            alt=""
                            className="block aspect-[139/188] w-full object-cover object-top"
                          />
                        </span>
                        {active && (
                          <span
                            className="pointer-events-none absolute -left-[8px] top-[2px] z-10 h-[18px] w-[64px] -rotate-[38deg] bg-[#F5C14B]/95 shadow-sm"
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={`mt-[14px] text-[19px] ${active ? "font-medium text-brand-orange" : "text-ink"}`}
                        >
                          {opt.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>

          {/* Tùy chỉnh nâng cao: giữ đầy đủ chức năng Studio */}
          <section className="relative z-10 mx-4 mt-10 sm:mx-6 pc:ml-[270px] pc:mr-[19px] pc:mt-[60px]">
            <div className="career-card space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper-border pb-4">
                <div>
                  <h2 className="text-[22px] font-extrabold text-ink-deep">
                    Tùy chỉnh nâng cao
                  </h2>
                  <p className="mt-1 text-[13.5px] text-ink-muted">
                    Đổi phong cách, bảng màu, phông chữ, mật độ, chèn QR Hồ sơ
                    số và nâng cấp nội dung bằng AI.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-2 rounded-full border border-mint-line bg-white/95 px-3.5 py-1.5 shadow-sm">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-ink-muted">
                      Điểm CV
                    </span>
                    <span
                      className={`text-[15px] font-extrabold ${
                        strength.score >= 85
                          ? "text-ink-forest"
                          : strength.score >= 70
                            ? "text-[#B26A00]"
                            : "text-[#C2410C]"
                      }`}
                    >
                      {strength.score}/100
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={openPolishModal}
                    className="inline-flex items-center gap-1.5 rounded-full border border-lilac-divider bg-[#F6EEFE] px-4 py-2 text-[13.5px] font-extrabold text-lilac-deep shadow-sm transition-colors hover:bg-lilac-pill"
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

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="space-y-5">
                  {/* 1. 3 Flagship Luxury Styles */}
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-[14.5px] font-extrabold uppercase tracking-wider text-ink-forest">
                        1. Phong cách thiết kế
                      </h3>
                      <button
                        type="button"
                        onClick={() => handleStyleChange("hanh-trinh")}
                        className={`text-[12px] font-bold hover:underline ${
                          displayStyle === "hanh-trinh"
                            ? "text-brand-orange"
                            : "text-ink-muted"
                        }`}
                      >
                        {displayStyle === "hanh-trinh"
                          ? "✓ Mẫu gốc CareerID"
                          : "Dùng mẫu gốc →"}
                      </button>
                    </div>

                    <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                      {FLAGSHIP_STYLES.map((st) => {
                        const active =
                          displayStyle === st.id ||
                          (st.id === "doanh-nghiep" &&
                            displayStyle === "hien-dai") ||
                          (st.id === "sang-tao" && displayStyle === "bien-tap");
                        return (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => handleStyleChange(st.id)}
                            className={`group flex flex-col items-center rounded-[14px] border p-1.5 text-center transition-all ${
                              active
                                ? "border-brand-orange bg-brand-peachSoft/60 ring-2 ring-brand-orange/25"
                                : "border-paper-border bg-white hover:border-brand-orange/50"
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
                                  st.id === "sang-tao"
                                    ? "editorial"
                                    : st.id === "quoc-te"
                                      ? "classic"
                                      : "modern"
                                }
                                density={density}
                                showMonogram={showMonogram}
                                baseWidth={794}
                                baseHeight={1060}
                              />
                            </div>
                            <span
                              className={`mt-1.5 text-[12.5px] font-extrabold leading-tight ${
                                active ? "text-[#C2410C]" : "text-ink"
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
                </div>
                <div className="space-y-5">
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
                                ? "border-brand-orange bg-brand-peachSoft text-[#C2410C] shadow-sm"
                                : "border-paper-border bg-white text-ink hover:border-ink-forest/40"
                            }`}
                          >
                            <span
                              className="flex h-5 w-5 shrink-0 overflow-hidden rounded-full border border-black/15"
                              aria-hidden="true"
                            >
                              <span
                                className="h-full w-1/2"
                                style={{ backgroundColor: pal.sidebarBg }}
                              />
                              <span
                                className="h-full w-1/2"
                                style={{ backgroundColor: pal.secondary }}
                              />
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
                            { id: "modern", label: "Inter" },
                            { id: "editorial", label: "Lora" },
                            { id: "classic", label: "Cổ điển" },
                          ] as Array<{ id: FontPairing; label: string }>
                        ).map((fp) => (
                          <button
                            key={fp.id}
                            type="button"
                            onClick={() => handleFontChange(fp.id)}
                            className={`rounded-[7px] py-1.5 text-[11.5px] font-bold transition-all ${
                              fontPairing === fp.id
                                ? "bg-ink-forest text-white shadow-sm"
                                : "text-ink-body hover:bg-white"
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
                            { id: "airy", label: "Thoáng" },
                            { id: "balanced", label: "Chuẩn" },
                            { id: "compact", label: "Gọn" },
                          ] as Array<{ id: LayoutDensity; label: string }>
                        ).map((dn) => (
                          <button
                            key={dn.id}
                            type="button"
                            onClick={() => handleDensityChange(dn.id)}
                            className={`rounded-[7px] py-1.5 text-[11.5px] font-bold transition-all ${
                              density === dn.id
                                ? "bg-ink-forest text-white shadow-sm"
                                : "text-ink-body hover:bg-white"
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
                            updateCv(cvFromStore.id, {
                              qrUrl: e.target.value,
                              showQr: true,
                            });
                          }}
                          placeholder="https://..."
                          className="career-input h-[36px] bg-white text-[12px]"
                        />
                        <div className="flex items-center justify-between text-[11.5px] text-ink-muted">
                          <span>Bấm được trực tiếp trong file PDF Vector</span>
                          <Link
                            to="/chia-se"
                            className="font-bold text-[#C2410C] hover:underline"
                          >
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
                      <span>
                        {savingToPortfolio ? "Đang lưu…" : "Lưu vào Hồ sơ số"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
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
                  <Sparkles className="h-3 w-3" /> AI gợi ý · Bạn duyệt từng mục
                  · Không tự bịa số liệu
                </div>
                <h2 className="mt-2 text-[22px] font-extrabold text-ink-deep">
                  Rà soát & Nâng cấp toàn bộ CV
                </h2>
                <p className="mt-0.5 text-[13.5px] text-ink-body">
                  Điểm hiện tại: <strong>{strength.score}/100</strong> (
                  {strength.grade})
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
                    <div className="text-[11px] font-bold text-ink-muted leading-tight">
                      {b.label}
                    </div>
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
                            ? "border-lilac-deep/50 bg-[#FAF6FF]"
                            : "border-paper-border bg-white opacity-75"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setSelectedPolishIds((prev) => ({
                                ...prev,
                                [item.id]: e.target.checked,
                              }))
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
                            <p className="text-[12px] text-ink-muted">
                              {item.note}
                            </p>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-[14px] border border-mint-line bg-[#F4FCF9] p-4 text-[14px] font-semibold text-ink-forest">
                  Các dòng mô tả trong CV của bạn đã khá rõ ràng và đầy đủ! Bạn
                  chỉ cần cân nhắc bổ sung thêm con số kết quả thực tế nếu có.
                </div>
              )}

              {/* Domain-Matched Skill Suggestions */}
              {polishPlan.suggestedSkills.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-[15px] font-extrabold text-ink-deep">
                    Gợi ý bổ sung kỹ năng phù hợp ngành nghề (chỉ chọn kỹ năng
                    bạn thực sự có)
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {polishPlan.suggestedSkills.map((sk) => {
                      const active = Boolean(selectedSkillAdditions[sk]);
                      return (
                        <button
                          key={sk}
                          type="button"
                          onClick={() =>
                            setSelectedSkillAdditions((prev) => ({
                              ...prev,
                              [sk]: !prev[sk],
                            }))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-bold transition-all ${
                            active
                              ? "border-brand-orange bg-brand-orange text-white"
                              : "border-paper-border bg-white text-ink hover:border-brand-orange"
                          }`}
                        >
                          {active ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" />
                          )}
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
