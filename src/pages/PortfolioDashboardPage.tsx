import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CalendarRange,
  CheckCircle2,
  FileArchive,
  FileText,
  Paperclip,
  Plus,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PortfolioShell } from '@/components/layout/PortfolioShell';
import { PageMeta } from '@/components/ui/PageMeta';
import { PlanPill } from '@/components/billing/BillingBits';
import { useEntitlements } from '@/hooks/useEntitlements';
import { TrustBadge } from '@/cv-templates/CvHelpers';
import { hasEvidence, resolveEntryTrustLevel, splitNormalizedSkills } from '@/services/portfolioSeed';
import { useAuthStore } from '@/store/useAuthStore';
import { useCvStore } from '@/store/useCvStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';

export const PortfolioDashboardPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const authMode = useAuthStore((s) => s.authMode);
  const profile = usePortfolioStore((s) => s.profile);
  const entries = usePortfolioStore((s) => s.entries);
  const cvs = useCvStore((s) => s.cvs);
  const refreshCvs = useCvStore((s) => s.refresh);
  const ent = useEntitlements();

  useEffect(() => {
    refreshCvs(user?.id ?? null);
  }, [user?.id, refreshCvs]);

  const activeEntries = entries.filter((e) => !e.draft);
  const draftEntries = entries.filter((e) => e.draft);
  const withEvidenceCount = entries.filter(hasEvidence).length;
  const verifiedCount = entries.filter((e) => resolveEntryTrustLevel(e) >= 2).length;
  const allSkills = Array.from(
    new Set([
      ...splitNormalizedSkills(profile?.skills),
      ...entries.flatMap((e) => splitNormalizedSkills(e.skills)),
    ]),
  );

  // Completion percentage across 6 milestones
  const checks = [
    Boolean(profile?.name && profile?.school),
    Boolean(profile?.major && profile?.start),
    allSkills.length >= 3,
    activeEntries.length >= 3,
    withEvidenceCount >= 1,
    cvs.length >= 1,
  ];
  const completionPct = Math.round((checks.filter(Boolean).length / checks.length) * 100);

  const staleDrafts = draftEntries.filter((d) => Date.now() - (d.at || 0) > 3 * 24 * 60 * 60 * 1000);

  const suggestedTasks = [
    {
      done: Boolean(profile?.onboardingDone && profile?.school),
      title: 'Hoàn tất thông tin trường, ngành & số năm đào tạo',
      to: '/thiet-lap',
      cta: 'Thiết lập',
    },
    {
      done: activeEntries.length >= 3,
      title: `Ghi ít nhất 3 trải nghiệm đầu tiên (${activeEntries.length}/3)`,
      to: '/trai-nghiem',
      cta: 'Thêm mục',
    },
    {
      done: withEvidenceCount >= 1,
      title: 'Đính kèm ảnh, PDF hoặc đường dẫn minh chứng cho 1 mục',
      to: '/hoc-ky',
      cta: 'Bổ sung',
    },
    {
      done: verifiedCount >= 1,
      title: 'Mời giảng viên, quản lý hoặc chủ nhiệm CLB xác nhận',
      to: '/hoc-ky',
      cta: 'Mời xác nhận',
    },
    {
      done: cvs.length >= 1,
      title: 'Tự tổng hợp CV theo vị trí ứng tuyển kèm mã QR',
      to: '/theo-vi-tri',
      cta: 'Tạo CV',
    },
  ];

  return (
    <>
      <PageMeta title="Bảng điều khiển Hồ sơ số – CareerID" />
      <PortfolioShell
        title={`Xin chào, ${profile?.name || user?.fullName || 'bạn'}!`}
        subtitle={
          [profile?.major, profile?.school, profile?.cohort].filter(Boolean).join(' · ') ||
          'Mỗi học kỳ, lật thêm một trang mới vào hành trình nghề nghiệp có minh chứng của bạn.'
        }
        actions={
          <>
            <Link to="/trai-nghiem" className="btn-primary h-[44px] px-5 text-[15.5px]">
              <Plus className="h-4 w-4" />
              Thêm trải nghiệm
            </Link>
            <Link
              to="/theo-vi-tri"
              className="btn-outline-ink h-[44px] px-5 text-[15px] bg-white"
            >
              <Sparkles className="h-4 w-4 text-brand-orange" />
              Tạo CV theo JD
            </Link>
          </>
        }
      >
        {/* Alerts / Reminders */}
        <div className="space-y-3 mb-6">
          {!profile?.secondaryEmail && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#E5C185] bg-[#FFF8EB] px-4 py-3 text-[14px] text-[#7A4A00]">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#B26A00]" />
                <span>
                  Gợi ý bảo vệ tài khoản: hãy thêm <strong>email cá nhân phụ</strong> để không mất
                  hồ sơ khi email trường (.edu.vn) bị khóa sau tốt nghiệp.
                </span>
              </div>
              <Link to="/tai-khoan" className="font-bold underline shrink-0">
                Thêm email phụ →
              </Link>
            </div>
          )}

          {staleDrafts.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-lilac-divider bg-[#F6EEFE] px-4 py-3 text-[14px] text-lilac-deep">
              <span>
                Bạn còn <strong>{staleDrafts.length} mục nháp</strong> đã tạo quá 3 ngày chưa hoàn
                thiện minh chứng.
              </span>
              <Link to="/hoc-ky" className="font-bold underline">
                Hoàn thiện ngay →
              </Link>
            </div>
          )}
        </div>

        {/* CV số hoàn chỉnh */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[22px] border border-mint-line/60 bg-gradient-to-r from-[#062E24] via-[#0E3B30] to-[#1F5A49] p-5 text-white shadow-card-sm">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-white/10 text-mint-hero">
              <FileArchive className="h-6 w-6" />
            </span>
            <div>
              <div className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-wider text-mint-hero">
                CV số hoàn chỉnh <PlanPill plus={ent.isPlus} />
              </div>
              <div className="text-[18px] font-extrabold leading-snug">Đóng gói toàn bộ hồ sơ, minh chứng và CV vào một tệp duy nhất</div>
              <div className="text-[13.5px] text-white/75">Gửi nhà tuyển dụng qua email, mở được trên mọi thiết bị, tự kiểm tra toàn vẹn bằng SHA-256.</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/cv-so-mau" className="inline-flex h-[42px] items-center gap-1.5 rounded-[11px] border border-white/30 px-4 text-[14px] font-semibold text-white hover:bg-white/10">
              Xem mẫu
            </Link>
            <Link to="/ho-so-so" className="btn-primary h-[42px] px-4 text-[14px]">
              Tạo tệp Hồ sơ số <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-[20px] border border-mint-line/60 bg-gradient-to-br from-[#E2FAF1] to-white p-5 shadow-card-sm">
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-bold text-ink-forest">Độ hoàn thiện hồ sơ</span>
              <span className="text-[24px] font-extrabold text-ink-forest">{completionPct}%</span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white border border-mint-line/50">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#062E24] to-[#EC550F] transition-all"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="mt-2 text-[12.5px] text-ink-body">{allSkills.length} kỹ năng đã ghi nhận</p>
          </div>

          <div className="rounded-[20px] border border-paper-border bg-white p-5 shadow-card-sm">
            <div className="flex items-center gap-2 text-[13.5px] font-bold text-ink-body">
              <CalendarRange className="h-4 w-4 text-brand-orange" />
              Trải nghiệm đã lưu
            </div>
            <div className="mt-2 text-[32px] font-extrabold text-ink-deep">{entries.length}</div>
            <p className="text-[12.5px] text-ink-muted">
              {activeEntries.length} hoàn chỉnh · {draftEntries.length} nháp
            </p>
          </div>

          <div className="rounded-[20px] border border-paper-border bg-white p-5 shadow-card-sm">
            <div className="flex items-center gap-2 text-[13.5px] font-bold text-ink-body">
              <Paperclip className="h-4 w-4 text-ink-forest" />
              Minh chứng & Xác nhận
            </div>
            <div className="mt-2 text-[32px] font-extrabold text-ink-deep">
              {withEvidenceCount}{' '}
              <span className="text-[16px] font-bold text-ink-forest">
                ({verifiedCount} đã xác nhận)
              </span>
            </div>
            <p className="text-[12.5px] text-ink-muted">
              {authMode === 'cloud' ? 'Hỗ trợ mời xác nhận trực tuyến' : 'Đang lưu trên thiết bị'}
            </p>
          </div>

          <div className="rounded-[20px] border border-paper-border bg-white p-5 shadow-card-sm">
            <div className="flex items-center gap-2 text-[13.5px] font-bold text-ink-body">
              <FileText className="h-4 w-4 text-lilac-deep" />
              Phiên bản CV
            </div>
            <div className="mt-2 text-[32px] font-extrabold text-ink-deep">{cvs.length}</div>
            <Link
              to="/cv-cua-toi"
              className="mt-1 inline-flex items-center gap-1 text-[12.5px] font-bold text-[#C2410C] hover:underline"
            >
              Mở kho CV <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Main 2-Column Content */}
        <div className="mt-7 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-6">
          {/* Left: Suggested Next Steps + Recent Entries */}
          <div className="space-y-6">
            <section className="rounded-[22px] border border-paper-border bg-white p-6 shadow-card-sm">
              <h2 className="text-[21px] font-extrabold text-ink-deep">Gợi ý bước tiếp theo</h2>
              <div className="mt-4 space-y-2.5">
                {suggestedTasks.map((task) => (
                  <div
                    key={task.title}
                    className={`flex items-center justify-between gap-3 rounded-[14px] border px-4 py-3 ${
                      task.done
                        ? 'border-mint-line/40 bg-[#F4FCF9]'
                        : 'border-paper-border bg-paper-input'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CheckCircle2
                        className={`h-5 w-5 shrink-0 ${
                          task.done ? 'text-ink-forest' : 'text-ink-inputBorder'
                        }`}
                      />
                      <span
                        className={`text-[14.5px] ${
                          task.done ? 'line-through text-ink-muted' : 'font-semibold text-ink'
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>
                    {!task.done && (
                      <Link
                        to={task.to}
                        className="shrink-0 rounded-full bg-brand-peachSoft px-3.5 py-1 text-[13px] font-bold text-[#C2410C] hover:bg-brand-peach"
                      >
                        {task.cta}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[22px] border border-paper-border bg-white p-6 shadow-card-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-[21px] font-extrabold text-ink-deep">Trải nghiệm gần đây</h2>
                <Link
                  to="/hoc-ky"
                  className="text-[14.5px] font-bold text-[#C2410C] hover:underline"
                >
                  Xem dòng thời gian →
                </Link>
              </div>
              {entries.length === 0 ? (
                <div className="mt-4 rounded-[16px] border border-dashed border-paper-border bg-paper p-6 text-center">
                  <p className="text-[15px] text-ink-body">
                    Chưa có mục trải nghiệm nào. Hãy thêm một đồ án, CLB hoặc công việc bạn từng làm!
                  </p>
                  <Link to="/trai-nghiem" className="btn-primary mt-4 h-[42px] px-5 text-[15px]">
                    Ghi trang đầu tiên
                  </Link>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {entries.slice(0, 4).map((entry) => (
                    <Link
                      key={entry.id}
                      to={`/chi-tiet/${entry.id}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-paper-border bg-paper-input px-4 py-3 hover:border-brand-orange transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-[15.5px] text-ink truncate">
                          {entry.title}
                        </div>
                        <div className="text-[13px] text-ink-muted truncate">
                          {[entry.type, entry.org, entry.start].filter(Boolean).join(' · ')}
                        </div>
                      </div>
                      <TrustBadge level={resolveEntryTrustLevel(entry)} />
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right: Quick Tools & Recent CVs */}
          <div className="space-y-6">
            <section className="rounded-[22px] border border-paper-border bg-white p-6 shadow-card-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-[21px] font-extrabold text-ink-deep">CV gần đây</h2>
                <Link
                  to="/cv-cua-toi"
                  className="text-[14.5px] font-bold text-[#C2410C] hover:underline"
                >
                  Tất cả CV →
                </Link>
              </div>
              {cvs.length === 0 ? (
                <div className="mt-4 rounded-[16px] border border-dashed border-paper-border bg-paper p-6 text-center">
                  <p className="text-[14.5px] text-ink-body">
                    Chưa có CV nào. Tổng hợp từ Hồ sơ số hoặc chọn mẫu CV nhanh ngay!
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                    <Link to="/theo-vi-tri" className="btn-primary h-[40px] px-4 text-[14.5px]">
                      Tổng hợp theo JD
                    </Link>
                    <Link to="/tao-cv" className="btn-outline-ink h-[40px] px-4 text-[14.5px]">
                      Tạo CV nhanh
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {cvs.slice(0, 4).map((cv) => (
                    <div
                      key={cv.id}
                      className="flex items-center justify-between gap-3 rounded-[14px] border border-paper-border bg-paper-input px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-[15px] text-ink truncate">{cv.title}</div>
                        <div className="text-[12.5px] text-ink-muted">
                          {cv.targetRole || 'Chưa ghi vị trí'} ·{' '}
                          {cv.language === 'en' ? 'English' : 'Tiếng Việt'}
                          {cv.matchScore != null ? ` · Khớp JD ${cv.matchScore}%` : ''}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Link
                          to={`/cv/${cv.id}/chinh-sua`}
                          className="rounded-[9px] bg-brand-peachSoft px-3 py-1.5 text-[13px] font-bold text-[#C2410C] hover:bg-brand-peach"
                        >
                          Sửa
                        </Link>
                        <Link
                          to={`/cv/${cv.id}/xem-truoc`}
                          className="rounded-[9px] bg-ink-forest px-3 py-1.5 text-[13px] font-bold text-white hover:opacity-90"
                        >
                          Xuất PDF
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Quick Feature Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link
                to="/chia-se"
                className="rounded-[20px] border border-mint-line/60 bg-[#EBFAF4] p-5 hover:-translate-y-0.5 transition-transform"
              >
                <QrCode className="h-7 w-7 text-ink-forest" />
                <h3 className="mt-3 text-[17px] font-extrabold text-ink-deep">Chia sẻ Link & QR</h3>
                <p className="mt-1 text-[13.5px] text-ink-body">
                  Tạo mã QR có mã PIN, hạn dùng và nút thu hồi ngay lập tức.
                </p>
              </Link>

              <Link
                to="/nhap-cv"
                className="rounded-[20px] border border-lilac-divider/60 bg-[#F4ECFD] p-5 hover:-translate-y-0.5 transition-transform"
              >
                <ShieldCheck className="h-7 w-7 text-lilac-deep" />
                <h3 className="mt-3 text-[17px] font-extrabold text-ink-deep">Nhập CV PDF/DOCX</h3>
                <p className="mt-1 text-[13.5px] text-ink-body">
                  Tách dữ liệu từ CV cũ ngay trên thiết bị, duyệt rồi chuyển thành CV đẹp.
                </p>
              </Link>
            </div>
          </div>
        </div>
      </PortfolioShell>
    </>
  );
};
