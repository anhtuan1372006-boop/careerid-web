import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  BarChart3,
  CheckCircle2,
  EyeOff,
  GraduationCap,
  Loader2,
  Presentation,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { PRODUCTS, PROGRAM_ANONYMITY_THRESHOLD, formatVnd } from '@/config/plans';
import { DEMO_PROGRAMS, buildDemoProgramReport, submitProgramRequest } from '@/services/billing';
import { useAuthStore } from '@/store/useAuthStore';
import { useBillingStore } from '@/store/useBillingStore';
import type { ProgramReport } from '@/types/billing';

const BarList: React.FC<{ items: Array<{ name: string; count: number }>; color: string }> = ({ items, color }) => {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <ul className="space-y-2">
      {items.map((i) => (
        <li key={i.name}>
          <div className="flex justify-between text-[13px]">
            <span className="font-semibold text-ink">{i.name}</span>
            <span className="font-bold text-ink-muted">{i.count}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-paper-deep">
            <div className="h-full rounded-full" style={{ width: `${(i.count / max) * 100}%`, background: color }} />
          </div>
        </li>
      ))}
    </ul>
  );
};

export const ProgramReportView: React.FC<{ report: ProgramReport }> = ({ report }) => {
  if (!report.visible) {
    return (
      <div className="flex gap-3 rounded-[16px] border border-paper-border bg-white p-5 text-[14.5px] text-ink-body">
        <EyeOff className="mt-0.5 h-5 w-5 shrink-0 text-ink-forest" />
        Lớp có {report.members} sinh viên tham gia, dưới ngưỡng ẩn danh {report.threshold}. Báo cáo sẽ hiện khi đủ số lượng để không nhận diện được cá nhân.
      </div>
    );
  }
  const total = report.readiness.low + report.readiness.medium + report.readiness.high || 1;
  const kpis: Array<[string, string]> = [
    [`${report.members}/${report.seats}`, 'Sinh viên tham gia'],
    [`${report.completedProfilePct}%`, 'Hoàn thiện hồ sơ nền'],
    [String(report.avgEntries).replace('.', ','), 'Trải nghiệm trung bình'],
    [`${report.evidencePct}%`, 'Mục có minh chứng'],
    [`${report.verifiedPct}%`, 'Mục đã xác nhận'],
    [`${report.cvReadyPct}%`, 'Có CV sẵn sàng'],
  ];
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {kpis.map(([v, l]) => (
          <div key={l} className="rounded-[16px] border border-paper-border bg-white px-4 py-3">
            <div className="text-[24px] font-extrabold text-ink-deep">{v}</div>
            <div className="text-[12px] font-bold text-ink-muted">{l}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-[16px] border border-paper-border bg-white p-4">
          <b className="text-[14.5px] text-ink-deep">Mức sẵn sàng ứng tuyển</b>
          <div className="mt-3 flex h-4 overflow-hidden rounded-full">
            <div style={{ width: `${(report.readiness.low / total) * 100}%` }} className="bg-[#F2B8A2]" />
            <div style={{ width: `${(report.readiness.medium / total) * 100}%` }} className="bg-[#F6D58B]" />
            <div style={{ width: `${(report.readiness.high / total) * 100}%` }} className="bg-[#5FD3B8]" />
          </div>
          <ul className="mt-3 space-y-1 text-[13px] text-ink-body">
            <li>Cần hỗ trợ: <b>{report.readiness.low}</b> sinh viên</li>
            <li>Đang hoàn thiện: <b>{report.readiness.medium}</b> sinh viên</li>
            <li>Sẵn sàng: <b>{report.readiness.high}</b> sinh viên</li>
          </ul>
        </div>
        <div className="rounded-[16px] border border-paper-border bg-white p-4">
          <b className="text-[14.5px] text-ink-deep">Kỹ năng phổ biến</b>
          <div className="mt-3">
            <BarList items={report.topSkills} color="linear-gradient(90deg,#5FD3B8,#062E24)" />
          </div>
        </div>
        <div className="rounded-[16px] border border-paper-border bg-white p-4">
          <b className="text-[14.5px] text-ink-deep">Loại trải nghiệm</b>
          <div className="mt-3">
            <BarList items={report.entryTypes} color="linear-gradient(90deg,#F6B48C,#EB530D)" />
          </div>
        </div>
      </div>
      <p className="flex gap-2 text-[12.5px] text-ink-muted">
        <ShieldCheck className="h-4 w-4 shrink-0 text-ink-forest" />
        Chỉ số liệu tổng hợp, ẩn danh, ngưỡng tối thiểu {report.threshold} sinh viên. Khoa không xem được hồ sơ cá nhân nếu sinh viên không chủ động chia sẻ.
      </p>
    </div>
  );
};

export const ProgramPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const authMode = useAuthStore((s) => s.authMode);
  const backend = useBillingStore((s) => s.backend);
  const joinProgram = useBillingStore((s) => s.joinProgram);
  const seat = useBillingStore((s) => s.data.programSeat);

  const [form, setForm] = useState({ faculty: '', className: '', students: 30, contactName: '', contactEmail: '', contactPhone: '', note: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [reportCode, setReportCode] = useState('');
  const [report, setReport] = useState<ProgramReport>(() => buildDemoProgramReport(DEMO_PROGRAMS[0]));
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: k === 'students' ? Number(e.target.value) : e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.faculty.trim() || !form.contactName.trim() || !/^\S+@\S+\.\S+$/.test(form.contactEmail)) {
      toast.error('Điền tên khoa/trường, người liên hệ và email hợp lệ.');
      return;
    }
    setSending(true);
    try {
      const where = await submitProgramRequest({ ...form, students: Math.max(1, form.students || 30) });
      setSent(true);
      toast.success(where === 'cloud' ? 'Đã gửi đăng ký. CareerID liên hệ trong 2 ngày làm việc.' : 'Đã lưu đăng ký trên thiết bị (chế độ thử).');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không gửi được đăng ký.');
    } finally {
      setSending(false);
    }
  };

  const loadReport = async () => {
    if (!backend) {
      toast('Đăng nhập tài khoản khoa để xem báo cáo lớp. Bên dưới là báo cáo mẫu.');
      return;
    }
    setBusy(true);
    try {
      setReport(await backend.programReport(reportCode || DEMO_PROGRAMS[0].code));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không tải được báo cáo.');
    } finally {
      setBusy(false);
    }
  };

  const join = async () => {
    setBusy(true);
    try {
      const s = await joinProgram(joinCode);
      toast.success(`Đã tham gia ${s.name}. Plus đã được bật.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không tham gia được.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageMeta title="Chương trình hồ sơ số cho khoa, trường – CareerID" description="Gói Chương trình khoa: Plus cho cả lớp 30 sinh viên, buổi hướng dẫn, báo cáo tổng hợp ẩn danh." />
      <div className="relative min-h-[calc(100vh-60px)] pb-16">
        <HeroBand variant="thin" />
        <div className="relative z-10 mx-auto max-w-[1200px] space-y-10 px-4 pt-8 sm:px-6">
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-mint-active px-4 py-1 text-[13px] font-bold text-ink-forest">
                <GraduationCap className="h-4 w-4" /> Dành cho khoa, trường, trung tâm hỗ trợ sinh viên
              </span>
              <h1 className="mt-3 text-[34px] font-extrabold leading-tight text-ink-deep sm:text-[44px]">Chương trình hồ sơ số cho cả lớp</h1>
              <p className="mt-2 text-[16px] leading-relaxed text-ink-body">
                Mỗi sinh viên có hồ sơ số ghi lại từng học kỳ, minh chứng được kiểm chứng và CV sẵn sàng khi đi thực tập. Khoa theo dõi tiến độ cả lớp qua báo cáo tổng hợp ẩn danh.
              </p>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  [Users, 'Plus cho 30 sinh viên', 'Không giới hạn CV, mẫu, tiếng Anh, DOCX trong suốt chương trình.'],
                  [Presentation, 'Buổi hướng dẫn tại lớp', '90 phút thực hành: thiết lập hồ sơ, ghi trải nghiệm, xin xác nhận.'],
                  [CheckCircle2, 'Chứng nhận đối tác', 'Khoa phát chứng nhận điện tử cho hoạt động, cuộc thi của lớp.'],
                  [BarChart3, 'Báo cáo ẩn danh', 'Tỷ lệ hoàn thiện, kỹ năng phổ biến, mức sẵn sàng ứng tuyển.'],
                ].map(([Icon, t, b]) => {
                  const I = Icon as typeof Users;
                  return (
                    <div key={String(t)} className="career-card flex gap-3 p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-mint-active text-ink-forest">
                        <I className="h-5 w-5" />
                      </span>
                      <div>
                        <b className="text-[15px] text-ink-deep">{String(t)}</b>
                        <p className="text-[13.5px] text-ink-body">{String(b)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-[30px] font-extrabold text-[#C2410C]">{formatVnd(PRODUCTS.program_class.price)}</span>
                <span className="text-[14px] font-semibold text-ink-muted">/ lớp 30 sinh viên · ký hợp đồng và xuất hóa đơn cho đơn vị</span>
              </div>
            </div>

            <form onSubmit={submit} className="career-card space-y-3 p-6">
              <h2 className="text-[20px] font-extrabold text-ink-deep">Đăng ký tư vấn chương trình</h2>
              {sent ? (
                <div className="rounded-[14px] bg-feedback-goodBg p-4 text-[14.5px] text-feedback-goodText">
                  Cảm ơn thầy/cô. CareerID sẽ liên hệ qua email {form.contactEmail} trong 2 ngày làm việc để gửi đề xuất và lịch hướng dẫn.
                </div>
              ) : (
                <>
                  <input value={form.faculty} onChange={set('faculty')} className="career-input h-[44px] text-[14.5px]" placeholder="Khoa / trường (VD: Khoa CNTT, ĐH Nghệ An)" />
                  <div className="grid grid-cols-[1fr_110px] gap-2">
                    <input value={form.className} onChange={set('className')} className="career-input h-[44px] text-[14.5px]" placeholder="Lớp / khóa" />
                    <input type="number" min={1} max={500} value={form.students} onChange={set('students')} className="career-input h-[44px] text-[14.5px]" aria-label="Số sinh viên" />
                  </div>
                  <input value={form.contactName} onChange={set('contactName')} className="career-input h-[44px] text-[14.5px]" placeholder="Người liên hệ" />
                  <input type="email" value={form.contactEmail} onChange={set('contactEmail')} className="career-input h-[44px] text-[14.5px]" placeholder="Email công việc" />
                  <input value={form.contactPhone} onChange={set('contactPhone')} className="career-input h-[44px] text-[14.5px]" placeholder="Số điện thoại (không bắt buộc)" />
                  <textarea value={form.note} onChange={set('note')} rows={2} className="career-input text-[14.5px]" placeholder="Nhu cầu, thời gian dự kiến" />
                  <button type="submit" disabled={sending} className="btn-primary h-[46px] w-full text-[15px]">
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Gửi đăng ký
                  </button>
                </>
              )}
            </form>
          </div>

          <section className="career-card p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-[22px] font-extrabold text-ink-deep">Sinh viên: nhập mã lớp</h2>
                <p className="text-[14px] text-ink-body">Lớp đã đăng ký chương trình sẽ nhận mã từ khoa. Nhập mã để bật Plus.</p>
              </div>
              {seat ? (
                <span className="rounded-full bg-feedback-goodBg px-3 py-1 text-[13.5px] font-bold text-feedback-goodText">Đã tham gia: {seat.name}</span>
              ) : user ? (
                <div className="flex gap-2">
                  <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} className="career-input h-[44px] w-[220px] uppercase" placeholder={authMode === 'local' ? 'Thử: NAU-CNTT-K64' : 'Mã lớp'} />
                  <button type="button" onClick={join} disabled={busy || !joinCode} className="btn-primary h-[44px] px-4 text-[14.5px]">Tham gia</button>
                </div>
              ) : (
                <Link to="/dang-nhap" className="btn-primary h-[44px] px-5 text-[14.5px]">Đăng nhập để nhập mã</Link>
              )}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-[24px] font-extrabold text-ink-deep">Báo cáo cho khoa</h2>
                <p className="text-[14px] text-ink-body">
                  {report.simulated ? 'Báo cáo mẫu với dữ liệu minh họa cho lớp thí điểm. ' : ''}
                  {report.organization} · {report.name}
                </p>
              </div>
              {user && (
                <div className="flex gap-2">
                  <input value={reportCode} onChange={(e) => setReportCode(e.target.value.toUpperCase())} className="career-input h-[42px] w-[200px] uppercase text-[14px]" placeholder="Mã lớp của khoa" />
                  <button type="button" onClick={loadReport} disabled={busy} className="btn-outline-ink h-[42px] px-4 text-[14px]">
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Xem báo cáo'}
                  </button>
                </div>
              )}
            </div>
            <ProgramReportView report={report} />
            <p className="text-[12.5px] text-ink-muted">Ngưỡng ẩn danh mặc định: {PROGRAM_ANONYMITY_THRESHOLD} sinh viên.</p>
          </section>
        </div>
      </div>
    </>
  );
};
