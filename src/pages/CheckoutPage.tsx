import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  Crown,
  Loader2,
  MessageSquareText,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TicketPercent,
  XCircle,
} from 'lucide-react';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { OrderStatusBadge, ServerNotReadyNotice, VietQrCard } from '@/components/billing/BillingBits';
import { PRODUCTS, formatVnd } from '@/config/plans';
import { quoteOrder } from '@/services/billing';
import { useAuthStore } from '@/store/useAuthStore';
import { useBillingStore } from '@/store/useBillingStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { ProductCode } from '@/types/billing';

const UNLOCKS: Record<ProductCode, string[]> = {
  plus_12m: [
    'Không giới hạn phiên bản CV theo vị trí',
    'Toàn bộ mẫu thiết kế và CV tiếng Anh',
    'Xuất Word (DOCX) cho cổng tuyển dụng',
    'Không giới hạn lượt chấm JD, tự tổng hợp CV',
    'Không giới hạn link chia sẻ, thống kê lượt xem',
    'Tệp Hồ sơ số khóa mật khẩu, 5 GB minh chứng',
  ],
  cv_review: [
    'Chuyên gia đúng ngành rà soát từng phần CV',
    'Kiểm duyệt chất lượng độc lập trước khi bàn giao',
    'Bàn giao tối đa 3 ngày làm việc',
    'Hỏi lại 1 lần trong 7 ngày, hoàn 100% nếu quá hạn',
  ],
  program_class: ['Plus cho cả lớp', 'Buổi hướng dẫn', 'Báo cáo tổng hợp ẩn danh'],
};

