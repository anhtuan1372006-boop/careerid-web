import type { TemplateId } from '@/types/cv';
import type { PlanCode, ProductCode } from '@/types/billing';

/**
 * Bảng gói theo đặc tả mô hình vận hành CareerID (mục 10.1, giá giả định thử nghiệm 90 ngày).
 * Hết hạn Plus không bao giờ khóa dữ liệu: CV đã tạo vẫn xem, sửa và tải được.
 */
export interface PlanLimits {
  cvVersions: number;
  shareLinks: number;
  storageMb: number;
  jdAnalysesPerMonth: number;
  templates: 'basic' | 'all';
  englishCv: boolean;
  docxExport: boolean;
  viewStats: boolean;
  passportSeal: boolean;
  passportThemes: boolean;
  passportNoStamp: boolean;
  aiPolishFull: boolean;
}

export const PLAN_LIMITS: Record<PlanCode, PlanLimits> = {
  basic: {
    cvVersions: 2,
    shareLinks: 1,
    storageMb: 500,
    jdAnalysesPerMonth: 3,
    templates: 'basic',
    englishCv: false,
    docxExport: false,
    viewStats: false,
    passportSeal: false,
    passportThemes: false,
    passportNoStamp: false,
    aiPolishFull: false,
  },
  plus: {
    cvVersions: Number.POSITIVE_INFINITY,
    shareLinks: Number.POSITIVE_INFINITY,
    storageMb: 5120,
    jdAnalysesPerMonth: Number.POSITIVE_INFINITY,
    templates: 'all',
    englishCv: true,
    docxExport: true,
    viewStats: true,
    passportSeal: true,
    passportThemes: true,
    passportNoStamp: true,
    aiPolishFull: true,
  },
};

/** 3 mẫu cơ bản của gói Basic (mẫu trang trắng luôn miễn phí). */
export const BASIC_TEMPLATE_IDS: TemplateId[] = ['hanh-trinh', 'toi-gian', 'phan-tich', 'trang-trang'];

export function isPlusTemplate(id: TemplateId): boolean {
  return !BASIC_TEMPLATE_IDS.includes(id);
}

export interface ProductInfo {
  code: ProductCode;
  name: string;
  shortName: string;
  price: number;
  unit: string;
  months?: number;
  description: string;
}

export const PRODUCTS: Record<ProductCode, ProductInfo> = {
  plus_12m: {
    code: 'plus_12m',
    name: 'CareerID Plus 12 tháng',
    shortName: 'CareerID Plus',
    price: 99_000,
    unit: '/ năm',
    months: 12,
    description: 'Không giới hạn CV theo vị trí, toàn bộ mẫu, CV tiếng Anh, DOCX, AI đầy đủ, 5 GB.',
  },
  cv_review: {
    code: 'cv_review',
    name: 'Hỗ trợ CV 1-1 (1 lượt)',
    shortName: 'Hỗ trợ CV',
    price: 249_000,
    unit: '/ lượt',
    description: 'Chuyên gia đúng ngành rà soát CV theo vị trí, bàn giao tối đa 3 ngày làm việc.',
  },
  program_class: {
    code: 'program_class',
    name: 'Chương trình khoa (lớp 30 sinh viên)',
    shortName: 'Chương trình khoa',
    price: 7_900_000,
    unit: '/ lớp 30 SV',
    description: 'Plus cho cả lớp, buổi hướng dẫn, theo dõi tiến độ, báo cáo tổng hợp ẩn danh.',
  },
};

export interface CouponRule {
  code: string;
  product: ProductCode | 'any';
  percent: number;
  /** Ghi đè số tháng Plus (ví dụ 3 tháng miễn phí cho năm nhất) */
  months?: number;
  note: string;
  /** Chỉ áp dụng khi hồ sơ là sinh viên năm nhất (bắt đầu học trong 12 tháng gần nhất) */
  firstYearOnly?: boolean;
}

