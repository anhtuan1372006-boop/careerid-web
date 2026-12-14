import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Banknote,
  ClipboardCheck,
  GraduationCap,
  Inbox,
  MessageSquareText,
  RefreshCw,
  Send,
  Star,
  Undo2,
} from 'lucide-react';
import { toast } from 'sonner';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import {
  OrderStatusBadge,
  REVIEW_STATUS_LABEL,
  ServerNotReadyNotice,
} from '@/components/billing/BillingBits';
import { PRODUCTS, formatVnd } from '@/config/plans';
import { VN_BANKS } from '@/lib/vietqr';
import {
  BillingServerUnavailableError,
  buildSimulatedFeedback,
  isReviewOverdue,
  staffBilling,
  type StaffOrderRow,
  type StaffProgramRow,
  type StaffReviewRow,
} from '@/services/billing';
import type { PaymentSettings, ProgramReport, ProgramRequest, ReviewFeedback } from '@/types/billing';

const fmtDate = (iso?: string | null) => (iso ? new Date(iso).toLocaleString('vi-VN') : '—');

function useStaffCall() {
  const [serverMissing, setServerMissing] = useState(false);
  const call = useCallback(async <T,>(op: string, details: Record<string, unknown> = {}): Promise<T | null> => {
    try {
      return await staffBilling<T>(op, details);
    } catch (err) {
      if (err instanceof BillingServerUnavailableError) {
        setServerMissing(true);
        return null;
      }
      toast.error(err instanceof Error ? err.message : 'Thao tác không thành công.');
      return null;
    }
  }, []);
  return { call, serverMissing };
}

const SectionTitle: React.FC<{ icon: React.ReactNode; title: string; action?: React.ReactNode }> = ({
  icon,
  title,
  action,
}) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <h2 className="flex items-center gap-2 text-[21px] font-extrabold text-ink-deep">
      {icon}
      {title}
    </h2>
    {action}
  </div>
);

/* ------------------------------------------------------------------ */
/* Quản trị: đơn hàng, hoàn tiền, cài đặt nhận tiền                      */
/* ------------------------------------------------------------------ */

const ORDER_FILTERS: Array<{ key: string; label: string }> = [
  { key: 'pending', label: 'Chờ đối soát' },
  { key: 'refund_requested', label: 'Yêu cầu hoàn tiền' },
  { key: 'paid', label: 'Đã thanh toán' },
  { key: 'all', label: 'Tất cả' },
];

