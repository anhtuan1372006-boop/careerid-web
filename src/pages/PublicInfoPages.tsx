import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Award,
  CheckCircle2,
  ExternalLink,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '@/assets';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { buildPublicRouteUrl } from '@/config/env';
import { TrustBadge } from '@/cv-templates/CvHelpers';
import { supabaseService } from '@/services/supabase';

/**
 * Sample Public Recruiter Profile (/ho-so-mau) showing exactly what recruiters see when scanning QR
 */
export const SampleProfilePage: React.FC = () => {
  const [qrImg, setQrImg] = useState('');

  useEffect(() => {
    QRCode.toDataURL(buildPublicRouteUrl('/ho-so-mau'), {
      width: 240,
      margin: 2,
      color: { dark: '#062E24', light: '#FFFFFF' },
    })
      .then(setQrImg)
      .catch(() => {});
  }, []);

  return (
    <>
      <PageMeta title="Hồ sơ công khai mẫu có QR – CareerID" />
      <div className="relative min-h-[calc(100vh-60px)] pb-16">
        <HeroBand variant="thin" />
        <div className="relative z-10 mx-auto max-w-[980px] px-4 pt-8 sm:px-6 space-y-6">
          <header className="career-card p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 justify-between">
            <div className="flex items-center gap-5">
              <img
                src={ASSETS.ngaHoAvatar}
                alt="Nga Ho"
                className="h-24 w-24 rounded-[20px] object-cover ring-4 ring-mint-active"
              />
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-active px-3 py-0.5 text-[12px] font-extrabold text-ink-forest">
                  Hồ sơ minh họa · Giao diện Nhà tuyển dụng đọc trong 30 giây
                </span>
                <h1 className="mt-1.5 text-[32px] sm:text-[40px] font-extrabold text-ink-deep">
                  Nga Ho
                </h1>
                <p className="text-[15.5px] font-semibold text-[#C2410C]">
                  Travel Experience Designer · ĐH Khoa học Xã hội & Nhân văn
                </p>
              </div>
            </div>
            {qrImg && (
              <div className="flex flex-col items-center rounded-[16px] border border-paper-border bg-white p-2.5 shadow-sm">
                <img src={qrImg} alt="Mã QR hồ sơ mẫu" className="h-[104px] w-[104px]" />
                <span className="mt-1 text-[11px] font-bold text-ink-forest">Quét để mở trên điện thoại</span>
              </div>
            )}
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <article className="career-card p-6 space-y-3">
              <TrustBadge level={2} suffix="Email tổ chức" size="md" />
              <h2 className="text-[21px] font-extrabold text-ink-deep">City Walk Chợ Lớn</h2>
              <p className="text-[14.5px] font-semibold text-ink-body">
                Harbor Atlas · Travel Experience Designer · 2023–2025
              </p>
              <p className="text-[14.5px] leading-relaxed text-ink-body">
                Thiết kế 9 tuyến đi bộ tự túc khám phá di sản – ẩm thực Chợ Lớn, nâng mức độ hài
                lòng khách quốc tế lên 4,9/5 từ 120 phản hồi thực tế.
              </p>
              <details className="rounded-[12px] border border-mint-line/60 bg-[#F4FCF9] p-3">
                <summary className="cursor-pointer text-[14px] font-bold text-ink-forest">
                  Xem minh chứng & thông tin người xác nhận
                </summary>
                <img
                  src={ASSETS.citywalkMap}
                  alt="Bản đồ dự án City Walk Chợ Lớn"
                  className="mt-3 h-[160px] w-full rounded-[10px] object-cover"
                />
                <p className="mt-2 text-[12.5px] text-ink-forest">
                  <strong>Người xác nhận:</strong> Lê Hoàng Nam · Quản lý Sản phẩm Harbor Atlas
                  (nam.le@harboratlas.vn) · 15/06/2025
                </p>
              </details>
            </article>

            <article className="career-card p-6 space-y-3">
              <TrustBadge level={3} size="md" />
              <h2 className="text-[21px] font-extrabold text-ink-deep">
                Giải Nhất Ý tưởng Du lịch Bền vững
              </h2>
              <p className="text-[14.5px] font-semibold text-ink-body">
                Khoa Du lịch · ĐH KHXH&NV · 2023
              </p>
              <p className="text-[14.5px] leading-relaxed text-ink-body">
                Chứng nhận điện tử do đối tác đã xác minh phát hành thẳng vào hồ sơ sinh viên (nội
                dung chính được khóa chống chỉnh sửa).
              </p>
              <div className="rounded-[12px] border border-brand-orange/30 bg-brand-peachSoft p-3 text-[13px] text-ink">
                <strong>Mã tra cứu chứng nhận:</strong> Hỗ trợ kiểm tra công khai tại{' '}
                <Link to="/tra-cuu" className="font-bold text-[#C2410C] underline">
                  Trang tra cứu chứng nhận
                </Link>
                .
              </div>
            </article>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-paper-border bg-white p-6">
            <div>
              <h2 className="text-[20px] font-extrabold text-ink-deep">
                Muốn sở hữu trang hồ sơ số có mã QR như thế này?
              </h2>
              <p className="text-[14.5px] text-ink-body">
                Mở bản CV mẫu Hành trình hoặc bắt đầu tích lũy hồ sơ miễn phí ngay hôm nay.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/mau-cv/hanh-trinh" className="btn-outline-ink h-[44px] px-5 text-[15px]">
                <ExternalLink className="h-4 w-4" /> Xem CV Hành trình
              </Link>
              <Link to="/dang-ky" className="btn-primary h-[44px] px-6 text-[15.5px]">
                Tạo Hồ sơ số miễn phí
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

/**
 * Public Certificate Verification Lookup (/tra-cuu) connected live to Supabase RPC lookup_credential
 */
export const CredentialLookupPage: React.FC = () => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    found: boolean;
    organization?: string;
    title?: string;
    award?: string;
    issued?: string;
    status?: string;
    error?: string;
  } | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await supabaseService.lookupCredential(code.trim());
      if (!data) {
        setResult({ found: false });
      } else {
        setResult({ found: true, ...data });
      }
    } catch (err) {
      setResult({
        found: false,
        error: err instanceof Error ? err.message : 'Mã chứng nhận không hợp lệ.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageMeta title="Tra cứu mã chứng nhận đối tác – CareerID" />
      <div className="relative min-h-[calc(100vh-60px)] pb-16">
        <HeroBand variant="thin" />
        <div className="relative z-10 mx-auto max-w-[720px] px-4 pt-10 sm:px-6 space-y-6">
          <div className="text-center">
            <Award className="mx-auto h-12 w-12 text-brand-orange" />
            <h1 className="mt-2 text-[32px] sm:text-[42px] font-extrabold text-ink-deep">
              Tra cứu chứng nhận CareerID
            </h1>
            <p className="mt-1.5 text-[15.5px] text-ink-body">
              Nhập mã UUID in trên chứng nhận để kiểm tra trực tiếp tính hợp lệ từ tổ chức phát hành.
            </p>
          </div>

          <form onSubmit={handleLookup} className="career-card p-6 sm:p-8 space-y-4">
            <label className="block text-[15px] font-bold text-ink">Mã chứng nhận (UUID)</label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Ví dụ: 550e8400-e29b-41d4-a716-446655440000"
                className="career-input h-[48px] flex-1 font-mono text-[14.5px]"
              />
              <button type="submit" disabled={loading} className="btn-primary h-[48px] px-6 text-[16px]">
                <Search className="h-4 w-4" />
                <span>{loading ? 'Đang tra cứu…' : 'Tra cứu'}</span>
              </button>
            </div>

            {result && (
              <div
                role="status"
                className={`mt-4 rounded-[16px] border p-5 ${
                  result.found && result.status === 'claimed'
                    ? 'border-mint-line bg-[#EEFBF7]'
                    : 'border-feedback-badText/30 bg-feedback-badBg'
                }`}
              >
                {result.found ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-extrabold text-[17px]">
                      {result.status === 'claimed' ? (
                        <>
                          <CheckCircle2 className="h-5 w-5 text-ink-forest" />
                          <span className="text-ink-forest">Chứng nhận hợp lệ · Đối tác đã xác minh</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-5 w-5 text-feedback-badText" />
                          <span className="text-feedback-badText">Chứng nhận đã bị tổ chức thu hồi</span>
                        </>
                      )}
                    </div>
                    <p className="text-[15px] font-bold text-ink">{result.title}</p>
                    <p className="text-[14.5px] text-ink-body">
                      Đơn vị phát hành: <strong>{result.organization}</strong> · Thành tích:{' '}
                      <strong>{result.award}</strong>
                    </p>
                    {result.issued && (
                      <p className="text-[13px] text-ink-muted">
                        Ngày cấp: {new Date(result.issued).toLocaleDateString('vi-VN')}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-[15px] font-bold text-feedback-badText">
                    <XCircle className="h-5 w-5 shrink-0" />
                    <span>{result.error || 'Không tìm thấy chứng nhận hợp lệ với mã này.'}</span>
                  </div>
                )}
              </div>
            )}
          </form>
        </div>
      </div>
    </>
  );
};

/**
 * Trust Process, Anti-Fraud & Pricing/Legal static pages (L-01, L-02, S-11)
 */
export const ProcessTrustPage: React.FC = () => (
  <>
    <PageMeta title="Quy trình Hồ sơ số & Mức tin cậy – CareerID" />
    <div className="relative min-h-[calc(100vh-60px)] pb-16">
      <HeroBand variant="thin" />
      <div className="relative z-10 mx-auto max-w-[1120px] px-4 pt-8 sm:px-6 space-y-8">
        <div className="career-card p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 items-center">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-active px-3.5 py-1 text-[13px] font-extrabold text-ink-forest">
              <ShieldCheck className="h-4 w-4" /> Minh bạch mức tin cậy · Không hứa suông
            </span>
            <h1 className="text-[32px] sm:text-[44px] font-extrabold leading-tight text-ink-deep">
              Mỗi học kỳ, thêm một trang có minh chứng.
            </h1>
            <p className="text-[16px] leading-relaxed text-ink-body">
              CareerID không hứa “100% mọi dòng CV đều đúng”, mà cho nhà tuyển dụng thấy rõ từng dòng
              là <strong>Tự khai</strong>, <strong>Có minh chứng</strong>,{' '}
              <strong>Đã xác nhận</strong> hay <strong>Đối tác cấp</strong> — cùng cơ chế mất nhãn
              tự động nếu nội dung bị sửa sau khi xác nhận.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/dang-ky" className="btn-primary h-[46px] px-6 text-[15.5px]">
                Bắt đầu Hồ sơ số miễn phí
              </Link>
              <Link to="/ho-so-mau" className="btn-outline-ink h-[46px] px-5 text-[15px] bg-white">
                Xem hồ sơ mẫu có QR
              </Link>
            </div>
          </div>
          <img
            src={ASSETS.guideHero}
            alt="Hồ sơ nghề nghiệp số CareerID"
            className="w-full rounded-[18px] object-cover shadow-card-sm"
          />
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              level: 0 as const,
              title: 'Mức 0 · Tự khai',
              body: 'Mục chưa có minh chứng đính kèm, hoặc tệp tải lên có điểm rủi ro cao đang chờ kiểm duyệt.',
            },
            {
              level: 1 as const,
              title: 'Mức 1 · Có minh chứng',
              body: 'Có ảnh, PDF hoặc link HTTPS hợp lệ; đã xóa GPS/EXIF, băm SHA-256 và kiểm tra trùng lặp tự động.',
            },
            {
              level: 2 as const,
              title: 'Mức 2 · Đã xác nhận',
              body: 'Người phụ trách xác nhận độc lập qua email. Phân biệt rõ Email tổ chức vs Email cá nhân; sửa nội dung chính sẽ tự mất nhãn.',
            },
            {
              level: 3 as const,
              title: 'Mức 3 · Đối tác cấp',
              body: 'Khoa, Trường, CLB hoặc Doanh nghiệp đã xác minh phát hành trực tiếp kèm mã UUID tra cứu công khai.',
            },
          ].map((c) => (
            <div key={c.level} className="career-card p-5 space-y-3">
              <TrustBadge level={c.level} size="md" />
              <h2 className="text-[17px] font-extrabold text-ink-deep">{c.title}</h2>
              <p className="text-[14px] leading-relaxed text-ink-body">{c.body}</p>
            </div>
          ))}
        </section>

        <section className="career-card p-7 space-y-4">
          <h2 className="text-[24px] font-extrabold text-ink-deep">
            Nguyên tắc cốt lõi bắt buộc của CareerID
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[14.5px] text-ink-body">
            <div className="rounded-[14px] bg-paper p-4 border border-paper-border">
              <strong className="text-ink-deep">1. Người học làm chủ dữ liệu:</strong> Không thu
              CCCD; mặc định riêng tư; xuất ZIP toàn bộ dữ liệu và xóa tài khoản bất cứ lúc nào.
            </div>
            <div className="rounded-[14px] bg-paper p-4 border border-paper-border">
              <strong className="text-ink-deep">2. Quy tắc vàng chống giả mạo:</strong> Không ai — kể
              cả quản trị viên — được tự gắn nhãn “Đã xác nhận”. Mọi thay đổi đều ghi vào nhật ký nối
              chuỗi băm SHA-256.
            </div>
            <div className="rounded-[14px] bg-paper p-4 border border-paper-border">
              <strong className="text-ink-deep">3. AI minh bạch theo Luật 134/2025:</strong> AI chỉ
              gợi ý từ dữ liệu có sẵn, tuyệt đối không bịa số liệu hay tự sửa CV; người học luôn duyệt
              cuối.
            </div>
            <div className="rounded-[14px] bg-paper p-4 border border-paper-border">
              <strong className="text-ink-deep">4. Không khóa dữ liệu:</strong> Tài khoản dùng trọn
              đời từ năm nhất tới khi đi làm; hết hạn gói Plus không bao giờ khóa hồ sơ hay CV đã tạo.
            </div>
          </div>
        </section>
      </div>
    </div>
  </>
);

