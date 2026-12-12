import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Copy,
  Download,
  ExternalLink,
  History,
  Mail,
  MapPin,
  Pencil,
  Send,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { PortfolioShell } from '@/components/layout/PortfolioShell';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { PageMeta } from '@/components/ui/PageMeta';
import { buildPublicRouteUrl } from '@/config/env';
import { TrustBadge } from '@/cv-templates/CvHelpers';
import { classifyVerifierEmailDomain } from '@/services/evidence';
import { resolveEntryTrustLevel, splitNormalizedSkills } from '@/services/portfolioSeed';
import { supabaseService } from '@/services/supabase';
import { useAuthStore } from '@/store/useAuthStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { VerificationRequestRow } from '@/types/portfolio';
import { NotFoundPage } from './NotFoundPage';

export const PortfolioEntryDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const authMode = useAuthStore((s) => s.authMode);
  const entries = usePortfolioStore((s) => s.entries);
  const deleteEntry = usePortfolioStore((s) => s.deleteEntry);

  const entry = entries.find((e) => e.id === id);

  const [invites, setInvites] = useState<VerificationRequestRow[]>([]);
  const [loadingInvites, setLoadingInvites] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Invite form state
  const [vEmail, setVEmail] = useState('');
  const [vName, setVName] = useState('');
  const [vTitle, setVTitle] = useState('');
  const [vOrg, setVOrg] = useState('');
  const [sendingInvite, setSendingInvite] = useState(false);
  const [createdToken, setCreatedToken] = useState<string | null>(null);

  const loadInvites = async () => {
    if (authMode !== 'cloud' || !entry) return;
    setLoadingInvites(true);
    try {
      const list = await supabaseService.listVerificationInvites(entry.id);
      setInvites(list);
    } catch {
      // silent
    } finally {
      setLoadingInvites(false);
    }
  };

  useEffect(() => {
    void loadInvites();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authMode, entry?.id]);

  if (!entry) return <NotFoundPage />;

  const confirmedInvite = invites.find((r) => !r.revoked_at && r.decision === 'Xác nhận đúng');
  const computedTrust = confirmedInvite && !entry.lockedByPartner ? 2 : resolveEntryTrustLevel(entry);
  const skills = splitNormalizedSkills(entry.skills);

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (entry.draft) {
      toast.error('Hãy hoàn tất và lưu mục này (không ở trạng thái nháp) trước khi mời xác nhận.');
      return;
    }
    const emailClean = vEmail.trim().toLowerCase();
    if (!emailClean || !vName.trim() || !vTitle.trim() || !vOrg.trim()) {
      toast.error('Vui lòng điền đủ email, họ tên, chức vụ và đơn vị người xác nhận.');
      return;
    }
    if (emailClean === (user?.email || '').toLowerCase()) {
      toast.error('Không thể tự mời xác nhận bằng chính email tài khoản của bạn.');
      return;
    }

    setSendingInvite(true);
    try {
      const domainLabel =
        classifyVerifierEmailDomain(emailClean) === 'org' ? 'Email tổ chức' : 'Email cá nhân';
      const verifierLabel = `${vName.trim()} · ${vTitle.trim()} · ${vOrg.trim()} (${domainLabel})`;
      const token = await supabaseService.createVerificationInvite(
        { id: entry.id },
        emailClean,
        verifierLabel,
      );
      setCreatedToken(token);
      setVEmail('');
      setVName('');
      setVTitle('');
      setVOrg('');
      toast.success('Đã tạo lời mời xác nhận! Sao chép liên kết gửi cho người phụ trách.');
      await loadInvites();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Chưa thể tạo lời mời xác nhận.');
    } finally {
      setSendingInvite(false);
    }
  };

  const handleCancelInvite = async (token: string) => {
    try {
      await supabaseService.cancelVerificationInvite(token);
      toast.success('Đã thu hồi lời mời xác nhận.');
      await loadInvites();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể thu hồi lời mời.');
    }
  };

  const copyLink = async (path: string) => {
    await navigator.clipboard.writeText(buildPublicRouteUrl(path));
    toast.success('Đã sao chép liên kết xác nhận!');
  };

  const handleDelete = async () => {
    await deleteEntry(entry.id);
    setDeleteOpen(false);
    toast.success('Đã xóa trải nghiệm khỏi hồ sơ.');
    navigate('/hoc-ky');
  };

  return (
    <>
      <PageMeta title={`${entry.title} – Hồ sơ số CareerID`} />
      <PortfolioShell
        title={entry.title}
        subtitle={`${entry.type} · ${[entry.role, entry.org].filter(Boolean).join(' · ')}`}
        actions={
          <>
            <Link to="/hoc-ky" className="btn-outline-ink h-[42px] px-4 text-[14.5px] bg-white">
              <ArrowLeft className="h-4 w-4" />
              Dòng thời gian
            </Link>
            {!entry.lockedByPartner && (
              <>
                <Link to={`/trai-nghiem/${entry.id}`} className="btn-primary h-[42px] px-5 text-[15px]">
                  <Pencil className="h-4 w-4" />
                  Chỉnh sửa
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteOpen(true)}
                  className="inline-flex h-[42px] items-center gap-1.5 rounded-[11px] border border-feedback-badText/40 bg-feedback-badBg px-4 text-[14.5px] font-bold text-feedback-badText"
                >
                  <Trash2 className="h-4 w-4" />
                  Xóa
                </button>
              </>
            )}
          </>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-6 items-start">
          {/* Left: Entry Content + Evidence + Version History */}
          <div className="space-y-6">
            <section className="career-card p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <TrustBadge
                  level={computedTrust}
                  suffix={
                    confirmedInvite
                      ? classifyVerifierEmailDomain(confirmedInvite.recipient) === 'org'
                        ? 'Email tổ chức'
                        : 'Cá nhân'
                      : undefined
                  }
                  size="md"
                />
                {entry.draft && (
                  <span className="rounded-full bg-lilac-pill px-3 py-1 text-[12.5px] font-bold text-lilac-deep">
                    Bản nháp (chưa thể chia sẻ hoặc mời xác nhận)
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[14.5px] text-ink-body border-y border-paper-border py-3.5">
                {entry.org && (
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Building2 className="h-4 w-4 text-brand-orange" />
                    {entry.org}
                  </span>
                )}
                {entry.place && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-ink-muted" />
                    {entry.place}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-ink-muted" />
                  {entry.start || 'Chưa gắn ngày'} – {entry.ongoing ? 'Hiện tại' : entry.end || '—'}
                </span>
              </div>

              {entry.work && (
                <div>
                  <h2 className="text-[16px] font-extrabold text-ink-forest">
                    {entry.team ? 'Phần việc cá nhân tôi trực tiếp thực hiện' : 'Nội dung công việc'}
                  </h2>
                  <p className="mt-1.5 whitespace-pre-line text-[15.5px] leading-relaxed text-ink-body">
                    {entry.work}
                  </p>
                </div>
              )}

              {entry.result && (
                <div className="rounded-[14px] border border-mint-line/60 bg-[#F2FCF8] p-4">
                  <h2 className="text-[15.5px] font-extrabold text-ink-forest">Kết quả đo được</h2>
                  <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed text-ink">
                    {entry.result}
                  </p>
                </div>
              )}

              {skills.length > 0 && (
                <div>
                  <h2 className="text-[15px] font-extrabold text-ink">Kỹ năng gắn với mục này</h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {skills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-full border border-mint-line/60 bg-mint-active/60 px-3.5 py-1 text-[13.5px] font-semibold text-ink-forest"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Evidence Section */}
            <section className="career-card p-6 sm:p-7 space-y-4">
              <h2 className="text-[20px] font-extrabold text-ink-deep">Minh chứng đính kèm</h2>

              {entry.url && /^https:\/\//i.test(entry.url) && (
                <a
                  href={entry.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-[12px] border border-mint-line bg-[#F3FCF8] px-4 py-2.5 text-[14.5px] font-bold text-ink-forest hover:bg-mint-active"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span className="truncate max-w-[440px]">{entry.url}</span>
                </a>
              )}

              {(entry.files || []).length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {entry.files.map((f) => (
                    <div
                      key={f.id}
                      className="overflow-hidden rounded-[16px] border border-paper-border bg-white shadow-2xs"
                    >
                      {f.type.startsWith('image/') && (
                        <img
                          src={f.data}
                          alt={f.name}
                          className="h-[190px] w-full object-cover bg-paper"
                        />
                      )}
                      <div className="p-3.5 space-y-1.5">
                        <div className="font-bold text-[14px] text-ink truncate">{f.name}</div>
                        <div className="text-[11.5px] font-mono text-ink-muted">
                          SHA-256: {f.hash.slice(0, 20)}…
                        </div>
                        <a
                          href={f.data}
                          download={f.name}
                          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#C2410C] hover:underline"
                        >
                          <Download className="h-3.5 w-3.5" /> Tải tệp gốc
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                !entry.url && (
                  <p className="text-[14.5px] text-ink-muted">
                    Chưa có tệp hoặc liên kết minh chứng. Hãy bấm “Chỉnh sửa” để đính kèm ảnh, PDF hoặc link sản phẩm để nâng lên mức <strong>Có minh chứng</strong>.
                  </p>
                )
              )}
            </section>

            {/* Edit History (Spec Section 6.2) */}
            {(entry.history || []).length > 0 && (
              <details className="career-card p-5">
                <summary className="flex cursor-pointer items-center gap-2 text-[16px] font-extrabold text-ink">
                  <History className="h-5 w-5 text-brand-orange" />
                  Lịch sử chỉnh sửa ({entry.history.length} phiên bản trước)
                </summary>
                <div className="mt-4 space-y-2.5 text-[13.5px] text-ink-body">
                  {entry.history.map((h, i) => (
                    <div
                      key={`${h.at}-${i}`}
                      className="rounded-[12px] border border-paper-border bg-paper-input p-3"
                    >
                      <div className="font-bold text-ink">
                        {new Date(h.at).toLocaleString('vi-VN')} · {h.title}
                      </div>
                      <div className="text-ink-muted">
                        {[h.org, h.role, h.start, h.end].filter(Boolean).join(' · ')}
                      </div>
                      {h.result && <p className="mt-1">{h.result}</p>}
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>

          {/* Right: Third-Party Verification Panel */}
          <aside className="career-card p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-6 w-6 text-ink-forest" />
              <h2 className="text-[20px] font-extrabold text-ink-deep">Xác nhận bên thứ ba</h2>
            </div>

            {entry.verifierSummary && (
              <div className="rounded-[14px] border border-mint-line bg-mint-active/60 p-3.5 text-[13.5px] text-ink-forest">
                <strong>Thông tin xác nhận:</strong> {entry.verifierSummary}
              </div>
            )}

            {authMode !== 'cloud' ? (
              <div className="rounded-[14px] border border-paper-border bg-paper p-4 text-[14px] leading-relaxed text-ink-body space-y-3">
                <p>
                  Bạn đang ở chế độ <strong>Trên thiết bị</strong>. Để tạo liên kết mời giảng viên /
                  quản lý xác nhận trực tuyến và gắn nhãn <strong>Đã xác nhận</strong> trên hệ thống
                  Supabase, hãy đăng nhập ở tab <strong>Trực tuyến (Supabase)</strong>.
                </p>
                <Link to="/dang-nhap" className="btn-outline-orange h-[40px] w-full text-[14px]">
                  Chuyển sang tài khoản Trực tuyến
                </Link>
              </div>
            ) : (
              <>
                {createdToken && (
                  <div className="rounded-[14px] border border-mint-line bg-[#EEFBF7] p-4 space-y-2.5">
                    <p className="text-[13.5px] font-bold text-ink-forest">
                      Đã tạo liên kết mời xác nhận! Hãy gửi riêng liên kết này cho người xác nhận:
                    </p>
                    <button
                      type="button"
                      onClick={() => copyLink(`/xac-nhan/${createdToken}`)}
                      className="btn-primary h-[40px] w-full text-[14px]"
                    >
                      <Copy className="h-4 w-4" />
                      Sao chép liên kết mời xác nhận
                    </button>
                  </div>
                )}

                {!entry.lockedByPartner && (
                  <form onSubmit={handleSendInvite} className="space-y-3">
                    <p className="text-[13.5px] text-ink-body">
                      Mời giảng viên, quản lý nơi thực tập hoặc chủ nhiệm CLB xác nhận mục này (hiệu
                      lực 14 ngày, ưu tiên email tên miền tổ chức).
                    </p>
                    <div>
                      <label className="mb-1 block text-[13.5px] font-bold text-ink">
                        Email người xác nhận *
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                        <input
                          type="email"
                          required
                          value={vEmail}
                          onChange={(e) => setVEmail(e.target.value)}
                          placeholder="giangvien@naue.edu.vn"
                          className="career-input h-[42px] pl-9 text-[14px]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-[13.5px] font-bold text-ink">Họ tên *</label>
                      <input
                        type="text"
                        required
                        value={vName}
                        onChange={(e) => setVName(e.target.value)}
                        placeholder="TS. Nguyễn Văn A"
                        className="career-input h-[42px] text-[14px]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="mb-1 block text-[13.5px] font-bold text-ink">Chức vụ *</label>
                        <input
                          type="text"
                          required
                          value={vTitle}
                          onChange={(e) => setVTitle(e.target.value)}
                          placeholder="Giảng viên"
                          className="career-input h-[42px] text-[14px]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[13.5px] font-bold text-ink">Đơn vị *</label>
                        <input
                          type="text"
                          required
                          value={vOrg}
                          onChange={(e) => setVOrg(e.target.value)}
                          placeholder="Khoa CNTT"
                          className="career-input h-[42px] text-[14px]"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={sendingInvite}
                      className="btn-primary h-[44px] w-full text-[15px]"
                    >
                      <Send className="h-4 w-4" />
                      <span>{sendingInvite ? 'Đang tạo lời mời…' : 'Tạo lời mời xác nhận'}</span>
                    </button>
                  </form>
                )}

                {/* Existing Invites List */}
                <div className="border-t border-paper-border pt-4 space-y-2.5">
                  <h3 className="text-[14.5px] font-extrabold text-ink">
                    Lịch sử lời mời ({invites.length})
                  </h3>
                  {loadingInvites && <p className="text-[13px] text-ink-muted">Đang tải…</p>}
                  {!loadingInvites && invites.length === 0 && (
                    <p className="text-[13px] text-ink-muted">Chưa có lời mời nào cho mục này.</p>
                  )}
                  {invites.map((inv) => {
                    const expired = !inv.decision && Date.parse(inv.expires_at) < Date.now();
                    const closed = Boolean(inv.revoked_at) || expired;
                    const statusText = inv.revoked_at
                      ? 'Đã thu hồi'
                      : inv.decision || (expired ? 'Hết hạn' : 'Đang chờ xác nhận');
                    return (
                      <div
                        key={inv.token}
                        className="rounded-[12px] border border-paper-border bg-paper-input p-3 text-[13px] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-ink">{statusText}</span>
                          <span className="text-[11.5px] text-ink-muted">
                            Hạn {new Date(inv.expires_at).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                        <div className="text-ink-body">{inv.verifier}</div>
                        <div className="text-ink-muted">{inv.recipient}</div>
                        {inv.note && (
                          <p className="rounded bg-white p-2 italic text-ink">“{inv.note}”</p>
                        )}
                        {!closed && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => copyLink(`/xac-nhan/${inv.token}`)}
                              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[12px] font-bold text-ink border border-paper-border hover:border-brand-orange"
                            >
                              <Copy className="h-3 w-3" /> Sao chép link
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCancelInvite(inv.token)}
                              className="inline-flex items-center gap-1 rounded-lg bg-feedback-badBg px-2.5 py-1 text-[12px] font-bold text-feedback-badText"
                            >
                              <XCircle className="h-3 w-3" /> Thu hồi
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </aside>
        </div>
      </PortfolioShell>

      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Xóa trải nghiệm này?"
        description={`Bạn có chắc muốn xóa "${entry.title}" khỏi dòng thời gian?`}
        confirmLabel="Xóa mục"
      />
    </>
  );
};
