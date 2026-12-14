import {
  ORDER_PAYMENT_WINDOW_HOURS,
  PRODUCTS,
  REFUND_WINDOW_DAYS,
  REVIEW_SLA_WORKING_DAYS,
  findCoupon,
} from '@/config/plans';
import { generateId } from '@/lib/vietnamese';
import { evaluateCvStrength } from '@/services/aiAssistant';
import { DEMO_ACCOUNT } from '@/services/auth';
import { cvService } from '@/services/cv';
import { storageService } from '@/services/storage';
import { getSupabaseClient, translateSupabaseError } from '@/services/supabase';
import type {
  BillingOrder,
  BillingState,
  PaymentSettings,
  ProductCode,
  ProgramReport,
  ProgramRequest,
  ProgramSeat,
  ReviewFeedback,
  ReviewOrder,
  Subscription,
} from '@/types/billing';
import type { CV } from '@/types/cv';

/* ------------------------------------------------------------------ */
/* Hàm thuần: báo giá, thời hạn, mã đơn                                 */
/* ------------------------------------------------------------------ */

export interface OrderQuote {
  product: ProductCode;
  originalAmount: number;
  amount: number;
  months?: number;
  coupon: string | null;
  discountNote: string | null;
  couponError: string | null;
}

/** profileStart dạng YYYY-MM, dùng để kiểm tra ưu đãi năm nhất. */
export function quoteOrder(
  product: ProductCode,
  couponCode = '',
  profileStart?: string,
  now: Date = new Date(),
): OrderQuote {
  const info = PRODUCTS[product];
  const base: OrderQuote = {
    product,
    originalAmount: info.price,
    amount: info.price,
    months: info.months,
    coupon: null,
    discountNote: null,
    couponError: null,
  };
  const clean = couponCode.trim().toUpperCase();
  if (!clean) return base;
  const rule = findCoupon(clean, product);
  if (!rule) return { ...base, couponError: 'Mã giảm giá không đúng hoặc không áp dụng cho sản phẩm này.' };
  if (rule.firstYearOnly) {
    const start = profileStart && /^\d{4}-\d{2}/.test(profileStart) ? new Date(`${profileStart.slice(0, 7)}-01T00:00:00`) : null;
    const months = start ? (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth()) : null;
    if (months === null || months < -3 || months > 12) {
      return {
        ...base,
        couponError: 'Mã NAMNHAT chỉ dành cho sinh viên năm nhất (hồ sơ bắt đầu học trong 12 tháng gần đây).',
      };
    }
  }
  const amount = Math.max(0, Math.round((info.price * (100 - rule.percent)) / 100));
  return {
    ...base,
    amount,
    months: rule.months ?? info.months,
    coupon: rule.code,
    discountNote: rule.note,
  };
}

export function addWorkingDays(from: Date, days: number): Date {
  const d = new Date(from.getTime());
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    if (wd !== 0 && wd !== 6) added += 1;
  }
  return d;
}

export function addMonths(from: Date, months: number): Date {
  const d = new Date(from.getTime());
  d.setMonth(d.getMonth() + months);
  return d;
}

export function makeOrderCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(7);
  crypto.getRandomValues(bytes);
  return `CID${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')}`;
}

