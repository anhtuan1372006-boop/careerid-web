import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  FastForward,
  Loader2,
  MessageSquareText,
  Send,
  Star,
  UserCheck,
} from 'lucide-react';
import { PortfolioShell } from '@/components/layout/PortfolioShell';
import { PageMeta } from '@/components/ui/PageMeta';
import { REVIEW_FLOW, REVIEW_STATUS_LABEL, ServerNotReadyNotice } from '@/components/billing/BillingBits';
import { PRODUCTS, formatVnd } from '@/config/plans';
import { isReviewOverdue, quoteOrder } from '@/services/billing';
import { useAuthStore } from '@/store/useAuthStore';
import { useBillingStore } from '@/store/useBillingStore';
import { useCvStore } from '@/store/useCvStore';
import type { ReviewOrder } from '@/types/billing';

const StepBar: React.FC<{ status: ReviewOrder['status'] }> = ({ status }) => {
  const idx = REVIEW_FLOW.indexOf(status);
  const labels = ['Thanh toán', 'Phân công', 'Rà soát', 'Kiểm duyệt', 'Bàn giao'];
  return (
    <ol className="mt-3 grid grid-cols-5 gap-1.5">
      {labels.map((l, i) => {
        const done = idx >= i;
        return (
          <li key={l} className="text-center">
            <div className={`h-1.5 rounded-full ${done ? 'bg-gradient-to-r from-[#062E24] to-[#0A7A3E]' : 'bg-paper-deep'}`} />
            <div className={`mt-1 text-[11px] font-bold ${done ? 'text-ink-forest' : 'text-ink-placeholder'}`}>{l}</div>
          </li>
        );
      })}
    </ol>
  );
};

