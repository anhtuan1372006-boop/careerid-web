import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowRight,
  CalendarClock,
  Crown,
  GraduationCap,
  Loader2,
  MessageSquareText,
  ReceiptText,
  Undo2,
} from 'lucide-react';
import { PortfolioShell } from '@/components/layout/PortfolioShell';
import { PageMeta } from '@/components/ui/PageMeta';
import { OrderStatusBadge, PlanPill, ServerNotReadyNotice, UsageMeter } from '@/components/billing/BillingBits';
import { PRODUCTS, formatVnd } from '@/config/plans';
import { useEntitlements } from '@/hooks/useEntitlements';
import { canRequestRefund, isSubscriptionActive } from '@/services/billing';
import { useAuthStore } from '@/store/useAuthStore';
import { useBillingStore } from '@/store/useBillingStore';
import { useCvStore } from '@/store/useCvStore';

const SOURCE_LABEL: Record<string, string> = {
  paid: 'Đã thanh toán',
  program: 'Chương trình khoa',
  coupon: 'Mã ưu đãi',
  demo: 'Chế độ thử',
  gift: 'Quà tặng',
};

function mb(n: number) {
  return `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0).replace('.', ',')} MB`;
}

export const MyPlanPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const authMode = useAuthStore((s) => s.authMode);
  const billing = useBillingStore((s) => s.data);
  const serverReady = useBillingStore((s) => s.serverReady);
  const joinProgram = useBillingStore((s) => s.joinProgram);
  const requestRefund = useBillingStore((s) => s.requestRefund);
  const setDemoPlan = useBillingStore((s) => s.setDemoPlan);
  const refreshCvs = useCvStore((s) => s.refresh);
  const ent = useEntitlements();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [refundFor, setRefundFor] = useState<string | null>(null);
  const [refundReason, setRefundReason] = useState('');

  useEffect(() => {
    refreshCvs(user?.id ?? null);
  }, [user?.id, refreshCvs]);

  const sub = billing.subscription;
  const active = isSubscriptionActive(sub);
  const daysLeft = active && sub ? Math.ceil((new Date(sub.endAt).getTime() - Date.now()) / 86_400_000) : 0;

  const wrap = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true);
    try {
      await fn();
      toast.success(ok);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thực hiện được.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageMeta title="Gói & thanh toán – CareerID" />
      <PortfolioShell
        title="Gói & thanh toán"
        subtitle="Theo dõi gói đang dùng, hạn mức, đơn hàng và hoàn tiền. Hết hạn gói không bao giờ khóa dữ liệu đã tạo."
        actions={
          <Link to="/goi-dich-vu" className="btn-outline-ink h-[44px] bg-white px-5 text-[15px]">
            So sánh các gói
          </Link>
        }
      >
        {!serverReady && authMode === 'cloud' && (
          <div className="mb-5">
            <ServerNotReadyNotice />
          </div>
        )}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <section
            className={`relative overflow-hidden rounded-[24px] border p-6 shadow-card-sm ${
              active ? 'border-brand-orange/40 bg-gradient-to-br from-[#FFF5EC] via-white to-[#E2FAF1]' : 'border-paper-border bg-white'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <PlanPill plus={active} />
                  {active && sub && <span className="text-[12.5px] font-bold text-ink-muted">{SOURCE_LABEL[sub.source] || ''}</span>}
                </div>
                <h2 className="mt-2 text-[26px] font-extrabold text-ink-deep">{active ? 'CareerID Plus' : 'CareerID Basic'}</h2>
                <p className="text-[14.5px] text-ink-body">
                  {active && sub
                    ? `Hiệu lực đến ${new Date(sub.endAt).toLocaleDateString('vi-VN')} (còn ${daysLeft} ngày)${sub.programName ? ` · ${sub.programName}` : ''}.`
                    : 'Miễn phí trọn đời: hồ sơ số không giới hạn mục, minh chứng 500 MB, 2 phiên bản CV, xuất dữ liệu bất cứ lúc nào.'}
                </p>
              </div>
              {!active ? (
                <Link to="/thanh-toan?goi=plus_12m" className="btn-primary h-[44px] px-5 text-[15px]">
                  <Crown className="h-4 w-4" /> Nâng cấp {formatVnd(PRODUCTS.plus_12m.price)}/năm
                </Link>
              ) : (
                <Link to="/thanh-toan?goi=plus_12m" className="btn-outline-ink h-[42px] px-4 text-[14px]">
                  <CalendarClock className="h-4 w-4" /> Gia hạn thêm 12 tháng
                </Link>
              )}
            </div>
            {active && daysLeft <= 7 && (
              <p className="mt-3 rounded-[12px] bg-[#FFF4DB] px-3 py-2 text-[13.5px] font-semibold text-[#8A5A00]">
                Gói Plus hết hạn sau {daysLeft} ngày. Dữ liệu của bạn vẫn được giữ nguyên.
              </p>
            )}

            <div className="mt-6 space-y-4">
              <UsageMeter label="Phiên bản CV" used={ent.cvCount} limit={ent.limits.cvVersions} />
              <UsageMeter label="Dung lượng minh chứng" used={ent.storageUsedBytes} limit={ent.storageLimitBytes} format={mb} />
              <UsageMeter label="Lượt chấm JD tháng này" used={ent.jdUsedThisMonth} limit={ent.limits.jdAnalysesPerMonth} />
              <p className="text-[13px] text-ink-muted">
                Link chia sẻ đang hoạt động: {Number.isFinite(ent.limits.shareLinks) ? `tối đa ${ent.limits.shareLinks}` : 'không giới hạn'}
                {ent.limits.viewStats ? ', có thống kê lượt xem.' : '.'}
              </p>
            </div>

            {authMode === 'local' && (
              <div className="mt-6 rounded-[16px] border border-lilac-divider bg-[#F6EEFE] p-4">
                <p className="text-[13.5px] text-lilac-deep">
                  <b>Chế độ thử trên thiết bị:</b> chuyển nhanh giữa Basic và Plus để xem các giới hạn, không phát sinh thanh toán.
                </p>
                <div className="mt-2.5 flex gap-2">
                  <button type="button" disabled={busy} onClick={() => wrap(() => setDemoPlan('basic'), 'Đã chuyển về Basic')} className="btn-outline-ink h-[38px] px-3.5 text-[13.5px]">
                    Xem như Basic
                  </button>
                  <button type="button" disabled={busy} onClick={() => wrap(() => setDemoPlan('plus'), 'Đã bật Plus thử')} className="btn-primary h-[38px] px-3.5 text-[13.5px]">
                    Xem như Plus
                  </button>
                </div>
              </div>
            )}
          </section>

          <div className="space-y-6">
            <section className="career-card p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-mint-active text-ink-forest">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-[18px] font-extrabold text-ink-deep">Mã lớp Chương trình khoa</h2>
                  <p className="text-[13.5px] text-ink-body">Lớp của bạn tham gia chương trình? Nhập mã để nhận Plus cho cả khóa.</p>
                </div>
              </div>
              {billing.programSeat ? (
                <div className="mt-4 rounded-[14px] border border-mint-line/60 bg-[#E2FAF1] p-3.5 text-[14px]">
                  <b className="text-ink-deep">{billing.programSeat.name}</b>
                  <div className="text-ink-body">{billing.programSeat.organization}</div>
                  <div className="text-[12.5px] text-ink-muted">Mã {billing.programSeat.code} · đến {new Date(billing.programSeat.endAt).toLocaleDateString('vi-VN')}</div>
                </div>
              ) : (
                <form
                  className="mt-4 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!code.trim()) return;
                    void wrap(() => joinProgram(code), 'Đã tham gia chương trình, Plus đã được bật.');
                  }}
                >
                  <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="career-input h-[44px] uppercase" placeholder={authMode === 'local' ? 'Thử: NAU-CNTT-K64' : 'VD: NAU-CNTT-K64'} />
                  <button type="submit" disabled={busy} className="btn-primary h-[44px] shrink-0 px-4 text-[14.5px]">
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Tham gia'}
                  </button>
                </form>
              )}
              <Link to="/chuong-trinh-khoa" className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-bold text-[#C2410C] hover:underline">
                Khoa, trường muốn đăng ký chương trình <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </section>

            <section className="career-card p-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-brand-peachSoft text-brand-orange">
                  <MessageSquareText className="h-5 w-5" />
                </span>
                <div className="flex-1">
                  <h2 className="text-[18px] font-extrabold text-ink-deep">Hỗ trợ CV 1-1</h2>
                  <p className="text-[13.5px] text-ink-body">
                    {billing.reviews.length ? `${billing.reviews.length} lượt đã đặt.` : 'Chuyên gia đúng ngành rà soát CV, bàn giao ≤ 3 ngày làm việc.'}
                  </p>
                </div>
                <Link to="/ho-tro-cv" className="btn-outline-ink h-[40px] shrink-0 px-4 text-[14px]">Mở</Link>
              </div>
            </section>
          </div>
        </div>

        <section className="career-card mt-6 p-6">
          <div className="flex items-center gap-2">
            <ReceiptText className="h-5 w-5 text-brand-orange" />
            <h2 className="text-[20px] font-extrabold text-ink-deep">Lịch sử đơn hàng</h2>
          </div>
          {billing.orders.length === 0 ? (
            <p className="mt-3 text-[14.5px] text-ink-muted">Chưa có đơn hàng nào.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-[14px]">
                <thead>
                  <tr className="border-b border-paper-border text-[12px] uppercase tracking-wider text-ink-muted">
                    <th className="py-2 pr-3">Mã đơn</th>
                    <th className="py-2 pr-3">Sản phẩm</th>
                    <th className="py-2 pr-3">Ngày tạo</th>
                    <th className="py-2 pr-3 text-right">Số tiền</th>
                    <th className="py-2 pr-3">Trạng thái</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody>
                  {billing.orders.map((o) => (
                    <React.Fragment key={o.id}>
                      <tr className="border-b border-paper-border/70 align-middle">
                        <td className="py-2.5 pr-3 font-mono text-[13px] font-bold text-ink">{o.code}</td>
                        <td className="py-2.5 pr-3 text-ink-body">
                          {PRODUCTS[o.product].shortName}
                          {o.coupon && <span className="ml-1.5 text-[12px] text-feedback-goodText">({o.coupon})</span>}
                        </td>
                        <td className="py-2.5 pr-3 text-ink-body">{new Date(o.createdAt).toLocaleDateString('vi-VN')}</td>
                        <td className="py-2.5 pr-3 text-right font-bold text-ink">{formatVnd(o.amount)}</td>
                        <td className="py-2.5 pr-3">
                          <OrderStatusBadge status={o.status} />
                        </td>
                        <td className="py-2.5 text-right">
                          {o.status === 'pending' ? (
                            <Link to={`/thanh-toan?don=${o.id}`} className="font-bold text-[#C2410C] hover:underline">Thanh toán</Link>
                          ) : canRequestRefund(o, new Date(), billing.reviews.find((r) => r.orderId === o.id)?.status) ? (
                            <button type="button" onClick={() => setRefundFor(refundFor === o.id ? null : o.id)} className="inline-flex items-center gap-1 font-bold text-ink-forest hover:underline">
                              <Undo2 className="h-3.5 w-3.5" /> Hoàn tiền
                            </button>
                          ) : (
                            <Link to={`/thanh-toan?don=${o.id}`} className="font-semibold text-ink-muted hover:underline">Chi tiết</Link>
                          )}
                        </td>
                      </tr>
                      {refundFor === o.id && (
                        <tr>
                          <td colSpan={6} className="pb-3">
                            <form
                              className="flex flex-wrap gap-2 rounded-[12px] bg-paper-deep/60 p-3"
                              onSubmit={(e) => {
                                e.preventDefault();
                                void wrap(async () => {
                                  await requestRefund(o.id, refundReason);
                                  setRefundFor(null);
                                  setRefundReason('');
                                }, 'Đã gửi yêu cầu hoàn tiền. CareerID phản hồi trong 2 ngày làm việc.');
                              }}
                            >
                              <input value={refundReason} onChange={(e) => setRefundReason(e.target.value)} className="career-input h-[40px] flex-1 text-[14px]" placeholder="Lý do hoàn tiền" />
                              <button type="submit" disabled={busy} className="btn-primary h-[40px] px-4 text-[14px]">Gửi yêu cầu</button>
                            </form>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </PortfolioShell>
    </>
  );
};
