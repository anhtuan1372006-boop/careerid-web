import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  ChevronDown,
  Copy,
  Download,
  FileEdit,
  FileText,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { ASSETS } from "@/assets";
import { CvRenderer, type CvRenderVariant } from "@/components/cv/CvRenderer";
import { ScaledCvFrame } from "@/components/cv/ScaledCvFrame";
import {
  BooksRightProp,
  CameraBottomLeftProp,
  LeavesTopLeft,
} from "@/components/decorations/Decorations";
import { HeroBand } from "@/components/layout/HeroBand";
import { BookIcon } from "@/components/ui/BookIcon";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Modal } from "@/components/ui/Modal";
import { PageMeta } from "@/components/ui/PageMeta";
import { SIMILAR_CARDS_DATA } from "@/content/sample-cvs";
import { resolveEntryTrustLevel } from "@/services/portfolioSeed";
import { exportVectorCvPdf } from "@/services/vectorPdf";
import { buildPublicRouteUrl } from "@/config/env";
import { useAuthStore } from "@/store/useAuthStore";
import { useCvStore } from "@/store/useCvStore";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import type { ApplicationStatus, CV } from "@/types/cv";
import { useEntitlements } from "@/hooks/useEntitlements";

function resolveCardVariant(cv: CV): CvRenderVariant {
  if (
    cv.templateId === "hanh-trinh" &&
    cv.colorTheme === "lilac" &&
    cv.status === "draft"
  ) {
    return "draft-lilac";
  }
  if (cv.templateId === "toi-gian" && !cv.data.personal.avatar) {
    return "monochrome-minimal";
  }
  return "standard";
}