export function currentMonthKey(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function isSubscriptionActive(sub: Subscription | null | undefined, now: Date = new Date()): boolean {
  return Boolean(sub && sub.plan === 'plus' && new Date(sub.endAt).getTime() > now.getTime());
}

/**
 * Plus: hoàn trong 7 ngày. Hỗ trợ CV: chỉ hoàn khi chuyên gia chưa bắt đầu (sau đó áp dụng
 * cam kết hoàn 100% tự động nếu quá hạn bàn giao).
 */
export function canRequestRefund(order: BillingOrder, now: Date = new Date(), reviewStatus?: ReviewOrder['status']): boolean {
  if (order.status !== 'paid' || order.amount <= 0 || !order.paidAt) return false;
  if (order.product === 'program_class') return false;
  if (order.product === 'cv_review' && reviewStatus !== 'paid' && reviewStatus !== 'assigned') return false;
  const ageDays = (now.getTime() - new Date(order.paidAt).getTime()) / 86_400_000;
  return ageDays <= REFUND_WINDOW_DAYS;
}

export function isReviewOverdue(review: ReviewOrder, now: Date = new Date()): boolean {
  if (!review.dueAt) return false;
  if (['delivered', 'refunded', 'cancelled', 'awaiting_payment'].includes(review.status)) return false;
  return new Date(review.dueAt).getTime() < now.getTime();
}

/** Góp ý mẫu ở chế độ thử trên thiết bị, dựng từ thang chấm minh bạch 100 điểm. */
export function buildSimulatedFeedback(cv: CV, targetRole: string): ReviewFeedback {
  const report = evaluateCvStrength(cv.data, Boolean(cv.showQr));
  const exp = cv.data.experiences || [];
  const bullets = exp.flatMap((e) => e.bullets.filter((b) => b.trim()));
  const withNumbers = bullets.filter((b) => /\d/.test(b)).length;
  const skills = cv.data.skills.filter((s) => s.name.trim());
  const sections = report.breakdown.map((b, idx) => {
    const ratio = b.max ? b.score / b.max : 0;
    const score = Math.max(1, Math.min(5, Math.round(ratio * 5)));
    let comment = b.tip || 'Phần này đã rõ ràng, giữ nguyên cách trình bày hiện tại.';
    let finalScore = score;
    if (idx === 2 && bullets.length) {
      finalScore = Math.min(score, Math.max(2, Math.round(1 + (4 * withNumbers) / bullets.length)));
      comment = `${withNumbers}/${bullets.length} gạch đầu dòng có số liệu. ${
        withNumbers < bullets.length
          ? 'Bổ sung phạm vi hoặc kết quả đo được (số người, số sản phẩm, % cải thiện) cho các dòng còn lại, chỉ dùng số liệu thật.'
          : 'Các dòng đều có kết quả đo được, rất tốt.'
      }`;
    }
    if (idx === 3) {
      comment = `${skills.length} kỹ năng đang hiển thị. ${
        skills.length < 5
          ? `Nên có 5–8 kỹ năng sát với vị trí ${targetRole || 'ứng tuyển'}.`
          : 'Sắp xếp kỹ năng quan trọng nhất cho vị trí lên đầu.'
      }`;
    }
    return { key: `s${idx + 1}`, title: b.label, score: finalScore, comment };
  });
  const actions = report.breakdown
    .filter((b) => b.tip)
    .slice(0, 3)
    .map((b) => b.tip as string);
  if (!actions.length) actions.push('Đối chiếu từng dòng với tin tuyển dụng và bỏ những dòng không liên quan.');
  return {
    overall: `CV đạt ${report.score}/100 (${report.grade}) cho vị trí ${targetRole || cv.targetRole || 'đã chọn'}. Ưu tiên chỉnh 3 việc dưới đây trước khi nộp.`,
    sections,
    actions,
    expertName: 'Chuyên gia mô phỏng',
    expertTitle: 'Chế độ thử trên thiết bị',
    simulated: true,
    deliveredAt: new Date().toISOString(),
  };
}

/* ------------------------------------------------------------------ */
/* Lỗi & tiện ích                                                       */
/* ------------------------------------------------------------------ */

export class BillingServerUnavailableError extends Error {
  constructor() {
    super(
      'Máy chủ CareerID chưa bật chức năng gói và thanh toán. Quản trị viên cần chạy tệp supabase/billing.sql trên Supabase.',
    );
    this.name = 'BillingServerUnavailableError';
  }
}

function isMissingFunction(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === 'PGRST202' ||
    error.code === '42883' ||
    /could not find the function|schema cache/i.test(error.message || '')
  );
}

function emptyState(): BillingState {
  return {
    subscription: null,
    orders: [],
    reviews: [],
    usage: { month: currentMonthKey(), jdAnalyses: 0 },
    programSeat: null,
  };
}

export interface CreateOrderInput {
  product: ProductCode;
  coupon?: string;
  profileStart?: string;
  review?: {
    cv: CV;
    targetRole: string;
    jobDescription?: string;
    note?: string;
  };
}