const ReviewCard: React.FC<{ review: ReviewOrder; demo: boolean }> = ({ review, demo }) => {
  const askFollowUp = useBillingStore((s) => s.askFollowUp);
  const rateReview = useBillingStore((s) => s.rateReview);
  const simulate = useBillingStore((s) => s.simulateReviewProgress);
  const [question, setQuestion] = useState('');
  const [rating, setRating] = useState(review.rating || 0);
  const [comment, setComment] = useState(review.ratingComment || '');
  const [busy, setBusy] = useState(false);
  const overdue = isReviewOverdue(review);
  const fb = review.feedback;

  const wrap = async (fn: () => Promise<void>, ok: string) => {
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
    <article className="career-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-mono text-[12.5px] font-bold text-ink-muted">{review.code}</div>
          <h3 className="text-[18px] font-extrabold text-ink-deep">{review.cvTitle}</h3>
          <p className="text-[13.5px] text-ink-body">
            Vị trí: <b>{review.targetRole || 'Chưa ghi'}</b> · Đặt ngày {new Date(review.createdAt).toLocaleDateString('vi-VN')}
          </p>
        </div>
        <div className="text-right">
          <span className="inline-flex rounded-full border border-paper-border bg-white px-3 py-1 text-[12.5px] font-bold text-ink-forest">
            {REVIEW_STATUS_LABEL[review.status]}
          </span>
          {review.dueAt && !['delivered', 'refunded', 'cancelled'].includes(review.status) && (
            <div className={`mt-1 flex items-center justify-end gap-1 text-[12.5px] font-semibold ${overdue ? 'text-feedback-badText' : 'text-ink-muted'}`}>
              <Clock3 className="h-3.5 w-3.5" /> Hạn bàn giao {new Date(review.dueAt).toLocaleDateString('vi-VN')}
            </div>
          )}
        </div>
      </div>

      {REVIEW_FLOW.includes(review.status) && <StepBar status={review.status} />}

      {review.status === 'awaiting_payment' && (
        <Link to={`/thanh-toan?don=${review.orderId}`} className="btn-primary mt-4 h-[42px] px-4 text-[14px]">
          Thanh toán {formatVnd(PRODUCTS.cv_review.price)} để bắt đầu
        </Link>
      )}

      {review.status === 'refunded' && (
        <p className="mt-3 rounded-[12px] bg-[#EEF6FD] px-3 py-2 text-[13.5px] text-cobalt">Lượt này đã được hoàn tiền 100% (quá hạn bàn giao hoặc theo yêu cầu).</p>
      )}

      {demo && REVIEW_FLOW.includes(review.status) && review.status !== 'delivered' && (
        <button
          type="button"
          disabled={busy}
          onClick={() => wrap(() => simulate(review.id), 'Đã chuyển sang bước tiếp theo (mô phỏng).')}
          className="mt-4 inline-flex items-center gap-1.5 rounded-[10px] border border-lilac-divider bg-[#F6EEFE] px-3 py-2 text-[13px] font-bold text-lilac-deep"
        >
          <FastForward className="h-4 w-4" /> Chế độ thử: mô phỏng bước tiếp theo
        </button>
      )}

      {fb && (
        <div className="mt-5 space-y-4">
          {fb.simulated && (
            <p className="flex gap-2 rounded-[12px] border border-lilac-divider bg-[#F6EEFE] px-3 py-2 text-[12.5px] text-lilac-deep">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              Góp ý mô phỏng ở chế độ thử trên thiết bị, dựng từ thang chấm 100 điểm của CareerID, không phải chuyên gia thật.
            </p>
          )}
          <div className="flex items-start gap-3 rounded-[16px] bg-ink-forest p-4 text-white">
            <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-mint-hero" />
            <div>
              <div className="text-[13px] font-bold text-mint-hero">
                {fb.expertName}
                {fb.expertTitle ? ` · ${fb.expertTitle}` : ''} · {new Date(fb.deliveredAt).toLocaleDateString('vi-VN')}
              </div>
              <p className="mt-1 text-[14.5px] leading-relaxed">{fb.overall}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {fb.sections.map((s) => (
              <div key={s.key} className="rounded-[14px] border border-paper-border bg-white p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <b className="text-[14.5px] text-ink-deep">{s.title}</b>
                  <span className="flex gap-0.5" aria-label={`${s.score}/5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`h-3.5 w-3.5 ${n <= s.score ? 'fill-[#EB530D] text-[#EB530D]' : 'text-ink-placeholder'}`} />
                    ))}
                  </span>
                </div>
                <p className="mt-1 text-[13.5px] leading-relaxed text-ink-body">{s.comment}</p>
              </div>
            ))}
          </div>
          <div className="rounded-[14px] border border-brand-orange/30 bg-brand-peachSoft p-4">
            <b className="text-[14.5px] text-[#9A3412]">Việc nên làm ngay</b>
            <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-[14px] text-ink-body">
              {fb.actions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ol>
            <Link to={`/cv/${review.cvId}/chinh-sua`} className="mt-2 inline-block text-[13.5px] font-bold text-[#C2410C] underline">
              Mở CV để sửa
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[14px] border border-paper-border bg-white p-4">
              <b className="text-[14.5px] text-ink-deep">Hỏi lại chuyên gia (1 lần trong 7 ngày)</b>
              {review.followUp ? (
                <div className="mt-2 space-y-2 text-[13.5px]">
                  <p className="rounded-[10px] bg-paper-deep/60 px-3 py-2 text-ink-body">Bạn: {review.followUp.question}</p>
                  <p className="rounded-[10px] bg-mint-active/60 px-3 py-2 text-ink-forest">
                    {review.followUp.answer ? `Chuyên gia: ${review.followUp.answer}` : 'Chuyên gia sẽ trả lời trong 1 ngày làm việc.'}
                  </p>
                </div>
              ) : (
                <form
                  className="mt-2 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void wrap(() => askFollowUp(review.id, question), 'Đã gửi câu hỏi.');
                  }}
                >
                  <input value={question} onChange={(e) => setQuestion(e.target.value)} className="career-input h-[40px] text-[14px]" placeholder="Ví dụ: nên bỏ mục nào để CV còn 1 trang?" />
                  <button type="submit" disabled={busy} className="btn-primary h-[40px] shrink-0 px-3" aria-label="Gửi câu hỏi">
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
            <div className="rounded-[14px] border border-paper-border bg-white p-4">
              <b className="text-[14.5px] text-ink-deep">Đánh giá chuyên gia</b>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} sao`}>
                    <Star className={`h-6 w-6 ${n <= rating ? 'fill-[#EB530D] text-[#EB530D]' : 'text-ink-placeholder'}`} />
                  </button>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <input value={comment} onChange={(e) => setComment(e.target.value)} className="career-input h-[40px] text-[14px]" placeholder="Nhận xét ngắn (không bắt buộc)" />
                <button
                  type="button"
                  disabled={busy || !rating}
                  onClick={() => wrap(() => rateReview(review.id, rating, comment), 'Cảm ơn bạn đã đánh giá.')}
                  className="btn-outline-ink h-[40px] shrink-0 px-3 text-[13.5px]"
                >
                  Lưu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

export const CvReviewPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const authMode = useAuthStore((s) => s.authMode);
  const cvs = useCvStore((s) => s.cvs);
  const refreshCvs = useCvStore((s) => s.refresh);
  const reviews = useBillingStore((s) => s.data.reviews);
  const serverReady = useBillingStore((s) => s.serverReady);
  const createOrder = useBillingStore((s) => s.createOrder);

  const [cvId, setCvId] = useState('');
  const [role, setRole] = useState('');
  const [jd, setJd] = useState('');
  const [note, setNote] = useState('');
  const [coupon, setCoupon] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    refreshCvs(user?.id ?? null);
  }, [user?.id, refreshCvs]);

  useEffect(() => {
    if (!cvId && cvs[0]) {
      setCvId(cvs[0].id);
      setRole(cvs[0].targetRole || '');
    }
  }, [cvs, cvId]);

  const quote = useMemo(() => quoteOrder('cv_review', coupon), [coupon]);
  const selected = cvs.find((c) => c.id === cvId);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) {
      toast.error('Chọn CV cần rà soát.');
      return;
    }
    if (role.trim().length < 2) {
      toast.error('Nhập vị trí mục tiêu.');
      return;
    }
    if (!consent) {
      toast.error('Cần đồng ý chia sẻ bản CV này cho chuyên gia.');
      return;
    }
    if (coupon && quote.couponError) {
      toast.error(quote.couponError);
      return;
    }
    setBusy(true);
    try {
      const { order } = await createOrder({
        product: 'cv_review',
        coupon,
        review: { cv: selected, targetRole: role, jobDescription: jd, note },
      });
      navigate(`/thanh-toan?don=${order.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không tạo được đơn.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageMeta title="Hỗ trợ CV 1-1 – CareerID" />
      <PortfolioShell
        title="Hỗ trợ CV 1-1"
        subtitle="Chuyên gia tuyển dụng đúng ngành rà soát CV theo vị trí bạn ứng tuyển. Chuyên gia chỉ góp ý cách trình bày và chọn lọc, không viết thêm thành tích."
      >
        {!serverReady && authMode === 'cloud' && (
          <div className="mb-5">
            <ServerNotReadyNotice />
          </div>
        )}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
          <form onSubmit={submit} className="career-card h-fit space-y-4 p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-brand-peachSoft text-brand-orange">
                <MessageSquareText className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-[19px] font-extrabold text-ink-deep">Đặt lượt mới</h2>
                <p className="text-[13px] text-ink-muted">{formatVnd(PRODUCTS.cv_review.price)} / lượt · bàn giao ≤ 3 ngày làm việc</p>
              </div>
            </div>
            {cvs.length === 0 ? (
              <p className="text-[14px] text-ink-body">
                Bạn chưa có CV. <Link to="/tao-cv" className="font-bold text-[#C2410C] underline">Tạo CV</Link> trước khi đặt lượt.
              </p>
            ) : (
              <>
                <div>
                  <label htmlFor="rv-cv" className="text-[14px] font-bold text-ink">CV cần rà soát</label>
                  <select
                    id="rv-cv"
                    value={cvId}
                    onChange={(e) => {
                      setCvId(e.target.value);
                      const c = cvs.find((x) => x.id === e.target.value);
                      if (c?.targetRole) setRole(c.targetRole);
                    }}
                    className="career-input mt-1 h-[44px] py-0 text-[14.5px]"
                  >
                    {cvs.map((c) => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="rv-role" className="text-[14px] font-bold text-ink">Vị trí mục tiêu</label>
                  <input id="rv-role" value={role} onChange={(e) => setRole(e.target.value)} className="career-input mt-1 h-[44px] text-[14.5px]" placeholder="VD: Data Analyst Intern" />
                </div>
                <div>
                  <label htmlFor="rv-jd" className="text-[14px] font-bold text-ink">Mô tả công việc (JD) <span className="font-normal text-ink-muted">không bắt buộc</span></label>
                  <textarea id="rv-jd" value={jd} onChange={(e) => setJd(e.target.value)} rows={4} className="career-input mt-1 text-[14px]" placeholder="Dán JD để chuyên gia góp ý sát yêu cầu" />
                </div>
                <div>
                  <label htmlFor="rv-note" className="text-[14px] font-bold text-ink">Lời nhắn cho chuyên gia</label>
                  <textarea id="rv-note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="career-input mt-1 text-[14px]" placeholder="Bạn băn khoăn điều gì nhất?" />
                </div>
                <div>
                  <label htmlFor="rv-coupon" className="text-[14px] font-bold text-ink">Mã giảm giá</label>
                  <input id="rv-coupon" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} className="career-input mt-1 h-[42px] uppercase text-[14px]" placeholder="VD: HOTROCV10" />
                  {coupon && <p className={`mt-1 text-[12.5px] ${quote.couponError ? 'text-feedback-badText' : 'text-feedback-goodText'}`}>{quote.couponError || quote.discountNote}</p>}
                </div>
                <label className="flex cursor-pointer items-start gap-2.5 text-[13.5px] text-ink-body">
                  <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#EB530D]" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                  <span>Tôi đồng ý chia sẻ bản chụp CV này cho chuyên gia được phân công. Chuyên gia không xem được hồ sơ số và minh chứng khác.</span>
                </label>
                <button type="submit" disabled={busy || (!serverReady && authMode === 'cloud')} className="btn-primary h-[48px] w-full text-[15.5px]">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Đặt lượt · {formatVnd(quote.couponError ? PRODUCTS.cv_review.price : quote.amount)}
                </button>
              </>
            )}
          </form>

          <div className="space-y-4">
            <h2 className="text-[20px] font-extrabold text-ink-deep">Lượt hỗ trợ của tôi</h2>
            {reviews.length === 0 ? (
              <div className="career-card p-6 text-[14.5px] text-ink-muted">Chưa có lượt nào. Đặt lượt đầu tiên ở khung bên trái.</div>
            ) : (
              reviews.map((r) => <ReviewCard key={r.id} review={r} demo={authMode === 'local'} />)
            )}
          </div>
        </div>
      </PortfolioShell>
    </>
  );
};