export const PlansPage: React.FC = () => (
  <>
    <PageMeta title="Gói dịch vụ – CareerID" />
    <div className="relative min-h-[calc(100vh-60px)] pb-16">
      <HeroBand variant="thin" />
      <div className="relative z-10 mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-block rounded-full bg-mint-active px-4 py-1 text-[13px] font-bold text-ink-forest">
            Miễn phí để bắt đầu · Hết hạn không khóa dữ liệu
          </span>
          <h1 className="mt-2.5 text-[34px] sm:text-[46px] font-extrabold text-ink-deep">
            Gói dịch vụ CareerID
          </h1>
          <p className="mt-2 text-[15.5px] text-ink-body">
            Mức giá dự kiến cho giai đoạn thử nghiệm 90 ngày tại Trường Đại học Nghệ An. Hiện toàn bộ
            tính năng nền tảng đang mở miễn phí cho sinh viên trải nghiệm.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              name: 'Basic',
              price: '0 đ',
              highlight: false,
              items: [
                'Hồ sơ số không giới hạn mục trải nghiệm',
                'Dòng thời gian linh hoạt 3,5–6 năm',
                'Lưu trữ minh chứng 500 MB + xóa GPS/EXIF',
                'Mời xác nhận bên thứ ba',
                '2 phiên bản CV, mẫu cơ bản, 1 link chia sẻ QR',
                'Xuất toàn bộ dữ liệu ZIP miễn phí mãi mãi',
              ],
            },
            {
              name: 'CareerID Plus',
              price: '99.000 đ / năm',
              highlight: true,
              items: [
                'Không giới hạn phiên bản CV theo vị trí',
                'Toàn bộ 7+ mẫu thiết kế & CV tiếng Anh',
                'Tự tổng hợp CV theo JD & chấm mức khớp đầy đủ',
                'Không giới hạn link chia sẻ PIN + thống kê xem',
                '5 GB lưu trữ minh chứng + Portfolio QR',
                'Hết hạn không bao giờ khóa dữ liệu đã tạo',
              ],
            },
            {
              name: 'Hỗ trợ CV 1-1',
              price: '249.000 đ / lượt',
              highlight: false,
              items: [
                'Chuyên gia tuyển dụng đúng ngành rà soát từng dòng',
                'Góp ý chọn lọc minh chứng & cách viết kết quả',
                'Kiểm duyệt chất lượng độc lập trước bàn giao',
                'Bàn giao tối đa 3 ngày làm việc',
                'Hỏi lại 1 lần trong 7 ngày · Hoàn 100% nếu quá hạn',
              ],
            },
            {
              name: 'Chương trình Khoa',
              price: '7,9 triệu đ / lớp 30 SV',
              highlight: false,
              items: [
                'Gói CareerID Plus cho toàn bộ 30 sinh viên',
                'Buổi hướng dẫn thực hành hồ sơ số ngay tại lớp',
                'Phát chứng nhận điện tử Mức 3 cho sinh viên',
                'Báo cáo tiến độ & bản đồ kỹ năng tổng hợp ẩn danh',
                'Tuân thủ ngưỡng ẩn danh ≥ 10 sinh viên',
              ],
            },
          ].map((plan) => (
            <article
              key={plan.name}
              className={`rounded-[22px] border p-6 flex flex-col justify-between gap-5 shadow-card-sm ${
                plan.highlight
                  ? 'border-brand-orange bg-gradient-to-b from-[#FFF5EC] to-white ring-2 ring-brand-orange/25'
                  : 'border-paper-border bg-white'
              }`}
            >
              <div>
                {plan.highlight && (
                  <span className="inline-block rounded-full bg-brand-orange px-3 py-0.5 text-[11.5px] font-bold text-white mb-2">
                    Phổ biến cho sinh viên
                  </span>
                )}
                <h2 className="text-[22px] font-extrabold text-ink-deep">{plan.name}</h2>
                <div className="mt-1.5 text-[24px] font-extrabold text-[#C2410C]">{plan.price}</div>
                <ul className="mt-4 space-y-2 text-[14px] text-ink-body">
                  {plan.items.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink-forest" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                to="/dang-ky"
                className={
                  plan.highlight
                    ? 'btn-primary h-[44px] w-full text-[15px]'
                    : 'btn-outline-ink h-[44px] w-full text-[15px]'
                }
              >
                Bắt đầu miễn phí
              </Link>
            </article>
          ))}
        </div>
      </div>
    </div>
  </>
);