export interface BillingBackend {
  readonly kind: 'local' | 'cloud';
  load(): Promise<BillingState>;
  createOrder(input: CreateOrderInput): Promise<{ order: BillingOrder; review?: ReviewOrder }>;
  cancelOrder(orderId: string): Promise<void>;
  requestRefund(orderId: string, reason: string): Promise<void>;
  consumeJdAnalysis(): Promise<number>;
  askFollowUp(reviewId: string, question: string): Promise<void>;
  rateReview(reviewId: string, rating: number, comment: string): Promise<void>;
  joinProgram(code: string): Promise<ProgramSeat>;
  paymentSettings(): Promise<PaymentSettings | null>;
  programReport(code: string): Promise<ProgramReport>;
  /* Chỉ có ở chế độ thử trên thiết bị */
  confirmDemoPayment?(orderId: string): Promise<void>;
  simulateReviewProgress?(reviewId: string): Promise<void>;
  setDemoPlan?(plan: 'basic' | 'plus'): Promise<void>;
}

/* ------------------------------------------------------------------ */
/* Chế độ thử trên thiết bị                                             */
/* ------------------------------------------------------------------ */

const LOCAL_KEY_PREFIX = 'careerid_billing_v1_';
const LOCAL_PROGRAM_REQUESTS_KEY = 'careerid_program_requests_v1';

export const DEMO_PAYMENT_SETTINGS: PaymentSettings = {
  bankBin: '970422',
  bankName: 'MB Bank',
  accountNo: '0000123456789',
  accountName: 'CAREERID DEMO',
};

export const DEMO_PROGRAMS: Array<ProgramSeat & { seats: number }> = [
  {
    code: 'NAU-CNTT-K64',
    name: 'Chương trình hồ sơ số lớp K64 CNTT',
    organization: 'Khoa Công nghệ Thông tin · Trường Đại học Nghệ An',
    endAt: '2027-12-31T23:59:59+07:00',
    seats: 30,
  },
];

function seedDemoState(): BillingState {
  const now = new Date();
  const seat = DEMO_PROGRAMS[0];
  const state = emptyState();
  state.subscription = {
    plan: 'plus',
    source: 'program',
    startAt: new Date(now.getTime() - 20 * 86_400_000).toISOString(),
    endAt: seat.endAt,
    programCode: seat.code,
    programName: seat.name,
  };
  state.programSeat = { code: seat.code, name: seat.name, organization: seat.organization, endAt: seat.endAt };

  const demoCv = cvService.listForOwner(DEMO_ACCOUNT.id)[0];
  if (demoCv) {
    const paidAt = new Date(now.getTime() - 6 * 86_400_000);
    const orderId = generateId('ord');
    const reviewId = generateId('rv');
    state.orders.push({
      id: orderId,
      code: 'CIDDEMO24',
      product: 'cv_review',
      amount: 249_000,
      originalAmount: 249_000,
      status: 'paid',
      method: 'demo',
      createdAt: paidAt.toISOString(),
      paidAt: paidAt.toISOString(),
      reviewId,
    });
    const feedback = buildSimulatedFeedback(demoCv, demoCv.targetRole || 'Travel Experience Designer');
    state.reviews.push({
      id: reviewId,
      code: 'CIDDEMO24',
      orderId,
      cvId: demoCv.id,
      cvTitle: demoCv.title,
      cvSnapshot: structuredClone(demoCv),
      targetRole: demoCv.targetRole || 'Travel Experience Designer',
      note: 'Mình muốn CV gọn trong 1 trang và nổi bật dự án bản đồ City Walk.',
      status: 'delivered',
      createdAt: paidAt.toISOString(),
      paidAt: paidAt.toISOString(),
      dueAt: addWorkingDays(paidAt, REVIEW_SLA_WORKING_DAYS).toISOString(),
      expertName: feedback.expertName,
      feedback: { ...feedback, deliveredAt: new Date(paidAt.getTime() + 2 * 86_400_000).toISOString() },
    });
  }
  return state;
}

class LocalBillingBackend implements BillingBackend {
  readonly kind = 'local' as const;

  constructor(private readonly userId: string) {}

  private get key(): string {
    return `${LOCAL_KEY_PREFIX}${this.userId}`;
  }