export const MyCvsPage: React.FC = () => {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const cvs = useCvStore((s) => s.cvs);
  const refresh = useCvStore((s) => s.refresh);
  const updateCv = useCvStore((s) => s.updateCv);
  const duplicateCv = useCvStore((s) => s.duplicateCv);
  const ent = useEntitlements();
  const deleteCv = useCvStore((s) => s.deleteCv);
  const portfolioEntries = usePortfolioStore((s) => s.entries);

  const hasSourceUpdate = (cv: CV): boolean =>
    cv.data.experiences.some((exp) => {
      if (!exp.sourceEntryId) return false;
      const src = portfolioEntries.find((e) => e.id === exp.sourceEntryId);
      return Boolean(
        src && exp.sourceRevision && src.at !== exp.sourceRevision,
      );
    });

  const handleSyncFromPortfolio = (cv: CV) => {
    const nextExps = cv.data.experiences.map((exp) => {
      if (!exp.sourceEntryId) return exp;
      const src = portfolioEntries.find((e) => e.id === exp.sourceEntryId);
      if (!src) return exp;
      const bullets = [
        ...(src.work || "").split(/\r?\n/),
        ...(src.result ? [src.result] : []),
      ]
        .map((s) => s.replace(/^[•\-–]\s*/, "").trim())
        .filter(Boolean);
      return {
        ...exp,
        company: src.org || src.title,
        position: src.role || src.title,
        startYear: src.start?.slice(0, 4) || exp.startYear,
        endYear: src.ongoing ? null : src.end?.slice(0, 4) || exp.endYear,
        current: src.ongoing,
        bullets: bullets.length ? bullets : exp.bullets,
        trustLevel: resolveEntryTrustLevel(src),
        verifierSummary: src.verifierSummary,
        sourceRevision: src.at,
      };
    });
    updateCv(cv.id, { data: { ...cv.data, experiences: nextExps } });
    toast.success("Đã cập nhật CV từ dữ liệu mới nhất trong Hồ sơ số!");
  };

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] = useState<CV | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<CV | null>(null);
  const [exportingCv, setExportingCv] = useState<CV | null>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    refresh(user?.id ?? null);
  }, [user?.id, refresh]);

  useEffect(() => {
    const close = () => setOpenMenuId(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, []);

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    updateCv(renameTarget.id, { title: renameValue.trim() });
    toast.success("Đã đổi tên CV");
    setRenameTarget(null);
  };

  const handleDuplicate = (cv: CV) => {
    if (!ent.canCreateCv) {
      setOpenMenuId(null);
      ent.requirePlus("cv_versions");
      return;
    }
    duplicateCv(cv.id, user?.id ?? null);
    toast.success("Đã nhân bản CV");
    setOpenMenuId(null);
  };

  const handleToggleStatus = (cv: CV) => {
    const nextStatus = cv.status === "draft" ? "done" : "draft";
    updateCv(cv.id, { status: nextStatus });
    toast.success(
      nextStatus === "draft"
        ? "Đã đánh dấu là bản nháp"
        : "Đã đánh dấu hoàn tất",
    );
    setOpenMenuId(null);
  };

  const handleQuickPdf = async (cv: CV) => {
    setOpenMenuId(null);
    setExportingCv(cv);
    try {
      const name = await exportVectorCvPdf({
        title: cv.title,
        templateId: cv.templateId,
        colorTheme: cv.colorTheme,
        displayStyle: cv.displayStyle,
        language: cv.language,
        fontPairing: cv.fontPairing,
        density: cv.density,
        showMonogram: cv.showMonogram,
        paperSize: "a4",
        qrUrl: cv.showQr
          ? cv.qrUrl || buildPublicRouteUrl("/ho-so-mau")
          : undefined,
        qrLabel: cv.qrLabel,
        showTrustBadges: Boolean(cv.showTrustBadges),
        data: cv.data,
      });
      toast.success(`Đã xuất PDF Vector sắc nét (${name})!`);
    } catch {
      toast.error("Không thể xuất PDF. Vui lòng thử lại.");
    } finally {
      setExportingCv(null);
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteCv(deleteTarget.id, user?.id ?? null);
    toast.success("Đã xóa CV");
    setDeleteTarget(null);
  };

  const tryTemplates = [
    {
      slug: "toi-gian" as const,
      theme: "lilac" as const,
      data: SIMILAR_CARDS_DATA["toi-gian"],
    },
    {
      slug: "sang-tao" as const,
      theme: "lilac" as const,
      data: SIMILAR_CARDS_DATA["sang-tao"],
    },
    {
      slug: "phan-tich" as const,
      theme: "mint" as const,
      data: SIMILAR_CARDS_DATA["phan-tich"],
    },
  ];

  return (
    <>
      <PageMeta title="CV của tôi – CareerID" />

      {/* Hidden PDF export container */}
      {exportingCv && (
        <div
          className="pointer-events-none fixed -left-[9999px] top-0 z-[-1]"
          aria-hidden="true"
        >
          <div ref={exportRef}>
            <CvRenderer
              templateId={exportingCv.templateId}
              colorTheme={exportingCv.colorTheme}
              displayStyle={exportingCv.displayStyle}
              language={exportingCv.language}
              data={exportingCv.data}
              variant={resolveCardVariant(exportingCv)}
            />
          </div>
        </div>
      )}

      <div className="relative min-h-[968px]">
        <HeroBand variant="thin" />

        <div className="relative mx-auto max-w-[1536px] px-4 sm:px-6 lg:px-[24px]">
          <LeavesTopLeft className="hidden md:block absolute left-0 top-0 z-10 w-[135px]" />

          {/* Top Workspace: Left Sidebar + Main CV Grid */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[216px_1fr] gap-6 pt-[26px] pc:pt-[48px]">
            {/* Left Account Sidebar matching PC/07 */}
            <aside className="flex flex-col gap-5 pt-2 lg:pt-[50px]">
              <div className="flex items-center gap-3 px-2">
                <img
                  src={user?.avatar || ASSETS.ngaHoAvatar}
                  alt={user?.fullName || "Nga Ho"}
                  className="h-[68px] w-[68px] rounded-full object-cover ring-2 ring-paper-border shadow-sm"
                />
                <div className="inline-flex items-center gap-1.5 text-[21px] font-bold text-ink">
                  <span className="truncate max-w-[105px]">
                    {user?.fullName || "Nga Ho"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-ink-body" />
                </div>
              </div>

              <nav className="flex lg:flex-col gap-2">
                <Link
                  to="/cv-cua-toi"
                  className="flex items-center gap-3 rounded-[14px] bg-brand-peach px-4 py-3 text-[19px] font-bold text-brand-orange shadow-sm"
                >
                  <FileText className="h-5 w-5" />
                  <span>{t("nav.myCvs")}</span>
                </Link>
                <Link
                  to="/tai-khoan"
                  className="flex items-center gap-3 rounded-[14px] px-4 py-3 text-[19px] font-medium text-ink hover:bg-paper-deep/80"
                >
                  <UserIcon className="h-5 w-5" />
                  <span>{t("nav.account")}</span>
                </Link>
              </nav>
            </aside>

            {/* Right Main Grid */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <BookIcon size={46} />
                  <h1 className="text-[36px] sm:text-[46px] font-extrabold leading-none text-ink-deep">
                    {t("myCvs.title")}
                  </h1>
                </div>

                <Link
                  to="/tao-cv"
                  className="btn-primary h-[46px] rounded-[11px] px-6 text-[20px] font-bold"
                >
                  <Plus className="h-5 w-5 stroke-[2.8]" />
                  <span>{t("myCvs.createNew")}</span>
                </Link>
              </div>

              {/* Empty state OR 4-card grid */}
              {cvs.length === 0 ? (
                <div className="career-card mt-8 p-12 text-center">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-mint-active text-ink-forest">
                    <FileText className="h-10 w-10" />
                  </div>
                  <h2 className="mt-4 text-[24px] font-extrabold text-ink">
                    {t("myCvs.emptyTitle")}
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-[16px] text-ink-muted">
                    {t("myCvs.emptyDesc")}
                  </p>
                  <Link
                    to="/tao-cv"
                    className="btn-primary mt-6 h-[48px] px-7 text-[18px]"
                  >
                    <Plus className="h-5 w-5" />
                    <span>{t("myCvs.createNew")}</span>
                  </Link>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                  {cvs.map((cv, idx) => {
                    const isLatest = idx === 0;
                    const menuOpen = openMenuId === cv.id;
                    return (
                      <article
                        key={cv.id}
                        className="group relative flex flex-col rounded-[16px] border border-paper-border bg-paper-card p-2.5 pb-3.5 shadow-card-sm transition hover:shadow-card"
                      >
                        <Link
                          to={`/cv/${cv.id}/chinh-sua`}
                          className="block overflow-hidden rounded-[10px] border border-paper-border/80 bg-white"
                        >
                          <ScaledCvFrame
                            templateId={cv.templateId}
                            colorTheme={cv.colorTheme}
                            displayStyle={cv.displayStyle}
                            language={cv.language}
                            data={cv.data}
                            variant={resolveCardVariant(cv)}
                            baseWidth={794}
                            baseHeight={1130}
                          />
                        </Link>

                        <h2 className="mt-3 truncate px-1 text-[18px] font-bold text-ink">
                          {cv.title}
                        </h2>

                        {/* Application Tracking & Portfolio Sync (Spec Section 4.7 Step 8) */}
                        <div className="px-1 space-y-1.5 empty:hidden">
                          {hasSourceUpdate(cv) && (
                            <button
                              type="button"
                              onClick={() => handleSyncFromPortfolio(cv)}
                              className="w-full rounded-[8px] border border-mint-line bg-mint-active/80 px-2.5 py-1 text-[12px] font-bold text-ink-forest hover:bg-mint-active"
                            >
                              Có cập nhật mới từ Hồ sơ số · Áp dụng
                            </button>
                          )}
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                          <div className="flex items-center gap-2">
                            {cv.status === "draft" && (
                              <span className="whitespace-nowrap shrink-0 rounded-full bg-lilac-pill px-3.5 py-1 text-[14.5px] font-bold text-lilac-deep">
                                {t("myCvs.draft")}
                              </span>
                            )}
                            <Link
                              to={`/cv/${cv.id}/chinh-sua`}
                              className={`btn-primary h-[36px] shrink-0 whitespace-nowrap rounded-[9px] px-4 text-[15px] font-bold transition-opacity ${
                                isLatest
                                  ? "opacity-100"
                                  : "hidden group-hover:inline-flex focus:inline-flex"
                              }`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>{t("myCvs.edit")}</span>
                            </Link>
                          </div>

                          {/* Three-dots action dropdown */}
                          <div
                            className="relative"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setOpenMenuId(menuOpen ? null : cv.id)
                              }
                              aria-label={`Tùy chọn cho ${cv.title}`}
                              className="flex h-8 w-10 items-center justify-center rounded-full border border-paper-border bg-white text-ink hover:bg-paper-deep"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>

                            {menuOpen && (
                              <div
                                role="menu"
                                className="absolute right-0 bottom-10 z-30 w-60 rounded-[14px] border border-paper-border bg-white p-1.5 shadow-card-lg"
                              >
                                <label className="block px-3 pb-2 pt-1.5 text-[12px] font-bold uppercase tracking-wide text-ink-muted">
                                  Trạng thái ứng tuyển
                                  <select
                                    aria-label="Trạng thái ứng tuyển"
                                    value={cv.applicationStatus || "none"}
                                    onChange={(e) => {
                                      updateCv(cv.id, {
                                        applicationStatus: e.target
                                          .value as ApplicationStatus,
                                      });
                                      toast.success(
                                        "Đã cập nhật trạng thái ứng tuyển",
                                      );
                                    }}
                                    className="mt-1 w-full rounded-[8px] border border-paper-border bg-paper-input px-2.5 py-1.5 text-[13.5px] font-semibold text-ink"
                                  >
                                    <option value="none">
                                      Chưa gửi ứng tuyển
                                    </option>
                                    <option value="sent">Đã gửi CV</option>
                                    <option value="interview">
                                      Đang phỏng vấn
                                    </option>
                                    <option value="offer">
                                      Nhận đề nghị (Offer)
                                    </option>
                                    <option value="rejected">
                                      Chưa phù hợp
                                    </option>
                                  </select>
                                </label>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setRenameTarget(cv);
                                    setRenameValue(cv.title);
                                    setOpenMenuId(null);
                                  }}
                                  className="flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-left text-[14.5px] font-medium text-ink hover:bg-brand-peachSoft"
                                >
                                  <FileEdit className="h-4 w-4" />
                                  <span>{t("myCvs.actions.rename")}</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => handleDuplicate(cv)}
                                  className="flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-left text-[14.5px] font-medium text-ink hover:bg-brand-peachSoft"
                                >
                                  <Copy className="h-4 w-4" />
                                  <span>{t("myCvs.actions.duplicate")}</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => handleQuickPdf(cv)}
                                  className="flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-left text-[14.5px] font-medium text-ink hover:bg-brand-peachSoft"
                                >
                                  <Download className="h-4 w-4" />
                                  <span>{t("myCvs.actions.downloadPdf")}</span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => handleToggleStatus(cv)}
                                  className="flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-left text-[14.5px] font-medium text-ink hover:bg-brand-peachSoft"
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                  <span>
                                    {cv.status === "draft"
                                      ? t("myCvs.actions.markDone")
                                      : t("myCvs.actions.markDraft")}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  role="menuitem"
                                  onClick={() => {
                                    setDeleteTarget(cv);
                                    setOpenMenuId(null);
                                  }}
                                  className="flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-left text-[14.5px] font-medium text-feedback-badText hover:bg-feedback-badBg"
                                >
                                  <Trash2 className="h-4 w-4" />
                                  <span>{t("myCvs.actions.delete")}</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Lilac Wave Section: "Mẫu bạn có thể thử" matching PC/07 */}
        <section className="relative mt-5 overflow-hidden bg-gradient-to-b from-transparent via-[#EBE1FA]/85 to-[#E2D4F8] pt-5 pb-6">
          <div className="relative mx-auto max-w-[1536px] px-4 sm:px-8 lg:pl-[256px] lg:pr-[92px]">
            <CameraBottomLeftProp className="hidden xl:block absolute left-0 bottom-0 z-20 w-[240px]" />
            <BooksRightProp className="hidden xl:block absolute right-0 bottom-0 z-10 w-[105px]" />

            <div className="relative z-10 flex items-center gap-3">
              <BookIcon size={36} />
              <h2 className="text-[28px] sm:text-[32px] font-extrabold text-ink-deep">
                {t("myCvs.tryTemplates")}
              </h2>
            </div>

            <div className="relative z-10 mt-4 grid grid-cols-1 md:grid-cols-3 gap-5">
              {tryTemplates.map((tpl) => (
                <Link
                  key={tpl.slug}
                  to={`/mau-cv/${tpl.slug}`}
                  className="block overflow-hidden rounded-[14px] border border-paper-border bg-white shadow-cv transition-transform hover:-translate-y-1.5"
                >
                  <ScaledCvFrame
                    templateId={tpl.slug}
                    colorTheme={tpl.theme}
                    language="vi"
                    data={tpl.data}
                    variant="detail-similar"
                    baseWidth={794}
                    baseHeight={525}
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Rename Modal */}
      <Modal
        open={renameTarget !== null}
        onClose={() => setRenameTarget(null)}
        title="Đổi tên CV"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleRenameSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="rename-cv-input"
              className="mb-1.5 block text-[15px] font-semibold text-ink"
            >
              Tên CV mới
            </label>
            <input
              id="rename-cv-input"
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="career-input"
              autoFocus
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setRenameTarget(null)}
              className="btn-outline-ink px-4 py-2 text-[15px]"
            >
              Hủy
            </button>
            <button type="submit" className="btn-primary px-5 py-2 text-[15px]">
              Lưu tên mới
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Xóa CV vĩnh viễn?"
        description={`Bạn có chắc muốn xóa "${deleteTarget?.title || ""}"? Hành động này không thể hoàn tác.`}
        confirmLabel="Xóa CV"
      />
    </>
  );
};
