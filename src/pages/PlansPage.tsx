import React from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, Crown, GraduationCap, MessageSquareText, Minus, Sprout } from 'lucide-react';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { PlanPill } from '@/components/billing/BillingBits';
import { PRODUCTS, formatVnd } from '@/config/plans';
import { isSubscriptionActive } from '@/services/billing';
import { useAuthStore } from '@/store/useAuthStore';
import { useBillingStore } from '@/store/useBillingStore';

type Cell = boolean | string;

const COMPARE: Array<{ group: string; rows: Array<[string, Cell, Cell]> }> = [
  {
    group: 'Hồ sơ số',
    rows: [
      ['Mục trải nghiệm, dòng thời gian 3,5–6 năm', 'Không giới hạn', 'Không giới hạn'],
      ['Lưu minh chứng (tự xóa GPS/EXIF, băm SHA-256)', '500 MB', '5 GB'],
      ['Mời giảng viên, quản lý xác nhận', true, true],
      ['Tệp Hồ sơ số (một tệp chứa mọi thứ)', true, true],
      ['Khóa tệp Hồ sơ số bằng mật khẩu AES-256', false, true],
      ['Chọn màu, bỏ dấu "CareerID Basic" trên tệp', false, true],
      ['Xuất toàn bộ dữ liệu ZIP', 'Miễn phí mãi mãi', 'Miễn phí mãi mãi'],
    ],
  },
  {
    group: 'CV',
    rows: [
      ['Phiên bản CV theo vị trí', '2 bản', 'Không giới hạn'],
      ['Mẫu thiết kế', '3 mẫu cơ bản + Trang trắng', 'Toàn bộ mẫu'],
      ['Xuất PDF chữ chọn được, PNG, in', true, true],
      ['CV tiếng Anh', false, true],
      ['Xuất Word (DOCX)', false, true],
      ['Chấm mức khớp JD và tự tổng hợp CV', '3 lượt/tháng', 'Không giới hạn'],
      ['AI rà soát và nâng cấp cả CV một lần bấm', 'Từng dòng', 'Cả CV'],
    ],
  },
  {
    group: 'Chia sẻ',
    rows: [
      ['Link chia sẻ có QR, PIN, hạn dùng', '1 link', 'Không giới hạn'],
      ['Thống kê lượt xem từng link', false, true],
    ],
  },
];

const FAQ = [
  ['Hết hạn Plus thì sao?', 'Mọi CV và hồ sơ đã tạo vẫn xem, sửa và tải được. Bạn chỉ không tạo thêm phiên bản vượt hạn mức Basic và không dùng tính năng Plus.'],
  ['Thanh toán thế nào?', 'Quét VietQR bằng ứng dụng ngân hàng, ghi đúng mã đơn. Hệ thống đối soát và kích hoạt gói, không lưu thông tin thẻ.'],
  ['Có hoàn tiền không?', 'Plus hoàn 100% trong 7 ngày nếu chưa dùng tính năng trả phí. Hỗ trợ CV hoàn 100% tự động nếu quá hạn bàn giao 3 ngày làm việc.'],
  ['Sinh viên năm nhất có ưu đãi?', 'Có. Nhập mã NAMNHAT khi thanh toán để nhận 3 tháng Plus miễn phí. Lớp tham gia Chương trình khoa được Plus cho cả khóa.'],
];

const CellView: React.FC<{ v: Cell }> = ({ v }) =>
  v === true ? (
    <Check className="mx-auto h-5 w-5 text-feedback-goodText" aria-label="Có" />
  ) : v === false ? (
    <Minus className="mx-auto h-5 w-5 text-ink-placeholder" aria-label="Không" />
  ) : (
    <span className="text-[13.5px] font-semibold text-ink">{v}</span>
  );