  private read(): BillingState {
    const saved = storageService.getItem<BillingState | null>(this.key, null);
    if (saved) {
      const month = currentMonthKey();
      if (!saved.usage || saved.usage.month !== month) saved.usage = { month, jdAnalyses: 0 };
      saved.orders = saved.orders || [];
      saved.reviews = saved.reviews || [];
      return this.expireStale(saved);
    }
    const fresh = this.userId === DEMO_ACCOUNT.id ? seedDemoState() : emptyState();
    this.write(fresh);
    return fresh;
  }

  private write(state: BillingState): void {
    storageService.setItem(this.key, state);
  }

  private expireStale(state: BillingState): BillingState {
    const now = Date.now();
    let changed = false;
    for (const o of state.orders) {
      if (o.status === 'pending' && o.expiresAt && new Date(o.expiresAt).getTime() < now) {
        o.status = 'expired';
        changed = true;
        const r = state.reviews.find((x) => x.orderId === o.id);
        if (r && r.status === 'awaiting_payment') r.status = 'cancelled';
      }
    }
    // Quá hạn bàn giao => hoàn tiền tự động (đặc tả 4.11)
    for (const r of state.reviews) {
      if (isReviewOverdue(r)) {
        r.status = 'refunded';
        const o = state.orders.find((x) => x.id === r.orderId);
        if (o && o.status === 'paid') {
          o.status = 'refunded';
          o.refundReason = 'Quá hạn bàn giao 3 ngày làm việc, hoàn 100% tự động.';
          o.refundedAt = new Date().toISOString();
        }
        changed = true;
      }
    }
    if (changed) this.write(state);
    return state;
  }

  async load(): Promise<BillingState> {
    return this.read();
  }