export const CheckoutPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const authMode = useAuthStore((s) => s.authMode);
  const profile = usePortfolioStore((s) => s.profile);
  const billing = useBillingStore((s) => s.data);
  const loaded = useBillingStore((s) => s.loaded);
  const serverReady = useBillingStore((s) => s.serverReady);
  const settings = useBillingStore((s) => s.paymentSettings);
  const createOrder = useBillingStore((s) => s.createOrder);
  const cancelOrder = useBillingStore((s) => s.cancelOrder);
  const confirmDemoPayment = useBillingStore((s) => s.confirmDemoPayment);
  const refresh = useBillingStore((s) => s.refresh);

  const orderId = params.get('don');
  const productParam = (params.get('goi') as ProductCode) || 'plus_12m';
  const product: ProductCode = productParam === 'cv_review' || productParam === 'plus_12m' ? productParam : 'plus_12m';
  const order = orderId ? billing.orders.find((o) => o.id === orderId) : undefined;
  const review = order?.reviewId ? billing.reviews.find((r) => r.id === order.reviewId) : undefined;

  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const quote = useMemo(() => quoteOrder(product, appliedCoupon, profile?.start), [product, appliedCoupon, profile?.start]);
  const demo = authMode === 'local';

  const applyCoupon = () => {
    if (!coupon.trim()) {
      setAppliedCoupon('');
      toast.error('Nhập mã giảm giá trước khi bấm Áp dụng.');
      return;
    }
    const q = quoteOrder(product, coupon, profile?.start);
    if (q.couponError) {
      toast.error(q.couponError);
      return;
    }
    setAppliedCoupon(coupon.trim().toUpperCase());
    toast.success(q.discountNote || 'Đã áp dụng mã giảm giá');
  };

  const handleCreate = async () => {
    if (!agree) {
      toast.error('Vui lòng đồng ý Điều khoản và Chính sách hoàn tiền.');
      return;
    }
    setBusy(true);
    try {
      const { order: created } = await createOrder({ product: 'plus_12m', coupon: appliedCoupon, profileStart: profile?.start });
      setParams({ don: created.id }, { replace: true });
      if (created.status === 'paid' || created.amount === 0) toast.success('Đã kích hoạt CareerID Plus.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không tạo được đơn.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoPay = async () => {
    if (!order) return;
    setBusy(true);
    try {
      await confirmDemoPayment(order.id);
      toast.success('Thanh toán mô phỏng thành công.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không xác nhận được.');
    } finally {
      setBusy(false);
    }
  };

  const handleCheck = async () => {
    setBusy(true);
    await refresh();
    setBusy(false);
    const fresh = useBillingStore.getState().data.orders.find((o) => o.id === orderId);
    if (fresh?.status === 'paid') toast.success('Đã nhận thanh toán.');
    else toast('Chưa nhận được tiền. Giao dịch thường được đối soát trong 5–15 phút giờ hành chính.');
  };

  const handleCancel = async () => {
    if (!order) return;
    setBusy(true);
    try {
      await cancelOrder(order.id);
      toast.success('Đã hủy đơn.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không hủy được đơn.');
    } finally {
      setBusy(false);
    }
  };

  const info = PRODUCTS[order?.product || product];

  return (
    <>
      <PageMeta title="Thanh toán – CareerID" />
      <div className="relative min-h-[calc(100vh-60px)] pb-16">
        <HeroBand variant="thin" />
        <div className="relative z-10 mx-auto max-w-[1080px] px-4 pt-8 sm:px-6">
          <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-[14px] font-bold text-ink-forest hover:text-brand-orange">
            <ArrowLeft className="h-4 w-4" /> Quay lại
          </button>
          <h1 className="mt-2 text-[32px] font-extrabold text-ink-deep sm:text-[40px]">{order ? `Đơn ${order.code}` : 'Nâng cấp CareerID Plus'}</h1>
          <p className="text-[15px] text-ink-body">Thanh toán an toàn qua VietQR, không lưu thông tin thẻ. Hết hạn gói không bao giờ khóa dữ liệu của bạn.</p>

          {!serverReady && authMode === 'cloud' && (
            <div className="mt-5">
              <ServerNotReadyNotice />
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <section className="career-card p-6">
              {orderId && !order && loaded && (
                <div className="text-center">
                  <p className="text-[15px] text-ink-body">Không tìm thấy đơn này trong tài khoản.</p>
                  <Link to="/goi-cua-toi" className="btn-outline-ink mt-3 h-[42px] px-4 text-[14px]">Xem các đơn của tôi</Link>
                </div>
              )}

              {!orderId && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-start gap-4 rounded-[18px] border border-brand-orange/40 bg-gradient-to-br from-[#FFF5EC] to-white p-5 sm:flex-nowrap">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#F26A1B] to-[#EB530D] text-white">
                      <Crown className="h-6 w-6" />
                    </span>
                    <div className="min-w-0 flex-1 basis-[calc(100%-4rem)] sm:basis-auto">
                      <h2 className="text-[20px] font-extrabold text-ink-deep">{info.name}</h2>
                      <p className="text-[14px] text-ink-body">{info.description}</p>
                    </div>
                    <div className="pl-16 sm:pl-0 sm:text-right">
                      <div className="text-[22px] font-extrabold text-[#C2410C]">{formatVnd(info.price)}</div>
                      <div className="text-[12.5px] font-semibold text-ink-muted">{info.unit}</div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="coupon" className="flex items-center gap-1.5 text-[14px] font-bold text-ink">
                      <TicketPercent className="h-4 w-4 text-brand-orange" /> Mã giảm giá
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input id="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} className="career-input h-[44px] uppercase" placeholder="VD: NAMNHAT, CLB20" />
                      <button type="button" onClick={applyCoupon} className="btn-outline-ink h-[44px] shrink-0 px-4 text-[14.5px]">Áp dụng</button>
                    </div>
                    <p className="mt-1.5 text-[12.5px] text-ink-muted">
                      Sinh viên năm nhất dùng mã <b>NAMNHAT</b> nhận 3 tháng Plus miễn phí. Câu lạc bộ đối tác và đại sứ có mã riêng.
                    </p>
                  </div>

                  <label className="flex cursor-pointer items-start gap-2.5 text-[14px] text-ink-body">
                    <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#EB530D]" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                    <span>
                      Tôi đồng ý <Link to="/dieu-khoan" className="font-bold text-[#C2410C] underline">Điều khoản sử dụng</Link> và chính sách hoàn tiền: hoàn 100% trong 7 ngày nếu chưa dùng tính năng trả phí.
                    </span>
                  </label>

                  <button type="button" onClick={handleCreate} disabled={busy || (!serverReady && authMode === 'cloud')} className="btn-primary h-[50px] w-full text-[16px]">
                    {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ReceiptText className="h-5 w-5" />}
                    {quote.amount === 0 ? 'Kích hoạt miễn phí' : `Tạo đơn và lấy mã QR · ${formatVnd(quote.amount)}`}
                  </button>
                </div>
              )}

              {order && order.status === 'pending' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-[20px] font-extrabold text-ink-deep">Quét mã để thanh toán</h2>
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-muted">
                      <Clock3 className="h-4 w-4" /> Giữ đơn đến {order.expiresAt ? new Date(order.expiresAt).toLocaleString('vi-VN') : '48 giờ'}
                    </span>
                  </div>
                  {settings ? (
                    <VietQrCard order={order} settings={settings} demo={demo} />
                  ) : (
                    <div className="rounded-[14px] border border-[#E5C185] bg-[#FFF8EB] p-4 text-[14px] text-[#7A4A00]">
                      Tài khoản nhận tiền của CareerID chưa được cấu hình. Đơn của bạn vẫn được giữ, vui lòng quay lại sau hoặc liên hệ nhóm CareerID.
                    </div>
                  )}
                  {demo ? (
                    <div className="rounded-[16px] border border-lilac-divider bg-[#F6EEFE] p-4">
                      <p className="text-[13.5px] text-lilac-deep">
                        <b>Chế độ thử trên thiết bị:</b> mã QR chỉ để minh họa, không chuyển tiền thật. Bấm nút dưới để mô phỏng ngân hàng báo đã nhận tiền.
                      </p>
                      <button type="button" onClick={handleDemoPay} disabled={busy} className="btn-primary mt-3 h-[44px] px-5 text-[15px]">
                        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Mô phỏng thanh toán thành công
                      </button>
                    </div>
                  ) : (
                    <button type="button" onClick={handleCheck} disabled={busy} className="btn-primary h-[46px] w-full text-[15px]">
                      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />} Tôi đã chuyển khoản, kiểm tra trạng thái
                    </button>
                  )}
                  <button type="button" onClick={handleCancel} disabled={busy} className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-feedback-badText hover:underline">
                    <XCircle className="h-4 w-4" /> Hủy đơn này
                  </button>
                </div>
              )}

              {order && order.status === 'paid' && (
                <div className="text-center">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-feedback-goodBg text-feedback-goodText">
                    <BadgeCheck className="h-9 w-9" />
                  </span>
                  <h2 className="mt-3 text-[26px] font-extrabold text-ink-deep">Thanh toán thành công</h2>
                  <p className="mt-1 text-[15px] text-ink-body">
                    {order.product === 'plus_12m'
                      ? `CareerID Plus đã được kích hoạt${billing.subscription ? ` đến ${new Date(billing.subscription.endAt).toLocaleDateString('vi-VN')}` : ''}.`
                      : `Lượt Hỗ trợ CV đã được ghi nhận${review?.dueAt ? `, hạn bàn giao ${new Date(review.dueAt).toLocaleDateString('vi-VN')}` : ''}.`}
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                    {order.product === 'cv_review' ? (
                      <Link to="/ho-tro-cv" className="btn-primary h-[46px] px-5 text-[15px]">
                        <MessageSquareText className="h-4 w-4" /> Theo dõi lượt hỗ trợ
                      </Link>
                    ) : (
                      <>
                        <Link to="/theo-vi-tri" className="btn-primary h-[46px] px-5 text-[15px]">
                          <Sparkles className="h-4 w-4" /> Tạo CV theo vị trí
                        </Link>
                        <Link to="/ho-so-so" className="btn-outline-ink h-[46px] px-5 text-[15px]">Tạo tệp Hồ sơ số</Link>
                      </>
                    )}
                    <Link to="/goi-cua-toi" className="btn-outline-ink h-[46px] px-5 text-[15px]">Gói & hóa đơn</Link>
                  </div>
                </div>
              )}

              {order && !['pending', 'paid'].includes(order.status) && (
                <div className="text-center">
                  <OrderStatusBadge status={order.status} />
                  <p className="mt-3 text-[15px] text-ink-body">{order.refundReason || 'Đơn này không còn chờ thanh toán.'}</p>
                  <Link to="/goi-dich-vu" className="btn-primary mt-4 h-[44px] px-5 text-[15px]">Xem các gói</Link>
                </div>
              )}
            </section>

            <aside className="space-y-4">
              <div className="career-card p-5">
                <h3 className="text-[16px] font-extrabold text-ink-deep">Tóm tắt đơn</h3>
                <div className="mt-3 space-y-2 text-[14px]">
                  <div className="flex justify-between gap-3">
                    <span className="text-ink-body">{info.shortName}</span>
                    <span className="font-semibold text-ink">{formatVnd(order ? order.originalAmount : quote.originalAmount)}</span>
                  </div>
                  {(order?.coupon || quote.coupon) && (
                    <div className="flex justify-between gap-3 text-feedback-goodText">
                      <span>Mã {order?.coupon || quote.coupon}</span>
                      <span className="font-semibold">
                        −{formatVnd((order ? order.originalAmount - order.amount : quote.originalAmount - quote.amount))}
                      </span>
                    </div>
                  )}
                  {(order?.discountNote || quote.discountNote) && (
                    <p className="text-[12.5px] text-ink-muted">{order?.discountNote || quote.discountNote}</p>
                  )}
                  <div className="flex justify-between gap-3 border-t border-paper-border pt-2 text-[16px]">
                    <span className="font-bold text-ink">Tổng thanh toán</span>
                    <span className="font-extrabold text-[#C2410C]">{formatVnd(order ? order.amount : quote.amount)}</span>
                  </div>
                  {(order?.months || quote.months) && (order?.product || product) === 'plus_12m' && (
                    <p className="text-[12.5px] text-ink-muted">Thời hạn: {order?.months || quote.months} tháng, cộng nối tiếp nếu đang có Plus.</p>
                  )}
                  {order && (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-[13px] text-ink-muted">Trạng thái</span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                  )}
                </div>
              </div>
              <div className="career-card p-5">
                <h3 className="text-[16px] font-extrabold text-ink-deep">Bạn nhận được</h3>
                <ul className="mt-2 space-y-1.5 text-[13.5px] text-ink-body">
                  {UNLOCKS[order?.product || product].map((u) => (
                    <li key={u} className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink-forest" /> {u}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="flex gap-2 px-1 text-[12.5px] text-ink-muted">
                <ShieldCheck className="h-4 w-4 shrink-0 text-ink-forest" />
                CareerID không môi giới việc làm và không bán dữ liệu. Hóa đơn điện tử được xuất khi có đăng ký kinh doanh.
              </p>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
};