/** Mã giảm giá mặc định. Bản trực tuyến kiểm tra lại mã trên máy chủ (bảng billing_coupons). */
export const COUPONS: CouponRule[] = [
  {
    code: 'NAMNHAT',
    product: 'plus_12m',
    percent: 100,
    months: 3,
    firstYearOnly: true,
    note: 'Ưu đãi sinh viên năm nhất: 3 tháng Plus miễn phí',
  },
  { code: 'CLB20', product: 'plus_12m', percent: 20, note: 'Ưu đãi câu lạc bộ đối tác: giảm 20%' },
  { code: 'DAISU30', product: 'plus_12m', percent: 30, note: 'Ưu đãi đại sứ CareerID: giảm 30%' },
  { code: 'HOTROCV10', product: 'cv_review', percent: 10, note: 'Giảm 10% lượt Hỗ trợ CV đầu tiên' },
];

export function findCoupon(code: string, product: ProductCode): CouponRule | null {
  const clean = code.trim().toUpperCase();
  if (!clean) return null;
  return COUPONS.find((c) => c.code === clean && (c.product === 'any' || c.product === product)) || null;
}

export const REVIEW_SLA_WORKING_DAYS = 3;
export const REFUND_WINDOW_DAYS = 7;
export const ORDER_PAYMENT_WINDOW_HOURS = 48;
export const PROGRAM_ANONYMITY_THRESHOLD = 10;

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(amount))} đ`;
}

export type GatedFeature =
  | 'cv_versions'
  | 'template'
  | 'english'
  | 'docx'
  | 'jd'
  | 'share_links'
  | 'view_stats'
  | 'storage'
  | 'passport_seal'
  | 'passport_theme'
  | 'ai_polish';

export const FEATURE_COPY: Record<GatedFeature, { title: string; body: string }> = {
  cv_versions: {
    title: 'Bạn đã dùng hết 2 phiên bản CV của gói Basic',
    body: 'CareerID Plus mở không giới hạn phiên bản CV theo từng vị trí ứng tuyển. Các CV đã tạo vẫn được giữ nguyên.',
  },
  template: {
    title: 'Mẫu này thuộc gói CareerID Plus',
    body: 'Gói Basic có 3 mẫu cơ bản (Hành trình, Tối giản, Phân tích) và Trang trắng. Plus mở toàn bộ mẫu thiết kế.',
  },
  english: {
    title: 'CV tiếng Anh thuộc gói CareerID Plus',
    body: 'Nâng cấp để tạo bản CV tiếng Anh cho các vị trí doanh nghiệp nước ngoài, giữ nguyên dữ liệu đã nhập.',
  },
  docx: {
    title: 'Xuất Word (DOCX) thuộc gói CareerID Plus',
    body: 'Bản DOCX giúp bạn nộp CV qua cổng tuyển dụng yêu cầu tệp Word. PDF vẫn luôn miễn phí.',
  },
  jd: {
    title: 'Bạn đã dùng hết 3 lượt phân tích JD tháng này',
    body: 'CareerID Plus mở không giới hạn lượt chấm mức khớp JD và tự tổng hợp CV theo vị trí.',
  },
  share_links: {
    title: 'Gói Basic có 1 liên kết chia sẻ đang hoạt động',
    body: 'Thu hồi liên kết cũ hoặc nâng cấp Plus để tạo không giới hạn liên kết cho từng nhà tuyển dụng.',
  },
  view_stats: {
    title: 'Thống kê lượt xem thuộc gói CareerID Plus',
    body: 'Biết nhà tuyển dụng đã mở hồ sơ bao nhiêu lần trên từng liên kết.',
  },
  storage: {
    title: 'Đã đạt giới hạn 500 MB minh chứng của gói Basic',
    body: 'CareerID Plus nâng dung lượng lưu minh chứng lên 5 GB.',
  },
  passport_seal: {
    title: 'Khóa mật khẩu tệp Hồ sơ số thuộc gói Plus',
    body: 'Tệp được mã hóa AES-256, chỉ người có mật khẩu mới mở được, phù hợp gửi qua email.',
  },
  passport_theme: {
    title: 'Tùy chọn giao diện tệp Hồ sơ số thuộc gói Plus',
    body: 'Chọn màu chủ đạo và bỏ dấu "Tạo với CareerID Basic" trên tệp.',
  },
  ai_polish: {
    title: 'AI nâng cấp toàn bộ CV thuộc gói Plus',
    body: 'Gói Basic vẫn dùng được gợi ý viết lại từng dòng. Plus mở rà soát và nâng cấp cả CV trong một lần bấm.',
  },
};