  async createOrder(input: CreateOrderInput): Promise<{ order: BillingOrder; review?: ReviewOrder }> {
    const state = this.read();
    const quote = quoteOrder(input.product, input.coupon, input.profileStart);
    if (quote.couponError) throw new Error(quote.couponError);
    if (input.product === 'cv_review' && !input.review) throw new Error('Chọn CV cần rà soát.');
    if (quote.coupon && state.orders.some((o) => o.coupon === quote.coupon && ['paid', 'pending'].includes(o.status))) {
      throw new Error('Bạn đã dùng mã giảm giá này rồi.');
    }
    const now = new Date();
    const order: BillingOrder = {
      id: generateId('ord'),
      code: makeOrderCode(),
      product: input.product,
      amount: quote.amount,
      originalAmount: quote.originalAmount,
      coupon: quote.coupon,
      discountNote: quote.discountNote,
      months: quote.months,
      status: 'pending',
      method: quote.amount === 0 ? 'coupon' : 'vietqr',
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + ORDER_PAYMENT_WINDOW_HOURS * 3_600_000).toISOString(),
    };
    let review: ReviewOrder | undefined;
    if (input.review) {
      review = {
        id: generateId('rv'),
        code: order.code,
        orderId: order.id,
        cvId: input.review.cv.id,
        cvTitle: input.review.cv.title,
        cvSnapshot: structuredClone(input.review.cv),
        targetRole: input.review.targetRole.trim(),
        jobDescription: input.review.jobDescription?.trim() || '',
        note: input.review.note?.trim() || '',
        status: 'awaiting_payment',
        createdAt: now.toISOString(),
      };
      order.reviewId = review.id;
      state.reviews.unshift(review);
    }
    state.orders.unshift(order);
    if (order.amount === 0) this.markPaid(state, order);
    this.write(state);
    return { order, review };
  }

  private markPaid(state: BillingState, order: BillingOrder): void {
    const now = new Date();
    order.status = 'paid';
    order.paidAt = now.toISOString();
    if (order.product === 'plus_12m') {
      const active = isSubscriptionActive(state.subscription);
      const startFrom = active && state.subscription ? new Date(state.subscription.endAt) : now;
      state.subscription = {
        plan: 'plus',
        source: order.amount === 0 ? 'coupon' : 'paid',
        startAt: active && state.subscription ? state.subscription.startAt : now.toISOString(),
        endAt: addMonths(startFrom, order.months || 12).toISOString(),
        programCode: null,
        programName: null,
      };
    }
    if (order.product === 'cv_review' && order.reviewId) {
      const r = state.reviews.find((x) => x.id === order.reviewId);
      if (r) {
        r.status = 'paid';
        r.paidAt = now.toISOString();
        r.dueAt = addWorkingDays(now, REVIEW_SLA_WORKING_DAYS).toISOString();
      }
    }
  }

  async confirmDemoPayment(orderId: string): Promise<void> {
    const state = this.read();
    const order = state.orders.find((o) => o.id === orderId);
    if (!order || order.status !== 'pending') throw new Error('Đơn không còn chờ thanh toán.');
    order.method = order.amount === 0 ? 'coupon' : 'demo';
    this.markPaid(state, order);
    this.write(state);
  }

  async cancelOrder(orderId: string): Promise<void> {
    const state = this.read();
    const order = state.orders.find((o) => o.id === orderId);
    if (!order || order.status !== 'pending') throw new Error('Chỉ hủy được đơn đang chờ thanh toán.');
    order.status = 'cancelled';
    const r = state.reviews.find((x) => x.orderId === orderId);
    if (r) r.status = 'cancelled';
    this.write(state);
  }

  async requestRefund(orderId: string, reason: string): Promise<void> {
    const state = this.read();
    const order = state.orders.find((o) => o.id === orderId);
    const review = order ? state.reviews.find((r) => r.orderId === order.id) : undefined;
    if (!order || !canRequestRefund(order, new Date(), review?.status)) {
      throw new Error('Đơn này không đủ điều kiện hoàn tiền (Plus: 7 ngày; Hỗ trợ CV: trước khi chuyên gia bắt đầu).');
    }
    if (reason.trim().length < 5) throw new Error('Ghi ngắn gọn lý do hoàn tiền.');
    order.status = 'refund_requested';
    order.refundReason = reason.trim();
    this.write(state);
  }

  async consumeJdAnalysis(): Promise<number> {
    const state = this.read();
    state.usage.jdAnalyses += 1;
    this.write(state);
    return state.usage.jdAnalyses;
  }

  async askFollowUp(reviewId: string, question: string): Promise<void> {
    const state = this.read();
    const r = state.reviews.find((x) => x.id === reviewId);
    if (!r || r.status !== 'delivered' || !r.feedback) throw new Error('Chỉ hỏi lại sau khi đã nhận góp ý.');
    if (r.followUp) throw new Error('Mỗi lượt được hỏi lại 1 lần.');
    const age = (Date.now() - new Date(r.feedback.deliveredAt).getTime()) / 86_400_000;
    if (age > 7) throw new Error('Đã quá 7 ngày kể từ khi bàn giao.');
    if (question.trim().length < 5) throw new Error('Nhập câu hỏi cụ thể hơn.');
    r.followUp = {
      question: question.trim(),
      askedAt: new Date().toISOString(),
      answer: r.feedback.simulated
        ? 'Chế độ thử: câu trả lời mô phỏng. Hãy ưu tiên các việc trong mục "Việc nên làm ngay" theo thứ tự, mỗi lần sửa xong thì xem lại điểm ở trang Xem trước CV.'
        : null,
      answeredAt: r.feedback.simulated ? new Date().toISOString() : null,
    };
    this.write(state);
  }

  async rateReview(reviewId: string, rating: number, comment: string): Promise<void> {
    const state = this.read();
    const r = state.reviews.find((x) => x.id === reviewId);
    if (!r || r.status !== 'delivered') throw new Error('Chỉ đánh giá được lượt đã bàn giao.');
    r.rating = Math.max(1, Math.min(5, Math.round(rating)));
    r.ratingComment = comment.trim();
    this.write(state);
  }

  async simulateReviewProgress(reviewId: string): Promise<void> {
    const state = this.read();
    const r = state.reviews.find((x) => x.id === reviewId);
    if (!r) throw new Error('Không tìm thấy lượt hỗ trợ.');
    const flow: ReviewOrder['status'][] = ['paid', 'assigned', 'in_review', 'qa', 'delivered'];
    const idx = flow.indexOf(r.status);
    if (idx < 0 || idx === flow.length - 1) return;
    const next = flow[idx + 1];
    r.status = next;
    if (next === 'assigned') r.expertName = 'Chuyên gia mô phỏng';
    if (next === 'delivered') r.feedback = buildSimulatedFeedback(r.cvSnapshot, r.targetRole);
    this.write(state);
  }

  async joinProgram(code: string): Promise<ProgramSeat> {
    const clean = code.trim().toUpperCase();
    const program = DEMO_PROGRAMS.find((p) => p.code === clean);
    if (!program) throw new Error('Mã lớp không đúng. Ở chế độ thử, dùng mã NAU-CNTT-K64.');
    const state = this.read();
    const seat: ProgramSeat = { code: program.code, name: program.name, organization: program.organization, endAt: program.endAt };
    state.programSeat = seat;
    const current = state.subscription;
    if (!isSubscriptionActive(current) || new Date(current!.endAt) < new Date(program.endAt)) {
      state.subscription = {
        plan: 'plus',
        source: 'program',
        startAt: new Date().toISOString(),
        endAt: program.endAt,
        programCode: program.code,
        programName: program.name,
      };
    }
    this.write(state);
    return seat;
  }

  async setDemoPlan(plan: 'basic' | 'plus'): Promise<void> {
    const state = this.read();
    if (plan === 'basic') {
      state.subscription = null;
      state.programSeat = null;
    } else {
      state.subscription = {
        plan: 'plus',
        source: 'demo',
        startAt: new Date().toISOString(),
        endAt: addMonths(new Date(), 12).toISOString(),
      };
    }
    this.write(state);
  }

  async paymentSettings(): Promise<PaymentSettings | null> {
    return DEMO_PAYMENT_SETTINGS;
  }

  async programReport(code: string): Promise<ProgramReport> {
    const program = DEMO_PROGRAMS.find((p) => p.code === code.trim().toUpperCase()) || DEMO_PROGRAMS[0];
    return buildDemoProgramReport(program);
  }
}

