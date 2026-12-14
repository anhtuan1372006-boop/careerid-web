import type { CV } from './cv';

/** Gói tài khoản cá nhân. Gói "Chương trình khoa" cấp Plus cho từng sinh viên trong lớp. */
export type PlanCode = 'basic' | 'plus';

/** Các sản phẩm có thể đặt mua. */
export type ProductCode = 'plus_12m' | 'cv_review' | 'program_class';

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'cancelled'
  | 'expired'
  | 'refund_requested'
  | 'refunded';

export type PaymentMethod = 'vietqr' | 'demo' | 'coupon' | 'manual';

export interface BillingOrder {
  id: string;
  /** Mã đơn ghi vào nội dung chuyển khoản, ví dụ CID7K2Q9P */
  code: string;
  product: ProductCode;
  /** Số tiền phải trả (đồng), đã gồm VAT nếu có */
  amount: number;
  originalAmount: number;
  coupon?: string | null;
  discountNote?: string | null;
  /** Số tháng Plus được cộng thêm khi đơn thành công (chỉ áp dụng gói Plus) */
  months?: number;
  status: OrderStatus;
  method: PaymentMethod;
  createdAt: string;
  paidAt?: string | null;
  expiresAt?: string | null;
  refundReason?: string | null;
  refundedAt?: string | null;
  /** Đơn hỗ trợ CV gắn với đơn thanh toán này */
  reviewId?: string | null;
}

export interface Subscription {
  plan: PlanCode;
  source: 'paid' | 'program' | 'coupon' | 'demo' | 'gift';
  startAt: string;
  endAt: string;
  programCode?: string | null;
  programName?: string | null;
}

export type ReviewStatus =
  | 'awaiting_payment'
  | 'paid'
  | 'assigned'
  | 'in_review'
  | 'qa'
  | 'delivered'
  | 'refunded'
  | 'cancelled';

export interface ReviewFeedbackSection {
  key: string;
  title: string;
  /** 1–5 */
  score: number;
  comment: string;
}

export interface ReviewFeedback {
  overall: string;
  sections: ReviewFeedbackSection[];
  actions: string[];
  expertName: string;
  expertTitle?: string;
  /** true khi góp ý được tạo ở chế độ thử trên thiết bị (không phải chuyên gia thật) */
  simulated?: boolean;
  deliveredAt: string;
}

export interface ReviewOrder {
  id: string;
  code: string;
  orderId: string;
  cvId: string;
  cvTitle: string;
  /** Bản chụp CV tại thời điểm đặt, chuyên gia chỉ xem bản này */
  cvSnapshot: CV;
  targetRole: string;
  jobDescription?: string;
  note?: string;
  status: ReviewStatus;
  createdAt: string;
  paidAt?: string | null;
  dueAt?: string | null;
  expertName?: string | null;
  feedback?: ReviewFeedback | null;
  followUp?: {
    question: string;
    askedAt: string;
    answer?: string | null;
    answeredAt?: string | null;
  } | null;
  rating?: number | null;
  ratingComment?: string | null;
}

export interface UsageCounters {
  /** YYYY-MM */
  month: string;
  jdAnalyses: number;
}

export interface ProgramSeat {
  code: string;
  name: string;
  organization: string;
  endAt: string;
}

export interface ProgramRequest {
  id: string;
  faculty: string;
  className: string;
  students: number;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  note?: string;
  createdAt: string;
  status: 'new' | 'contacted' | 'contracted';
}

export interface BillingState {
  subscription: Subscription | null;
  orders: BillingOrder[];
  reviews: ReviewOrder[];
  usage: UsageCounters;
  programSeat?: ProgramSeat | null;
}

export interface PaymentSettings {
  bankBin: string;
  bankName: string;
  accountNo: string;
  accountName: string;
}

export interface ProgramReport {
  code: string;
  name: string;
  organization: string;
  members: number;
  seats: number;
  endAt: string;
  /** false khi số thành viên dưới ngưỡng ẩn danh */
  visible: boolean;
  threshold: number;
  completedProfilePct: number;
  avgEntries: number;
  evidencePct: number;
  verifiedPct: number;
  cvReadyPct: number;
  topSkills: Array<{ name: string; count: number }>;
  entryTypes: Array<{ name: string; count: number }>;
  readiness: { low: number; medium: number; high: number };
  simulated?: boolean;
}