export const PlansPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const sub = useBillingStore((s) => s.data.subscription);
  const isPlus = Boolean(user) && isSubscriptionActive(sub);

  const plans = [
    {
      key: 'basic',
      icon: Sprout,
      name: 'Basic',
      price: '0 đ',
      unit: 'mãi mãi',
      highlight: false,
      items: [
        'Hồ sơ số không giới hạn mục trải nghiệm',
        'Minh chứng 500 MB, mời xác nhận bên thứ ba',
        'Tệp Hồ sơ số đầy đủ, xuất ZIP miễn phí',
        '2 phiên bản CV, 3 mẫu cơ bản, 1 link QR',
        '3 lượt chấm JD mỗi tháng',
      ],
      cta: user ? (isPlus ? null : { to: '/ho-so', label: 'Đang dùng' }) : { to: '/dang-ky', label: 'Bắt đầu miễn phí' },
    },
    {
      key: 'plus',
      icon: Crown,
      name: 'CareerID Plus',
      price: formatVnd(PRODUCTS.plus_12m.price),
      unit: '/ năm',
      highlight: true,
      items: [
        'Không giới hạn phiên bản CV theo vị trí',
        'Toàn bộ mẫu, CV tiếng Anh, xuất DOCX',
        'Không giới hạn lượt chấm JD, AI cả CV',
        'Link chia sẻ không giới hạn, thống kê lượt xem',
        'Tệp Hồ sơ số khóa mật khẩu, 5 GB minh chứng',
      ],
      cta: user ? { to: '/thanh-toan?goi=plus_12m', label: isPlus ? 'Gia hạn Plus' : 'Nâng cấp Plus' } : { to: '/dang-ky', label: 'Đăng ký để nâng cấp' },
    },
    {
      key: 'review',
      icon: MessageSquareText,
      name: 'Hỗ trợ CV 1-1',
      price: formatVnd(PRODUCTS.cv_review.price),
      unit: '/ lượt',
      highlight: false,
      items: [
        'Chuyên gia tuyển dụng đúng ngành rà soát từng phần',
        'Góp ý chọn lọc minh chứng, cách viết kết quả',
        'Kiểm duyệt chất lượng độc lập trước bàn giao',
        'Bàn giao tối đa 3 ngày làm việc, hỏi lại 1 lần',
        'Hoàn 100% nếu quá hạn',
      ],
      cta: user ? { to: '/ho-tro-cv', label: 'Đặt lượt hỗ trợ' } : { to: '/dang-nhap', label: 'Đăng nhập để đặt' },
    },
    {
      key: 'program',
      icon: GraduationCap,
      name: 'Chương trình khoa',
      price: '7,9 triệu đ',
      unit: '/ lớp 30 SV',
      highlight: false,
      items: [
        'Gói Plus cho toàn bộ 30 sinh viên',
        'Buổi hướng dẫn thực hành hồ sơ số tại lớp',
        'Phát chứng nhận điện tử Mức 3 cho sinh viên',
        'Báo cáo tiến độ, kỹ năng tổng hợp ẩn danh',
        'Ngưỡng ẩn danh từ 10 sinh viên',
      ],
      cta: { to: '/chuong-trinh-khoa', label: 'Đăng ký cho lớp' },
    },
  ];

  return (
    <>
      <PageMeta title="Gói dịch vụ – CareerID" description="So sánh gói Basic miễn phí, CareerID Plus 99.000 đ/năm, Hỗ trợ CV 1-1 và Chương trình khoa." />
      <div className="relative min-h-[calc(100vh-60px)] pb-16">
        <HeroBand variant="thin" />
        <div className="relative z-10 mx-auto max-w-[1240px] space-y-10 px-4 pt-8 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-mint-active px-4 py-1 text-[13px] font-bold text-ink-forest">
              Miễn phí để bắt đầu · Hết hạn không khóa dữ liệu
            </span>
            <h1 className="mt-2.5 text-[34px] font-extrabold text-ink-deep sm:text-[46px]">Gói dịch vụ CareerID</h1>
            <p className="mt-2 text-[15.5px] text-ink-body">
              Tích lũy hồ sơ luôn miễn phí. Nâng cấp khi bạn cần nhiều CV theo vị trí, tiếng Anh, DOCX hoặc góp ý từ chuyên gia.
              Giá áp dụng cho giai đoạn thử nghiệm tại Trường Đại học Nghệ An.
            </p>
            {user && (
              <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-paper-border bg-white px-3 py-1 text-[13.5px] font-semibold text-ink-body">
                Bạn đang dùng <PlanPill plus={isPlus} />
                <Link to="/goi-cua-toi" className="font-bold text-[#C2410C] underline">Quản lý gói</Link>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan) => (
              <article
                key={plan.key}
                className={`flex flex-col justify-between gap-5 rounded-[22px] border p-6 shadow-card-sm ${
                  plan.highlight ? 'border-brand-orange bg-gradient-to-b from-[#FFF5EC] to-white ring-2 ring-brand-orange/25' : 'border-paper-border bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-[12px] ${plan.highlight ? 'bg-gradient-to-br from-[#F26A1B] to-[#EB530D] text-white' : 'bg-mint-active text-ink-forest'}`}>
                      <plan.icon className="h-5 w-5" />
                    </span>
                    {plan.highlight && (
                      <span className="rounded-full bg-brand-orange px-3 py-0.5 text-[11.5px] font-bold text-white">Phổ biến cho sinh viên</span>
                    )}
                  </div>
                  <h2 className="mt-3 text-[22px] font-extrabold text-ink-deep">{plan.name}</h2>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-[26px] font-extrabold text-[#C2410C]">{plan.price}</span>
                    <span className="text-[13.5px] font-semibold text-ink-muted">{plan.unit}</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-[14px] text-ink-body">
                    {plan.items.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink-forest" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                {plan.cta ? (
                  <Link to={plan.cta.to} className={plan.highlight ? 'btn-primary h-[46px] w-full text-[15px]' : 'btn-outline-ink h-[46px] w-full text-[15px]'}>
                    {plan.cta.label}
                  </Link>
                ) : (
                  <span className="btn-outline-ink h-[46px] w-full cursor-default text-[15px] opacity-60">Đã bao gồm trong Plus</span>
                )}
              </article>
            ))}
          </div>

          <section className="career-card overflow-hidden">
            <div className="border-b border-paper-border px-6 py-4">
              <h2 className="text-[22px] font-extrabold text-ink-deep">So sánh chi tiết Basic và Plus</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[14px]">
                <thead>
                  <tr className="bg-paper-deep/50 text-[13px] uppercase tracking-wider text-ink-muted">
                    <th className="px-6 py-3">Tính năng</th>
                    <th className="w-[200px] px-4 py-3 text-center">Basic · 0 đ</th>
                    <th className="w-[200px] px-4 py-3 text-center text-[#C2410C]">Plus · 99.000 đ/năm</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARE.map((g) => (
                    <React.Fragment key={g.group}>
                      <tr>
                        <td colSpan={3} className="px-6 pb-1 pt-4 text-[12.5px] font-extrabold uppercase tracking-wider text-ink-forest">{g.group}</td>
                      </tr>
                      {g.rows.map(([label, basic, plus]) => (
                        <tr key={label} className="border-b border-paper-border/70">
                          <td className="px-6 py-2.5 text-ink-body">{label}</td>
                          <td className="px-4 py-2.5 text-center"><CellView v={basic} /></td>
                          <td className="bg-[#FFF8F1] px-4 py-2.5 text-center"><CellView v={plus} /></td>
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {FAQ.map(([q, a]) => (
              <div key={q} className="career-card p-5">
                <h3 className="text-[16.5px] font-extrabold text-ink-deep">{q}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-body">{a}</p>
              </div>
            ))}
          </section>
          <p className="text-center text-[12.5px] text-ink-muted">
            Giá là giá thử nghiệm, đã gồm thuế (nếu có). CareerID không môi giới việc làm và không cam kết kết quả tuyển dụng.
          </p>
        </div>
      </div>
    </>
  );
};