/** Báo cáo minh họa cho lớp thí điểm (dữ liệu giả lập, không phải sinh viên thật). */
export function buildDemoProgramReport(program: ProgramSeat & { seats: number }): ProgramReport {
  return {
    code: program.code,
    name: program.name,
    organization: program.organization,
    members: 28,
    seats: program.seats,
    endAt: program.endAt,
    visible: true,
    threshold: 10,
    completedProfilePct: 82,
    avgEntries: 6.4,
    evidencePct: 71,
    verifiedPct: 29,
    cvReadyPct: 64,
    topSkills: [
      { name: 'Làm việc nhóm', count: 24 },
      { name: 'JavaScript', count: 17 },
      { name: 'SQL', count: 14 },
      { name: 'Thuyết trình', count: 13 },
      { name: 'Figma', count: 9 },
      { name: 'Python', count: 8 },
    ],
    entryTypes: [
      { name: 'Học tập', count: 48 },
      { name: 'Dự án', count: 41 },
      { name: 'CLB – Đoàn – Hội', count: 33 },
      { name: 'Cuộc thi', count: 19 },
      { name: 'Chứng chỉ', count: 18 },
      { name: 'Thực tập', count: 9 },
    ],
    readiness: { low: 5, medium: 12, high: 11 },
    simulated: true,
  };
}

/* ------------------------------------------------------------------ */
/* Chế độ trực tuyến (Supabase)                                         */
/* ------------------------------------------------------------------ */

class CloudBillingBackend implements BillingBackend {
  readonly kind = 'cloud' as const;