export const LegalPage: React.FC = () => (
  <>
    <PageMeta title="Pháp lý, Bảo mật & Quyền dữ liệu – CareerID" />
    <div className="relative min-h-[calc(100vh-60px)] pb-16">
      <HeroBand variant="thin" />
      <div className="relative z-10 mx-auto max-w-[920px] px-4 pt-8 sm:px-6">
        <article className="career-card p-7 sm:p-10 space-y-6 text-[15.5px] leading-relaxed text-ink-body">
          <div>
            <span className="text-[13px] font-extrabold uppercase tracking-wider text-ink-forest">
              Cập nhật theo Luật 91/2025/QH15 & Luật AI 134/2025/QH15
            </span>
            <h1 className="mt-1 text-[32px] sm:text-[42px] font-extrabold text-ink-deep">
              Điều khoản sử dụng & Chính sách bảo vệ dữ liệu cá nhân
            </h1>
          </div>

          <section className="space-y-2">
            <h2 className="text-[21px] font-extrabold text-ink-deep">1. Phạm vi dịch vụ & Nguyên tắc</h2>
            <p>
              CareerID là nền tảng hỗ trợ sinh viên và người đi làm xây dựng hồ sơ nghề nghiệp số có
              minh chứng và xuất CV PDF/QR. CareerID <strong>không môi giới việc làm</strong>, không
              cam kết kết quả trúng tuyển và không bán dữ liệu cá nhân. Dịch vụ dành cho người từ 16
              tuổi trở lên.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-[21px] font-extrabold text-ink-deep">
              2. Bảo vệ dữ liệu cá nhân (Luật 91/2025/QH15 & NĐ 356/2025/NĐ-CP)
            </h2>
            <p>
              CareerID áp dụng nguyên tắc tối thiểu hóa dữ liệu: không thu thập CCCD, không yêu cầu
              thông tin nhạy cảm về sức khỏe, tôn giáo hay chính trị. Dữ liệu trực tuyến được lưu trên
              PostgreSQL / Supabase vùng Singapore có phân quyền từng hàng dữ liệu (Row Level
              Security). Dữ liệu cục bộ lưu riêng trong trình duyệt của bạn.
            </p>
            <p>
              Bạn có đầy đủ quyền xem, sửa, rút đồng ý, xuất toàn bộ dữ liệu dạng ZIP miễn phí và yêu
              cầu xóa tài khoản (khôi phục trong 30 ngày trước khi xóa vĩnh viễn) ngay tại trang{' '}
              <Link to="/tai-khoan?tab=du-lieu" className="font-bold text-[#C2410C] underline">
                Tài khoản → Quyền dữ liệu & ZIP
              </Link>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-[21px] font-extrabold text-ink-deep">
              3. Minh bạch Trí tuệ nhân tạo (Luật AI 134/2025/QH15)
            </h2>
            <p>
              Mọi gợi ý viết lại câu hoặc đề xuất mục đều được gắn nhãn rõ “AI gợi ý”, chỉ xử lý từ
              dữ liệu người học đã nhập và chỉ áp dụng khi người học chủ động bấm chấp nhận. Người học
              có thể tắt công tắc AI bất cứ lúc nào.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-[21px] font-extrabold text-ink-deep">
              4. Quy chế xác nhận, chống gian lận & Liên hệ
            </h2>
            <p>
              Ảnh minh chứng được xóa siêu dữ liệu GPS trước khi lưu, băm SHA-256 để phát hiện trùng
              lặp. Người xác nhận chịu trách nhiệm với phản hồi của mình và có quyền thu hồi. Báo cáo
              nghi vấn được xử lý trong 48 giờ; người bị báo cáo có 7 ngày giải trình và kháng nghị.
            </p>
            <p>
              <strong>Đơn vị vận hành:</strong> Nhóm dự án CareerID · Khoa Công nghệ Thông tin, Trường
              Đại học Nghệ An.
            </p>
          </section>
        </article>
      </div>
    </div>
  </>
);
