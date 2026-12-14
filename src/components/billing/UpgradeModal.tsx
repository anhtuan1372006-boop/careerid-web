import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Crown, X } from 'lucide-react';
import { FEATURE_COPY, PRODUCTS, formatVnd } from '@/config/plans';
import { useBillingStore } from '@/store/useBillingStore';

const PLUS_POINTS = [
  'Không giới hạn phiên bản CV theo vị trí',
  'Toàn bộ mẫu thiết kế, CV tiếng Anh, xuất Word (DOCX)',
  'Không giới hạn lượt chấm JD và tự tổng hợp CV',
  'Không giới hạn link chia sẻ, thống kê lượt xem',
  'Tệp Hồ sơ số khóa mật khẩu, 5 GB minh chứng',
];

export const PlusBadge: React.FC<{ className?: string; label?: string }> = ({ className = '', label = 'Plus' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F26A1B] to-[#EB530D] px-2 py-[1px] text-[10.5px] font-extrabold uppercase tracking-wide text-white ${className}`}
  >
    <Crown className="h-3 w-3" aria-hidden="true" />
    {label}
  </span>
);

/** Hộp thoại nâng cấp dùng chung, mở qua useBillingStore.openUpgrade(feature). */
export const UpgradeModal: React.FC = () => {
  const feature = useBillingStore((s) => s.upgradeFeature);
  const close = useBillingStore((s) => s.closeUpgrade);
  if (!feature) return null;
  const copy = FEATURE_COPY[feature];
  const plus = PRODUCTS.plus_12m;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      onClick={close}
    >
      <div
        className="relative w-full max-w-[460px] overflow-hidden rounded-[22px] border border-paper-border bg-paper-card shadow-card-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-gradient-to-br from-mint-hero via-mint-heroLight to-[#E9DDFB] px-6 pb-5 pt-6">
          <button
            type="button"
            onClick={close}
            className="absolute right-3 top-3 rounded-lg p-1.5 text-ink-forest/70 hover:bg-white/50 hover:text-ink"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
          <PlusBadge label="CareerID Plus" />
          <h2 className="mt-2.5 text-[21px] font-extrabold leading-snug text-ink-deep">{copy.title}</h2>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-body">{copy.body}</p>
        </div>
        <div className="px-6 pb-6 pt-4">
          <ul className="space-y-1.5 text-[14px] text-ink-body">
            {PLUS_POINTS.map((p) => (
              <li key={p} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink-forest" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-baseline gap-1.5">
            <span className="text-[26px] font-extrabold text-[#C2410C]">{formatVnd(plus.price)}</span>
            <span className="text-[14px] font-semibold text-ink-muted">{plus.unit}</span>
          </div>
          <p className="text-[12.5px] text-ink-muted">Hết hạn không khóa dữ liệu. Hoàn tiền trong 7 ngày.</p>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link to="/goi-dich-vu" onClick={close} className="btn-outline-ink h-[44px] text-[14.5px]">
              So sánh gói
            </Link>
            <Link to="/thanh-toan?goi=plus_12m" onClick={close} className="btn-primary h-[44px] text-[14.5px]">
              Nâng cấp Plus
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