  private async rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
    const sb = getSupabaseClient();
    if (!sb) throw new Error('Chưa cấu hình máy chủ Supabase.');
    const { data, error } = await sb.rpc(fn, args);
    if (error) {
      if (isMissingFunction(error)) throw new BillingServerUnavailableError();
      throw new Error(translateSupabaseError(error));
    }
    return data as T;
  }

  async load(): Promise<BillingState> {
    const data = await this.rpc<Partial<BillingState> | null>('billing_state');
    const base = emptyState();
    return {
      subscription: data?.subscription ?? null,
      orders: data?.orders ?? [],
      reviews: data?.reviews ?? [],
      usage: data?.usage?.month === base.usage.month ? data.usage : base.usage,
      programSeat: data?.programSeat ?? null,
    };
  }

  async createOrder(input: CreateOrderInput): Promise<{ order: BillingOrder; review?: ReviewOrder }> {
    const review = input.review
      ? {
          cvId: input.review.cv.id,
          cvTitle: input.review.cv.title,
          cvSnapshot: input.review.cv,
          targetRole: input.review.targetRole,
          jobDescription: input.review.jobDescription || '',
          note: input.review.note || '',
        }
      : null;
    return this.rpc('billing_create_order', {
      product: input.product,
      coupon: (input.coupon || '').trim().toUpperCase(),
      review,
    });
  }

  async cancelOrder(orderId: string): Promise<void> {
    await this.rpc('billing_cancel_order', { order_id: orderId });
  }

  async requestRefund(orderId: string, reason: string): Promise<void> {
    await this.rpc('billing_request_refund', { order_id: orderId, reason });
  }

  async consumeJdAnalysis(): Promise<number> {
    return Number(await this.rpc<number>('billing_use_jd'));
  }

  async askFollowUp(reviewId: string, question: string): Promise<void> {
    await this.rpc('review_follow_up', { review_id: reviewId, question });
  }

  async rateReview(reviewId: string, rating: number, comment: string): Promise<void> {
    await this.rpc('review_rate', { review_id: reviewId, rating, comment });
  }

  async joinProgram(code: string): Promise<ProgramSeat> {
    return this.rpc<ProgramSeat>('program_join', { join_code: code.trim().toUpperCase() });
  }

  async paymentSettings(): Promise<PaymentSettings | null> {
    try {
      const data = await this.rpc<PaymentSettings | null>('billing_settings');
      if (data && data.accountNo && data.bankBin) return data;
    } catch {
      // fall through to build-time settings
    }
    const env = import.meta.env;
    const bankBin = String(env.VITE_PAY_BANK_BIN || '').trim();
    const accountNo = String(env.VITE_PAY_ACCOUNT_NO || '').trim();
    if (!bankBin || !accountNo) return null;
    return {
      bankBin,
      accountNo,
      bankName: String(env.VITE_PAY_BANK_NAME || '').trim(),
      accountName: String(env.VITE_PAY_ACCOUNT_NAME || '').trim(),
    };
  }

  async programReport(code: string): Promise<ProgramReport> {
    return this.rpc<ProgramReport>('program_report', { join_code: code.trim().toUpperCase() });
  }
}

export function createBillingBackend(userId: string, authMode: 'local' | 'cloud'): BillingBackend {
  return authMode === 'cloud' ? new CloudBillingBackend() : new LocalBillingBackend(userId);
}

/** Đăng ký Chương trình khoa: ai cũng gửi được, kể cả khi chưa đăng nhập. */
export async function submitProgramRequest(
  input: Omit<ProgramRequest, 'id' | 'createdAt' | 'status'>,
): Promise<'cloud' | 'local'> {
  const sb = getSupabaseClient();
  if (sb) {
    const { error } = await sb.rpc('program_request', { details: input });
    if (!error) return 'cloud';
    if (!isMissingFunction(error)) throw new Error(translateSupabaseError(error));
  }
  const list = storageService.getItem<ProgramRequest[]>(LOCAL_PROGRAM_REQUESTS_KEY, []);
  list.unshift({ ...input, id: generateId('pr'), createdAt: new Date().toISOString(), status: 'new' });
  storageService.setItem(LOCAL_PROGRAM_REQUESTS_KEY, list.slice(0, 50));
  return 'local';
}

/* ------------------------------------------------------------------ */
/* Cổng vận hành: thanh toán, chuyên gia, chương trình                   */
/* ------------------------------------------------------------------ */

export interface StaffOrderRow extends BillingOrder {
  userEmail: string;
  userName: string;
}

export interface StaffReviewRow extends ReviewOrder {
  userName: string;
}

export interface StaffProgramRow {
  code: string;
  name: string;
  organization: string;
  ownerEmail: string;
  seats: number;
  members: number;
  endAt: string;
}

export async function staffBilling<T = unknown>(operation: string, details: Record<string, unknown> = {}): Promise<T> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error('Chưa cấu hình Supabase.');
  const { data, error } = await sb.rpc('staff_billing', { operation, details });
  if (error) {
    if (isMissingFunction(error)) throw new BillingServerUnavailableError();
    throw new Error(translateSupabaseError(error));
  }
  return data as T;
}

export const BILLING_LOCAL_PREFIX = LOCAL_KEY_PREFIX;
export { emptyState as emptyBillingState };