export const AdminOrdersPanel: React.FC = () => {
  const { call, serverMissing } = useStaffCall();
  const [filter, setFilter] = useState('pending');
  const [rows, setRows] = useState<StaffOrderRow[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    const data = await call<StaffOrderRow[]>('orders', { status: filter });
    setRows(data || []);
    setBusy(false);
  }, [call, filter]);

  useEffect(() => {
    void load();
  }, [load]);

  const act = async (op: 'confirm' | 'refund' | 'reject_refund', row: StaffOrderRow) => {
    const note = (notes[row.id] || '').trim();
    if (op !== 'confirm' && note.length < 4) {
      toast.error('Ghi lý do (tối thiểu 4 ký tự) để lưu vào nhật ký.');
      return;
    }
    const done = await call(op, { id: row.id, reason: note, reference: note });
    if (done !== null) {
      toast.success(
        op === 'confirm' ? `Đã xác nhận đơn ${row.code}.` : op === 'refund' ? `Đã hoàn tiền đơn ${row.code}.` : `Đã từ chối hoàn tiền đơn ${row.code}.`,
      );
      void load();
    }
  };

  if (serverMissing) return <ServerNotReadyNotice />;

  return (
    <section className="career-card space-y-4 p-6">
      <SectionTitle
        icon={<Banknote className="h-5 w-5 text-brand-orange" />}
        title="Đối soát thanh toán"
        action={
          <button type="button" onClick={load} className="btn-outline-ink h-[38px] px-3.5 text-[13.5px]">
            <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} /> Tải lại
          </button>
        }
      />
      <p className="text-[14px] text-ink-body">
        Đối chiếu sao kê ngân hàng: số tiền và nội dung chuyển khoản phải khớp mã đơn. Xác nhận xong, gói Plus được
        kích hoạt hoặc đơn Hỗ trợ CV được chuyển cho chuyên gia ngay lập tức.
      </p>
      <div className="flex flex-wrap gap-2">
        {ORDER_FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`h-[34px] rounded-full border px-3.5 text-[13.5px] font-bold ${
              filter === f.key ? 'border-ink-deep bg-ink-deep text-white' : 'border-paper-border bg-white text-ink-body'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <div className="rounded-xl bg-paper-input p-5 text-[14px] text-ink-muted">Không có đơn nào trong mục này.</div>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <div key={row.id} className="rounded-xl border border-paper-border bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-[15px] font-extrabold text-ink-deep">{row.code}</span>
                  <OrderStatusBadge status={row.status} />
                  <span className="text-[13.5px] text-ink-muted">{PRODUCTS[row.product]?.name || row.product}</span>
                </div>
                <div className="text-[17px] font-extrabold text-ink-deep">{formatVnd(row.amount)}</div>
              </div>
              <div className="mt-1.5 grid gap-x-6 gap-y-1 text-[13px] text-ink-body sm:grid-cols-2">
                <div>
                  Khách: <strong>{row.userName || '—'}</strong> · {row.userEmail}
                </div>
                <div>Tạo lúc: {fmtDate(row.createdAt)}</div>
                {row.coupon && <div>Mã giảm giá: {row.coupon}</div>}
                {row.paidAt && <div>Thanh toán: {fmtDate(row.paidAt)}</div>}
                {row.refundReason && (
                  <div className="sm:col-span-2 text-[#B42318]">Lý do hoàn tiền: {row.refundReason}</div>
                )}
              </div>
              {(row.status === 'pending' || row.status === 'refund_requested' || row.status === 'paid') && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input
                    value={notes[row.id] || ''}
                    onChange={(e) => setNotes((p) => ({ ...p, [row.id]: e.target.value }))}
                    placeholder={row.status === 'pending' ? 'Mã giao dịch ngân hàng (không bắt buộc)' : 'Lý do (lưu nhật ký)'}
                    className="career-input h-[38px] min-w-[220px] flex-1 text-[13.5px]"
                  />
                  {row.status === 'pending' && (
                    <button type="button" onClick={() => act('confirm', row)} className="btn-primary h-[38px] px-3.5 text-[13.5px]">
                      <BadgeCheck className="h-4 w-4" /> Đã nhận tiền
                    </button>
                  )}
                  {(row.status === 'refund_requested' || row.status === 'paid') && (
                    <button type="button" onClick={() => act('refund', row)} className="btn-primary h-[38px] px-3.5 text-[13.5px]">
                      <Undo2 className="h-4 w-4" /> Hoàn tiền
                    </button>
                  )}
                  {row.status === 'refund_requested' && (
                    <button
                      type="button"
                      onClick={() => act('reject_refund', row)}
                      className="btn-outline-ink h-[38px] px-3.5 text-[13.5px]"
                    >
                      Từ chối hoàn
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export const PaymentSettingsPanel: React.FC = () => {
  const { call, serverMissing } = useStaffCall();
  const [form, setForm] = useState<PaymentSettings>({ bankBin: '970422', bankName: 'MB Bank', accountNo: '', accountName: '' });

  useEffect(() => {
    void (async () => {
      const data = await call<PaymentSettings | null>('get_settings');
      if (data && data.accountNo) setForm(data);
    })();
  }, [call]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const bank = VN_BANKS.find((b) => b.bin === form.bankBin);
    const payload = { ...form, bankName: bank?.name || form.bankName, accountName: form.accountName.toUpperCase() };
    const res = await call('settings', payload as unknown as Record<string, unknown>);
    if (res !== null) toast.success('Đã lưu tài khoản nhận tiền. Mã VietQR mới áp dụng ngay cho các đơn tiếp theo.');
  };

  if (serverMissing) return null;

  return (
    <form onSubmit={save} className="career-card space-y-4 p-6">
      <SectionTitle icon={<Banknote className="h-5 w-5 text-brand-orange" />} title="Tài khoản nhận tiền (VietQR)" />
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-[13.5px] font-bold text-ink-body">
          Ngân hàng
          <select
            value={form.bankBin}
            onChange={(e) => setForm({ ...form, bankBin: e.target.value })}
            className="career-input h-[42px] text-[14px]"
          >
            {VN_BANKS.map((b) => (
              <option key={b.bin} value={b.bin}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-[13.5px] font-bold text-ink-body">
          Số tài khoản
          <input
            required
            pattern="[0-9]{6,19}"
            value={form.accountNo}
            onChange={(e) => setForm({ ...form, accountNo: e.target.value.replace(/\s/g, '') })}
            className="career-input h-[42px] font-mono text-[14px]"
          />
        </label>
        <label className="space-y-1 text-[13.5px] font-bold text-ink-body">
          Tên chủ tài khoản
          <input
            required
            value={form.accountName}
            onChange={(e) => setForm({ ...form, accountName: e.target.value })}
            className="career-input h-[42px] text-[14px] uppercase"
          />
        </label>
      </div>
      <button type="submit" className="btn-primary h-[42px] px-5 text-[14.5px]">
        Lưu tài khoản nhận tiền
      </button>
    </form>
  );
};

/* ------------------------------------------------------------------ */
/* Chương trình khoa                                                    */
/* ------------------------------------------------------------------ */

export const AdminProgramsPanel: React.FC = () => {
  const { call, serverMissing } = useStaffCall();
  const [programs, setPrograms] = useState<StaffProgramRow[]>([]);
  const [requests, setRequests] = useState<ProgramRequest[]>([]);
  const nextYear = new Date(new Date().getFullYear() + 1, 11, 31).toISOString().slice(0, 10);
  const [form, setForm] = useState({ code: '', name: '', organization: '', ownerEmail: '', seats: 30, endAt: nextYear });

  const load = useCallback(async () => {
    const [p, r] = await Promise.all([
      call<StaffProgramRow[]>('programs'),
      call<ProgramRequest[]>('program_requests'),
    ]);
    setPrograms(p || []);
    setRequests(r || []);
  }, [call]);

  useEffect(() => {
    void load();
  }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await call('create_program', { ...form, code: form.code.trim().toUpperCase() });
    if (res !== null) {
      toast.success(`Đã tạo chương trình ${form.code.toUpperCase()}. Gửi mã này cho sinh viên trong lớp.`);
      setForm({ ...form, code: '', name: '' });
      void load();
    }
  };

  const markRequest = async (id: string, status: ProgramRequest['status']) => {
    const res = await call('request_status', { id, status });
    if (res !== null) void load();
  };

  if (serverMissing) return null;

  return (
    <section className="career-card space-y-5 p-6">
      <SectionTitle icon={<GraduationCap className="h-5 w-5 text-brand-orange" />} title="Chương trình khoa" />
      <form onSubmit={create} className="grid gap-3 rounded-xl bg-paper-input p-4 sm:grid-cols-3">
        <input required placeholder="Mã tham gia (VD: NAU-CNTT-K64)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="career-input h-[40px] font-mono text-[13.5px] uppercase" />
        <input required placeholder="Tên lớp / chương trình" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="career-input h-[40px] text-[13.5px]" />
        <input required placeholder="Đơn vị (khoa, trường)" value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} className="career-input h-[40px] text-[13.5px]" />
        <input required type="email" placeholder="Email người phụ trách (xem báo cáo)" value={form.ownerEmail} onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })} className="career-input h-[40px] text-[13.5px]" />
        <input required type="number" min={1} max={500} value={form.seats} onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })} className="career-input h-[40px] text-[13.5px]" />
        <input required type="date" value={form.endAt} onChange={(e) => setForm({ ...form, endAt: e.target.value })} className="career-input h-[40px] text-[13.5px]" />
        <button type="submit" className="btn-primary h-[40px] px-4 text-[14px] sm:col-span-3 sm:justify-self-start">
          Tạo chương trình
        </button>
      </form>
      {programs.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[13.5px]">
            <thead className="text-ink-muted">
              <tr>
                <th className="py-2 pr-3">Mã</th>
                <th className="py-2 pr-3">Chương trình</th>
                <th className="py-2 pr-3">Phụ trách</th>
                <th className="py-2 pr-3">Thành viên</th>
                <th className="py-2">Hết hạn</th>
              </tr>
            </thead>
            <tbody>
              {programs.map((p) => (
                <tr key={p.code} className="border-t border-paper-border">
                  <td className="py-2 pr-3 font-mono font-bold">{p.code}</td>
                  <td className="py-2 pr-3">
                    {p.name}
                    <div className="text-[12px] text-ink-muted">{p.organization}</div>
                  </td>
                  <td className="py-2 pr-3">{p.ownerEmail}</td>
                  <td className="py-2 pr-3">
                    {p.members}/{p.seats}
                  </td>
                  <td className="py-2">{new Date(p.endAt).toLocaleDateString('vi-VN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="space-y-2">
        <h3 className="flex items-center gap-2 text-[16px] font-extrabold text-ink-deep">
          <Inbox className="h-4 w-4" /> Yêu cầu đăng ký mới ({requests.filter((r) => r.status === 'new').length})
        </h3>
        {requests.length === 0 && <div className="text-[13.5px] text-ink-muted">Chưa có yêu cầu nào.</div>}
        {requests.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-paper-border p-3 text-[13.5px]">
            <div>
              <strong>{r.faculty}</strong> · {r.className} · {r.students} sinh viên
              <div className="text-ink-muted">
                {r.contactName} · {r.contactEmail}
                {r.contactPhone ? ` · ${r.contactPhone}` : ''} · {fmtDate(r.createdAt)}
              </div>
              {r.note && <div className="text-ink-body">{r.note}</div>}
            </div>
            <select
              value={r.status}
              onChange={(e) => markRequest(r.id, e.target.value as ProgramRequest['status'])}
              className="career-input h-[36px] w-auto text-[13px]"
            >
              <option value="new">Mới</option>
              <option value="contacted">Đã liên hệ</option>
              <option value="contracted">Đã ký hợp đồng</option>
            </select>
          </div>
        ))}
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Hỗ trợ CV: chuyên gia nhận xét, quản trị duyệt chất lượng             */
/* ------------------------------------------------------------------ */

const ReviewForm: React.FC<{
  review: StaffReviewRow;
  onSubmit: (feedback: ReviewFeedback) => Promise<void>;
  defaultExpertName: string;
}> = ({ review, onSubmit, defaultExpertName }) => {
  const draft = useMemo(() => {
    const base = review.feedback || buildSimulatedFeedback(review.cvSnapshot, review.targetRole);
    return {
      ...base,
      simulated: false,
      expertName: review.feedback?.expertName || defaultExpertName,
      expertTitle: review.feedback?.expertTitle || 'Chuyên gia tuyển dụng CareerID',
    };
  }, [review, defaultExpertName]);
  const [fb, setFb] = useState<ReviewFeedback>(draft);
  const [sending, setSending] = useState(false);

  const setSection = (idx: number, patch: Partial<ReviewFeedback['sections'][number]>) =>
    setFb((f) => ({ ...f, sections: f.sections.map((s, i) => (i === idx ? { ...s, ...patch } : s)) }));

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (fb.overall.trim().length < 20) {
          toast.error('Nhận xét tổng quan cần ít nhất 20 ký tự.');
          return;
        }
        setSending(true);
        await onSubmit({ ...fb, actions: fb.actions.filter((a) => a.trim()), deliveredAt: new Date().toISOString() });
        setSending(false);
      }}
      className="space-y-3"
    >
      <p className="rounded-lg bg-[#FFF4EC] p-2.5 text-[12.5px] text-[#9A3412]">
        Bản nháp được điền sẵn theo thang chấm 100 điểm. Hãy đọc CV và viết lại bằng nhận xét của bạn trước khi gửi.
      </p>
      <label className="block space-y-1 text-[13px] font-bold text-ink-body">
        Nhận xét tổng quan
        <textarea
          rows={3}
          value={fb.overall}
          onChange={(e) => setFb({ ...fb, overall: e.target.value })}
          className="career-input min-h-[80px] py-2 text-[13.5px]"
        />
      </label>
      {fb.sections.map((s, idx) => (
        <div key={s.key} className="rounded-lg border border-paper-border p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13.5px] font-extrabold text-ink-deep">{s.title}</span>
            <span className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setSection(idx, { score: n })} aria-label={`${n} sao`}>
                  <Star className={`h-4 w-4 ${n <= s.score ? 'fill-brand-orange text-brand-orange' : 'text-paper-border'}`} />
                </button>
              ))}
            </span>
          </div>
          <textarea
            rows={2}
            value={s.comment}
            onChange={(e) => setSection(idx, { comment: e.target.value })}
            className="career-input mt-1.5 min-h-[56px] py-1.5 text-[13px]"
          />
        </div>
      ))}
      <label className="block space-y-1 text-[13px] font-bold text-ink-body">
        Việc cần làm ngay (mỗi dòng một việc)
        <textarea
          rows={3}
          value={fb.actions.join('\n')}
          onChange={(e) => setFb({ ...fb, actions: e.target.value.split('\n') })}
          className="career-input min-h-[72px] py-2 text-[13px]"
        />
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        <input value={fb.expertName} onChange={(e) => setFb({ ...fb, expertName: e.target.value })} placeholder="Tên chuyên gia" className="career-input h-[38px] text-[13px]" />
        <input value={fb.expertTitle || ''} onChange={(e) => setFb({ ...fb, expertTitle: e.target.value })} placeholder="Chức danh" className="career-input h-[38px] text-[13px]" />
      </div>
      <button type="submit" disabled={sending} className="btn-primary h-[40px] px-4 text-[14px]">
        <Send className="h-4 w-4" /> Gửi sang duyệt chất lượng
      </button>
    </form>
  );
};

export const ReviewQueuePanel: React.FC<{ role: string; staffName: string }> = ({ role, staffName }) => {
  const { call, serverMissing } = useStaffCall();
  const [rows, setRows] = useState<StaffReviewRow[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const canWrite = role === 'expert' || role === 'admin';
  const canApprove = role === 'admin' || role === 'moderator';

  const load = useCallback(async () => {
    const data = await call<StaffReviewRow[]>('reviews');
    setRows(data || []);
  }, [call]);

  useEffect(() => {
    void load();
  }, [load]);

  const run = async (op: string, details: Record<string, unknown>, ok: string) => {
    const res = await call(op, details);
    if (res !== null) {
      toast.success(ok);
      void load();
    }
  };

  if (serverMissing) return <ServerNotReadyNotice />;

  const groups: Array<{ title: string; items: StaffReviewRow[] }> = [
    { title: 'Chờ nhận', items: rows.filter((r) => r.status === 'paid') },
    { title: 'Đang nhận xét', items: rows.filter((r) => r.status === 'assigned' || r.status === 'in_review') },
    { title: 'Chờ duyệt chất lượng', items: rows.filter((r) => r.status === 'qa') },
    {
      title: 'Câu hỏi bổ sung chờ trả lời',
      items: rows.filter((r) => r.status === 'delivered' && r.followUp && !r.followUp.answer),
    },
  ];

  return (
    <section className="career-card space-y-5 p-6">
      <SectionTitle
        icon={<ClipboardCheck className="h-5 w-5 text-brand-orange" />}
        title="Hỗ trợ CV 1-1 · Hàng đợi chuyên gia"
        action={
          <button type="button" onClick={load} className="btn-outline-ink h-[38px] px-3.5 text-[13.5px]">
            <RefreshCw className="h-4 w-4" /> Tải lại
          </button>
        }
      />
      <p className="text-[14px] text-ink-body">
        Cam kết trả kết quả trong 3 ngày làm việc kể từ lúc thanh toán. Đơn quá hạn sẽ được hoàn 100% tự động, vì vậy
        hãy nhận đơn sớm nhất có thể.
      </p>
      {groups.map((g) => (
        <div key={g.title} className="space-y-2.5">
          <h3 className="text-[16px] font-extrabold text-ink-deep">
            {g.title} ({g.items.length})
          </h3>
          {g.items.length === 0 && <div className="text-[13.5px] text-ink-muted">Trống.</div>}
          {g.items.map((r) => {
            const overdue = isReviewOverdue(r);
            const open = openId === r.id;
            return (
              <div key={r.id} className="rounded-xl border border-paper-border bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[14px] font-extrabold">{r.code}</span>
                      <span className="rounded-full bg-paper-input px-2.5 py-0.5 text-[12px] font-bold text-ink-body">
                        {REVIEW_STATUS_LABEL[r.status]}
                      </span>
                      {overdue && (
                        <span className="rounded-full bg-[#FEE4E2] px-2.5 py-0.5 text-[12px] font-bold text-[#B42318]">Quá hạn</span>
                      )}
                    </div>
                    <div className="mt-1 text-[13.5px] text-ink-body">
                      {r.userName || 'Học viên'} · {r.cvTitle} · Vị trí: <strong>{r.targetRole || '—'}</strong>
                    </div>
                    <div className="text-[12.5px] text-ink-muted">
                      Hạn trả: {fmtDate(r.dueAt)}
                      {r.expertName ? ` · Chuyên gia: ${r.expertName}` : ''}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {r.status === 'paid' && canWrite && (
                      <button type="button" onClick={() => run('claim_review', { id: r.id, name: staffName }, `Đã nhận đơn ${r.code}.`)} className="btn-primary h-[36px] px-3.5 text-[13.5px]">
                        Nhận đơn
                      </button>
                    )}
                    <button type="button" onClick={() => setOpenId(open ? null : r.id)} className="btn-outline-ink h-[36px] px-3.5 text-[13.5px]">
                      {open ? 'Thu gọn' : 'Xem CV & chi tiết'}
                    </button>
                  </div>
                </div>
                {open && (
                  <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,420px)_1fr]">
                    <div className="overflow-hidden rounded-xl border border-paper-border bg-white shadow-cv">
                      <ScaledCvFrame
                        templateId={r.cvSnapshot.templateId}
                        colorTheme={r.cvSnapshot.colorTheme}
                        language={r.cvSnapshot.language}
                        data={r.cvSnapshot.data}
                        variant="standard"
                      />
                    </div>
                    <div className="space-y-3">
                      {(r.jobDescription || r.note) && (
                        <div className="space-y-1.5 rounded-lg bg-paper-input p-3 text-[13px] text-ink-body">
                          {r.jobDescription && (
                            <div>
                              <strong>Tin tuyển dụng:</strong> <span className="whitespace-pre-line">{r.jobDescription}</span>
                            </div>
                          )}
                          {r.note && (
                            <div>
                              <strong>Học viên nhắn:</strong> {r.note}
                            </div>
                          )}
                        </div>
                      )}
                      {(r.status === 'assigned' || r.status === 'in_review') && canWrite && (
                        <ReviewForm
                          review={r}
                          defaultExpertName={staffName}
                          onSubmit={(feedback) =>
                            run('submit_review', { id: r.id, feedback }, 'Đã gửi nhận xét sang bước duyệt chất lượng.')
                          }
                        />
                      )}
                      {r.status === 'qa' && r.feedback && (
                        <div className="space-y-2 text-[13.5px]">
                          <p className="font-bold text-ink-deep">{r.feedback.overall}</p>
                          {r.feedback.sections.map((s) => (
                            <div key={s.key}>
                              <strong>
                                {s.title} · {s.score}/5:
                              </strong>{' '}
                              {s.comment}
                            </div>
                          ))}
                          {canApprove && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              <button type="button" onClick={() => run('approve_review', { id: r.id }, 'Đã gửi kết quả cho học viên.')} className="btn-primary h-[38px] px-3.5 text-[13.5px]">
                                <BadgeCheck className="h-4 w-4" /> Duyệt & gửi học viên
                              </button>
                              <button type="button" onClick={() => run('return_review', { id: r.id, reason: 'Cần chỉnh lại nhận xét' }, 'Đã trả lại cho chuyên gia.')} className="btn-outline-ink h-[38px] px-3.5 text-[13.5px]">
                                Trả lại chuyên gia
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                      {r.status === 'delivered' && r.followUp && !r.followUp.answer && canWrite && (
                        <div className="space-y-2">
                          <div className="flex items-start gap-2 rounded-lg bg-paper-input p-3 text-[13.5px]">
                            <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                            {r.followUp.question}
                          </div>
                          <textarea
                            rows={3}
                            value={answers[r.id] || ''}
                            onChange={(e) => setAnswers((p) => ({ ...p, [r.id]: e.target.value }))}
                            placeholder="Trả lời câu hỏi bổ sung…"
                            className="career-input min-h-[72px] py-2 text-[13.5px]"
                          />
                          <button
                            type="button"
                            onClick={() => run('answer_followup', { id: r.id, answer: answers[r.id] || '' }, 'Đã gửi câu trả lời.')}
                            className="btn-primary h-[38px] px-3.5 text-[13.5px]"
                          >
                            <Send className="h-4 w-4" /> Gửi trả lời
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Đối tác: báo cáo lớp                                                 */
/* ------------------------------------------------------------------ */

export const PartnerProgramsPanel: React.FC<{ renderReport: (report: ProgramReport) => React.ReactNode }> = ({
  renderReport,
}) => {
  const { call, serverMissing } = useStaffCall();
  const [programs, setPrograms] = useState<StaffProgramRow[]>([]);
  const [report, setReport] = useState<ProgramReport | null>(null);

  useEffect(() => {
    void (async () => setPrograms((await call<StaffProgramRow[]>('programs')) || []))();
  }, [call]);

  const open = async (code: string) => {
    const data = await call<ProgramReport>('program_report', { code });
    if (data) setReport(data);
  };

  if (serverMissing || programs.length === 0) return null;

  return (
    <section className="career-card space-y-4 p-6 lg:col-span-2">
      <SectionTitle icon={<GraduationCap className="h-5 w-5 text-brand-orange" />} title="Lớp tham gia Chương trình khoa" />
      <div className="flex flex-wrap gap-2">
        {programs.map((p) => (
          <button key={p.code} type="button" onClick={() => open(p.code)} className="btn-outline-ink h-[38px] px-3.5 text-[13.5px]">
            {p.code} · {p.members}/{p.seats} sinh viên
          </button>
        ))}
      </div>
      {report && renderReport(report)}
    </section>
  );
};
