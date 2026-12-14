import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { toast } from 'sonner';
import { AlertTriangle, Copy, Crown, ServerCrash } from 'lucide-react';
import { formatVnd } from '@/config/plans';
import { buildVietQrPayload } from '@/lib/vietqr';
import type { BillingOrder, OrderStatus, PaymentSettings, ReviewStatus } from '@/types/billing';

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Chờ thanh toán',
  paid: 'Đã thanh toán',
  cancelled: 'Đã hủy',
  expired: 'Hết hạn',
  refund_requested: 'Chờ hoàn tiền',
  refunded: 'Đã hoàn tiền',
};

const ORDER_STATUS_CLS: Record<OrderStatus, string> = {
  pending: 'bg-[#FFF4DB] text-[#8A5A00] border-[#F1D08A]',
  paid: 'bg-feedback-goodBg text-feedback-goodText border-[#B9DDB0]',
  cancelled: 'bg-paper-deep text-ink-muted border-paper-border',
  expired: 'bg-paper-deep text-ink-muted border-paper-border',
  refund_requested: 'bg-[#F4EDFE] text-lilac-deep border-lilac-divider',
  refunded: 'bg-[#EEF6FD] text-cobalt border-cobalt-pill',
};

export const OrderStatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => (
  <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-bold ${ORDER_STATUS_CLS[status]}`}>
    {ORDER_STATUS_LABEL[status]}
  </span>
);

export const REVIEW_STATUS_LABEL: Record<ReviewStatus, string> = {
  awaiting_payment: 'Chờ thanh toán',
  paid: 'Đã thanh toán, chờ phân công',
  assigned: 'Đã phân công chuyên gia',
  in_review: 'Chuyên gia đang rà soát',
  qa: 'Kiểm duyệt chất lượng',
  delivered: 'Đã bàn giao góp ý',
  refunded: 'Đã hoàn tiền',
  cancelled: 'Đã hủy',
};

export const REVIEW_FLOW: ReviewStatus[] = ['paid', 'assigned', 'in_review', 'qa', 'delivered'];

export function copyText(text: string, label = 'Đã sao chép') {
  void navigator.clipboard
    ?.writeText(text)
    .then(() => toast.success(label))
    .catch(() => toast.error('Không sao chép được, hãy chọn và sao chép thủ công.'));
}

const CopyRow: React.FC<{ label: string; value: string; strong?: boolean }> = ({ label, value, strong }) => (
  <div className="flex items-center justify-between gap-3 border-b border-paper-border py-2.5 last:border-0">
    <span className="text-[13.5px] text-ink-muted">{label}</span>
    <span className="flex min-w-0 items-center gap-2">
      <span className={`truncate text-right ${strong ? 'text-[16px] font-extrabold text-[#C2410C]' : 'text-[14.5px] font-bold text-ink'}`}>{value}</span>
      <button type="button" onClick={() => copyText(value.replace(/\s|đ/g, ''), `Đã sao chép ${label.toLowerCase()}`)} className="rounded-md p-1 text-ink-muted hover:bg-paper-deep hover:text-ink" aria-label={`Sao chép ${label}`}>
        <Copy className="h-4 w-4" />
      </button>
    </span>
  </div>
);

export const VietQrCard: React.FC<{ order: BillingOrder; settings: PaymentSettings; demo?: boolean }> = ({ order, settings, demo }) => {
  const [qr, setQr] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    try {
      const payload = buildVietQrPayload({
        bankBin: settings.bankBin,
        accountNo: settings.accountNo,
        amount: order.amount,
        description: order.code,
      });
      QRCode.toDataURL(payload, { width: 520, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#062E24', light: '#FFFFFF' } })
        .then(setQr)
        .catch(() => setError('Không tạo được mã QR.'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Thông tin tài khoản nhận chưa hợp lệ.');
    }
  }, [order.amount, order.code, settings.accountNo, settings.bankBin]);

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-[230px_1fr]">
      <div className="relative mx-auto w-[230px]">
        <div className="rounded-[18px] border border-paper-border bg-white p-3 shadow-card-sm">
          {qr ? <img src={qr} alt={`Mã VietQR thanh toán đơn ${order.code}`} className="h-[204px] w-[204px]" /> : <div className="flex h-[204px] w-[204px] items-center justify-center text-[13px] text-ink-muted">{error || 'Đang tạo mã…'}</div>}
          <div className="mt-1.5 text-center text-[11.5px] font-bold uppercase tracking-wider text-ink-forest">VietQR · Napas 247</div>
        </div>
        {demo && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="rotate-[-14deg] rounded-[10px] border-2 border-brand-orange bg-white/90 px-3 py-1 text-[15px] font-extrabold text-brand-orange shadow">MÃ MINH HỌA</span>
          </div>
        )}
      </div>
      <div>
        <CopyRow label="Ngân hàng" value={settings.bankName || `BIN ${settings.bankBin}`} />
        <CopyRow label="Số tài khoản" value={settings.accountNo} />
        <CopyRow label="Chủ tài khoản" value={settings.accountName || '—'} />
        <CopyRow label="Số tiền" value={formatVnd(order.amount)} strong />
        <CopyRow label="Nội dung" value={order.code} strong />
        <p className="mt-2 flex gap-2 text-[12.5px] leading-relaxed text-ink-muted">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B26A00]" />
          <span>
            Ghi đúng nội dung <b className="text-ink">{order.code}</b> để hệ thống đối soát. Mở ứng dụng ngân hàng, chọn quét QR
            là thông tin tự điền.
          </span>
        </p>
      </div>
    </div>
  );
};

export const ServerNotReadyNotice: React.FC = () => (
  <div className="flex gap-3 rounded-[16px] border border-[#E5C185] bg-[#FFF8EB] p-4 text-[14px] text-[#7A4A00]">
    <ServerCrash className="mt-0.5 h-5 w-5 shrink-0 text-[#B26A00]" />
    <div>
      <b>Máy chủ trực tuyến chưa bật gói và thanh toán.</b> Quản trị viên CareerID cần chạy tệp <code>supabase/billing.sql</code> trong Supabase SQL Editor (chỉ một lần). Trong lúc chờ, bạn vẫn dùng đầy đủ gói Basic, hoặc trải nghiệm toàn bộ luồng thanh toán ở chế độ “Trên thiết bị”.
    </div>
  </div>
);

export const UsageMeter: React.FC<{ label: string; used: number; limit: number; format?: (n: number) => string }> = ({
  label,
  used,
  limit,
  format = (n) => String(n),
}) => {
  const unlimited = !Number.isFinite(limit);
  const pct = unlimited ? 12 : Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
  const warn = !unlimited && pct >= 90;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-[13.5px]">
        <span className="font-semibold text-ink">{label}</span>
        <span className={`font-bold ${warn ? 'text-feedback-badText' : 'text-ink-body'}`}>
          {format(used)} / {unlimited ? 'Không giới hạn' : format(limit)}
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper-deep">
        <div
          className={`h-full rounded-full ${warn ? 'bg-feedback-badText' : unlimited ? 'bg-gradient-to-r from-mint-line to-ink-forest' : 'bg-gradient-to-r from-[#062E24] to-[#EC550F]'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export const PlanPill: React.FC<{ plus: boolean }> = ({ plus }) =>
  plus ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F26A1B] to-[#EB530D] px-2.5 py-0.5 text-[12px] font-extrabold text-white">
      <Crown className="h-3.5 w-3.5" /> Plus
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full border border-paper-border bg-white px-2.5 py-0.5 text-[12px] font-extrabold text-ink-forest">Basic</span>
  );
