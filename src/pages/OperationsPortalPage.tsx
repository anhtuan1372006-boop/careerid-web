import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  KeyRound,
  Lock,
  Shield,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { PortfolioShell } from '@/components/layout/PortfolioShell';
import { PageMeta } from '@/components/ui/PageMeta';
import { supabaseService, type AuditLogRow, type StaffQueueResponse } from '@/services/supabase';
import { useAuthStore } from '@/store/useAuthStore';
import type { CredentialRow } from '@/types/portfolio';
import {
  AdminOrdersPanel,
  AdminProgramsPanel,
  PartnerProgramsPanel,
  PaymentSettingsPanel,
  ReviewQueuePanel,
} from '@/components/billing/OpsBillingPanels';
import { ProgramReportView } from '@/pages/ProgramPage';

export const OperationsPortalPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const authMode = useAuthStore((s) => s.authMode);

  const [loading, setLoading] = useState(true);
  const [staff, setStaff] = useState<{ role: string; organization: string } | null>(null);
  const [needsMfa, setNeedsMfa] = useState(false);
  const [factorId, setFactorId] = useState('');
  const [qrSvg, setQrSvg] = useState('');
  const [mfaCode, setMfaCode] = useState('');

  // Moderator / Admin state
  const [queue, setQueue] = useState<StaffQueueResponse | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogRow[]>([]);
  const [reasons, setReasons] = useState<Record<string, string>>({});

  // Partner state
  const [partnerTitle, setPartnerTitle] = useState('');
  const [partnerRows, setPartnerRows] = useState('');
  const [issuedList, setIssuedList] = useState<CredentialRow[]>([]);

  const loadPortal = async () => {
    if (!user || authMode !== 'cloud') {
      setLoading(false);
      return;
    }
    const sb = supabaseService.getClient();
    if (!sb) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const member = await supabaseService.getStaffMember(user.id);
      setStaff(member);
      if (!member) {
        setLoading(false);
        return;
      }

      const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.currentLevel !== 'aal2') {
        const factors = await sb.auth.mfa.listFactors();
        const existingTotp = factors.data?.totp?.[0];
        if (existingTotp) {
          setFactorId(existingTotp.id);
          setQrSvg('');
        } else {
          const enrolled = await sb.auth.mfa.enroll({ factorType: 'totp' });
          if (enrolled.error) throw enrolled.error;
          setFactorId(enrolled.data.id);
          setQrSvg(enrolled.data.totp.qr_code);
        }
        setNeedsMfa(true);
        setLoading(false);
        return;
      }

      setNeedsMfa(false);
      if (member.role === 'partner') {
        const list = await supabaseService.listPartnerCredentials(user.id);
        setIssuedList(list);
      } else if (member.role === 'admin' || member.role === 'moderator') {
        // Chuyên gia (expert) chỉ dùng hàng đợi Hỗ trợ CV bên dưới.
        const q = (await supabaseService.runStaffAction('queue')) as StaffQueueResponse;
        setQueue(q);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể tải cổng vận hành.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPortal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, authMode]);

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = supabaseService.getClient();
    if (!sb || !factorId) return;
    try {
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId, code: mfaCode.trim() });
      if (error) throw error;
      setMfaCode('');
      toast.success('Đã xác thực 2 lớp (AAL2)!');
      await loadPortal();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Mã xác thực chưa đúng.');
    }
  };

  const handleReviewReport = async (id: string, op: 'resolve' | 'dismiss') => {
    const reason = (reasons[id] || '').trim();
    if (reason.length < 4) {
      toast.error('Bắt buộc ghi lý do xử lý (tối thiểu 4 ký tự) để lưu vào nhật ký hệ thống.');
      return;
    }
    try {
      await supabaseService.runStaffAction(op, { id, reason });
      toast.success(op === 'resolve' ? 'Đã thu hồi liên kết vi phạm và ghi nhật ký!' : 'Đã bác báo cáo và ghi nhật ký!');
      await loadPortal();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Xử lý thất bại.');
    }
  };

  const handleLoadAudit = async () => {
    try {
      const logs = (await supabaseService.runStaffAction('audit')) as AuditLogRow[];
      setAuditLogs(logs || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể tải nhật ký.');
    }
  };

  const handleIssueBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedRows = partnerRows
      .trim()
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => {
        const [email, ...rest] = line.split(',');
        return { email: (email || '').trim(), title: partnerTitle.trim(), award: rest.join(',').trim() };
      });
    if (!partnerTitle.trim() || parsedRows.length === 0) {
      toast.error('Nhập tên chương trình và ít nhất 1 dòng email, thành tích.');
      return;
    }
    try {
      await supabaseService.runStaffAction('issue', { rows: parsedRows });
      setPartnerTitle('');
      setPartnerRows('');
      toast.success(`Đã phát ${parsedRows.length} chứng nhận điện tử thẳng vào hộp thư sinh viên!`);
      await loadPortal();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Phát chứng nhận thất bại.');
    }
  };

  const handleRevokeCert = async (code: string) => {
    try {
      await supabaseService.runStaffAction('revoke', { id: code });
      toast.success('Đã thu hồi chứng nhận và ghi nhật ký.');
      await loadPortal();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể thu hồi.');
    }
  };

  return (
    <>
      <PageMeta title="Cổng Đối tác & Kiểm duyệt – CareerID" />
      <PortfolioShell
        title="Cổng Tổ chức Đối tác & Kiểm duyệt"
        subtitle="Yêu cầu tài khoản Trực tuyến được cấp vai trò trong bảng staff và bật xác thực 2 lớp (AAL2)."
      >
        {authMode !== 'cloud' ? (
          <div className="career-card p-8 max-w-2xl space-y-4">
            <Lock className="h-10 w-10 text-brand-orange" />
            <h2 className="text-[22px] font-extrabold text-ink-deep">Cần đăng nhập Trực tuyến</h2>
            <p className="text-[15px] text-ink-body">
              Cổng Đối tác / Kiểm duyệt / Quản trị chỉ hoạt động với tài khoản Trực tuyến (Supabase)
              có xác thực 2 lớp bắt buộc (Spec Phần 2.1).
            </p>
            <Link to="/dang-nhap" className="btn-primary h-[46px] px-6 text-[15.5px]">
              Đăng nhập Trực tuyến
            </Link>
          </div>
        ) : loading ? (
          <div className="career-card p-10 text-center text-ink-muted">Đang kiểm tra phân quyền…</div>
        ) : !staff ? (
          <div className="career-card p-8 max-w-2xl space-y-3">
            <Shield className="h-10 w-10 text-ink-muted" />
            <h2 className="text-[22px] font-extrabold text-ink-deep">
              Tài khoản chưa được cấp quyền nội bộ / Đối tác
            </h2>
            <p className="text-[15px] text-ink-body">
              Để thử nghiệm quy trình Đối tác phát chứng nhận hàng loạt hoặc Kiểm duyệt báo cáo, quản
              trị cơ sở dữ liệu cần thêm <code>user_id</code> của tài khoản này vào bảng{' '}
              <code>public.staff</code> trên Supabase (vai trò <code>partner</code>,{' '}
              <code>moderator</code>, <code>expert</code> (chuyên gia Hỗ trợ CV) hoặc <code>admin</code>).
            </p>
          </div>
        ) : needsMfa ? (
          <form onSubmit={handleVerifyMfa} className="career-card max-w-md p-7 space-y-4">
            <div className="flex items-center gap-2 text-ink-forest font-extrabold text-[20px]">
              <KeyRound className="h-5 w-5 text-brand-orange" />
              Xác thực hai lớp (2FA / AAL2)
            </div>
            {qrSvg && (
              <div className="space-y-2 text-center">
                <p className="text-[13.5px] text-ink-body">
                  Quét mã QR bằng Google Authenticator / Authy:
                </p>
                <img src={qrSvg} alt="QR 2FA" className="mx-auto h-44 w-44 rounded-lg border p-2 bg-white" />
              </div>
            )}
            <input
              type="text"
              required
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value)}
              placeholder="Nhập mã 6 số từ ứng dụng xác thực"
              className="career-input h-[46px] text-center font-mono text-[18px]"
            />
            <button type="submit" className="btn-primary h-[46px] w-full text-[16px]">
              Xác thực & Mở cổng
            </button>
          </form>
        ) : staff.role === 'partner' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <form onSubmit={handleIssueBatch} className="career-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Award className="h-6 w-6 text-brand-orange" />
                <h2 className="text-[21px] font-extrabold text-ink-deep">
                  {staff.organization} · Phát chứng nhận hàng loạt
                </h2>
              </div>
              <div>
                <label className="mb-1 block text-[14.5px] font-bold text-ink">
                  Tên chương trình / sự kiện / giải thưởng
                </label>
                <input
                  type="text"
                  required
                  value={partnerTitle}
                  onChange={(e) => setPartnerTitle(e.target.value)}
                  placeholder="Ví dụ: Cuộc thi Ý tưởng Khởi nghiệp NAUE 2026"
                  className="career-input h-[46px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[14.5px] font-bold text-ink">
                  Danh sách người nhận (mỗi dòng: email, kết quả/vai trò — tối đa 200 dòng)
                </label>
                <textarea
                  rows={6}
                  required
                  value={partnerRows}
                  onChange={(e) => setPartnerRows(e.target.value)}
                  placeholder={'sinhvien1@gmail.com, Giải Nhất\nsinhvien2@gmail.com, Trưởng ban tổ chức'}
                  className="career-input font-mono text-[13.5px]"
                />
              </div>
              <button type="submit" className="btn-primary h-[46px] w-full text-[16px]">
                Phát chứng nhận vào hộp thư hồ sơ
              </button>
            </form>

            <div className="space-y-3">
              <h2 className="text-[20px] font-extrabold text-ink-deep">
                Chứng nhận đã phát ({issuedList.length})
              </h2>
              {issuedList.map((c) => (
                <div key={c.code} className="career-card p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold text-[15.5px] text-ink">{c.title}</div>
                    <div className="text-[13.5px] text-ink-body">
                      {c.recipient} · <strong>{c.award}</strong>
                    </div>
                    <div className="text-[11.5px] font-mono text-ink-muted">{c.code}</div>
                  </div>
                  {c.status === 'revoked' ? (
                    <span className="rounded-full bg-feedback-badBg px-2.5 py-0.5 text-[12px] font-bold text-feedback-badText">
                      Đã thu hồi
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRevokeCert(c.code)}
                      className="rounded-lg bg-feedback-badBg px-3 py-1.5 text-[12.5px] font-bold text-feedback-badText"
                    >
                      Thu hồi
                    </button>
                  )}
                </div>
              ))}
            </div>
            <PartnerProgramsPanel renderReport={(report) => <ProgramReportView report={report} />} />
          </div>
        ) : staff.role === 'expert' ? (
          <ReviewQueuePanel role="expert" staffName={user?.fullName || staff.organization} />
        ) : (
          <div className="space-y-6">
            {queue && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="career-card p-5">
                  <div className="text-[13.5px] font-bold text-ink-muted">Tổng hồ sơ hoạt động</div>
                  <div className="mt-1 text-[32px] font-extrabold text-ink-deep">{queue.profiles}</div>
                </div>
                <div className="career-card p-5">
                  <div className="text-[13.5px] font-bold text-ink-muted">Liên kết chia sẻ đang mở</div>
                  <div className="mt-1 text-[32px] font-extrabold text-ink-forest">{queue.shares}</div>
                </div>
                <div className="career-card p-5">
                  <div className="text-[13.5px] font-bold text-ink-muted">Báo cáo chờ kiểm duyệt</div>
                  <div className="mt-1 text-[32px] font-extrabold text-brand-orange">
                    {queue.reports.length}
                  </div>
                </div>
              </div>
            )}

            <section className="space-y-4">
              <h2 className="text-[22px] font-extrabold text-ink-deep flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-brand-orange" />
                Hàng đợi kiểm duyệt báo cáo ({queue?.reports.length || 0})
              </h2>
              {queue?.reports.length === 0 && (
                <div className="career-card p-6 text-[14.5px] text-ink-muted">
                  Không có báo cáo nghi vấn nào đang chờ xử lý.
                </div>
              )}
              {queue?.reports.map((r) => (
                <div key={r.id} className="career-card p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[17px] font-extrabold text-ink">{r.reason}</h3>
                    <Link
                      to={`/p/${r.slug}`}
                      target="_blank"
                      className="text-[13.5px] font-bold text-[#C2410C] underline"
                    >
                      Xem hồ sơ bị báo cáo →
                    </Link>
                  </div>
                  {r.detail && <p className="text-[14px] text-ink-body">{r.detail}</p>}
                  <input
                    type="text"
                    value={reasons[r.id] || ''}
                    onChange={(e) => setReasons((prev) => ({ ...prev, [r.id]: e.target.value }))}
                    placeholder="Ghi lý do xử lý bắt buộc (lưu vào audit_logs)..."
                    className="career-input h-[42px] text-[14px]"
                  />
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleReviewReport(r.id, 'resolve')}
                      className="btn-primary h-[40px] px-4 text-[14px]"
                    >
                      <XCircle className="h-4 w-4" /> Thu hồi liên kết chia sẻ
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReviewReport(r.id, 'dismiss')}
                      className="btn-outline-ink h-[40px] px-4 text-[14px]"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Bác báo cáo
                    </button>
                  </div>
                </div>
              ))}
            </section>

            <ReviewQueuePanel role={staff.role} staffName={user?.fullName || staff.organization} />

            {staff.role === 'admin' && (
              <>
                <AdminOrdersPanel />
                <PaymentSettingsPanel />
                <AdminProgramsPanel />
              </>
            )}

            {staff.role === 'admin' && (
              <section className="career-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[20px] font-extrabold text-ink-deep">
                    Nhật ký hệ thống nối chuỗi băm SHA-256 (Audit Logs)
                  </h2>
                  <button
                    type="button"
                    onClick={handleLoadAudit}
                    className="btn-outline-ink h-[40px] px-4 text-[14px]"
                  >
                    Tải 50 sự kiện gần nhất
                  </button>
                </div>
                {auditLogs.length > 0 && (
                  <div className="space-y-2 max-h-[340px] overflow-y-auto text-[12.5px] font-mono">
                    {auditLogs.map((l) => (
                      <div key={l.id} className="rounded-lg bg-paper-input p-2.5 border border-paper-border">
                        <div>
                          #{l.id} · {new Date(l.at_time).toLocaleString('vi-VN')} ·{' '}
                          <strong>{l.action}</strong> · {l.target}
                        </div>
                        <div className="text-[11px] text-ink-muted truncate">
                          hash: {l.event_hash}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </PortfolioShell>
    </>
  );
};
