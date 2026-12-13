import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, CalendarRange, ChevronRight, FileText, HelpCircle, QrCode, ShieldCheck, Sparkles,
} from 'lucide-react';
import { ASSETS } from '@/assets';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import { TrustBadge } from '@/cv-templates/CvHelpers';
import { PageMeta } from '@/components/ui/PageMeta';
import { getDefaultDataForTemplate } from '@/content/sample-cvs';
import { useAuthStore } from '@/store/useAuthStore';
import type { ColorTheme } from '@/types/cv';
import './album.css';
import desk from './hero-book.jpg';
import street from './nga-street.jpg';
import design from './studio-design.jpg';
import notes from './studio-notes.jpg';
import team from './studio-review.jpg';

const spreads = [
  {
    id: 'hanh-trinh', name: 'Nga Ho', role: 'Thiết kế trải nghiệm du lịch', company: 'Harbor Atlas',
    avatar: ASSETS.ngaHoAvatar, image: street, alt: 'Nga cầm máy ảnh giữa phố cổ',
    shots: [ASSETS.ngaHoWriting, ASSETS.citywalkMap],
    summary: 'Tôi thiết kế những chuyến đi bộ để du khách khám phá thành phố qua câu chuyện của người dân địa phương.',
    highlights: ['Khảo sát 12 điểm dừng và thiết kế 9 tuyến đi bộ tự túc.', 'Vẽ bản đồ Chợ Lớn, thử tuyến cùng du khách và điều chỉnh thời gian tại từng trạm.'],
    degree: 'Du lịch và Lữ hành', school: 'ĐH Khoa học Xã hội và Nhân văn', label: 'Chợ Lớn', accent: '#06735a',
  },
  {
    id: 'toi-gian', name: 'Minh Anh Trần', role: 'Thiết kế sản phẩm', company: 'LumaTech',
    avatar: ASSETS.minhAnhAvatar, image: design, alt: 'Bàn làm việc của nhà thiết kế',
    shots: [notes, ASSETS.auxWireframe2],
    summary: 'Tôi thiết kế giao diện cho ứng dụng học tập, từ nét phác thảo đầu tiên đến khi người dùng thử sản phẩm.',
    highlights: ['Phỏng vấn sinh viên về cách chọn khóa học.', 'Thử hai cách tìm bài giảng và rút gọn các bước đăng ký lớp học trên điện thoại.'],
    degree: 'Thiết kế đồ họa', school: 'Đại học Mỹ thuật Công nghiệp', label: 'LumaTech', accent: '#855631',
  },
  {
    id: 'sang-tao', name: 'Ngọc Hân Lê', role: 'Truyền thông thương hiệu', company: 'GreenFields',
    avatar: ASSETS.ngocHanAvatar, image: team, alt: 'Nhóm truyền thông cùng lên kế hoạch cho chiến dịch',
    shots: [ASSETS.auxTerraces, ASSETS.auxOranges],
    summary: 'Tôi kể câu chuyện của các nông trại Việt qua những bộ ảnh và video ngắn theo mùa thu hoạch.',
    highlights: ['Lên lịch nội dung cho ba dòng nông sản theo mùa.', 'Phối hợp với nhiếp ảnh gia và nhà vườn thực hiện bộ ảnh từ vườn đến bàn ăn.'],
    degree: 'Quản trị kinh doanh', school: 'Đại học Kinh tế Đà Nẵng', label: 'GreenFields', accent: '#705691',
  },
] as const;

export const HomePage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [journeyYear, setJourneyYear] = useState(0);
  const slide = spreads[spreadIndex];
  const turn = (step: number) => setSpreadIndex(i => (i + step + spreads.length) % spreads.length);
  const EIGHT_SEMESTER_STORY = [
    {
      year: 'Năm nhất',
      title: 'Ghi dấu những trang đầu tiên',
      hk1: 'Tham gia CLB, lưu bài tập nhóm đầu tiên kèm ảnh minh chứng trong 1 phút.',
      hk2: 'Hoàn thành đồ án cơ sở, gắn kỹ năng đầu tiên vào Bản đồ kỹ năng.',
      photo: ASSETS.ngaHoWriting,
    },
    {
      year: 'Năm hai',
      title: 'Thử sức cùng cuộc thi & dự án',
      hk1: 'Tham gia cuộc thi Ý tưởng Khởi nghiệp, nhận chứng nhận Đối tác cấp thẳng vào hồ sơ.',
      hk2: 'Làm trưởng ban nội dung dự án sinh viên, mời chủ nhiệm CLB xác nhận vai trò.',
      photo: ASSETS.citywalkMap,
    },
    {
      year: 'Năm ba',
      title: 'Thực tập & tích lũy kết quả thật',
      hk1: 'Đi thực tập doanh nghiệp, ghi rõ phần việc cá nhân và số liệu đo được.',
      hk2: 'Mời quản lý hướng dẫn xác nhận bằng email doanh nghiệp (nhãn Đã xác nhận).',
      photo: ASSETS.ngaHoStreet,
    },
    {
      year: 'Năm cuối',
      title: '1 hồ sơ gốc → nhiều CV theo vị trí',
      hk1: 'Dán mô tả công việc (JD), CareerID tự chọn mục khớp nhất và chấm điểm độ khớp.',
      hk2: 'Xuất CV PDF sắc nét kèm mã QR dẫn tới trang minh chứng — nhà tuyển dụng kiểm tra trong 30 giây.',
      photo: ASSETS.projectCholonMarket,
    },
  ];

  const HOME_FAQS = [
    {
      q: 'CV số khác gì với CV PDF thông thường?',
      a: 'CV giấy chỉ cho biết bạn nói gì, còn CV số cho thấy bạn đã làm gì. Mọi trải nghiệm tích lũy theo học kỳ trong hồ sơ gốc đều có thể đính minh chứng, mời người phụ trách xác nhận và sinh ra nhiều CV PDF kèm mã QR.',
    },
    {
      q: 'Ngành học 5 năm hoặc bảo lưu thì dòng thời gian có dùng được không?',
      a: 'Có! CareerID không khóa cứng 4 năm — bạn tự khai số năm đào tạo (3,5 / 4 / 4,5 / 5 / 6 năm), số học kỳ mỗi năm (2 hoặc 3), thêm học kỳ bất cứ lúc nào và tiếp tục dùng cả sau khi đã ra trường đi làm.',
    },
    {
      q: 'Mình cần gấp CV trong 15 phút có dùng được ngay không?',
      a: 'Được luôn! Chọn 01 (Tạo CV nhanh), chọn mẫu, chỉnh sửa và tải PDF sắc nét (hoặc in PDF có chữ chọn được). Sau đó bấm 1 chạm để lưu toàn bộ mục vào Hồ sơ số dùng lâu dài.',
    },
    {
      q: 'Mã QR đã in lên CV rồi có thu hồi quyền xem được không?',
      a: 'Có. Trong mục Quản lý chia sẻ, bạn có thể đặt mã PIN, ngày hết hạn, ẩn từng tệp minh chứng hoặc thu hồi liên kết bất kỳ lúc nào — mã QR đã in sẽ dừng hiển thị ngay lập tức.',
    },
  ];

  return (
    <>
      <PageMeta title="CareerID – Lật trang tới cơ hội." description="Chọn mẫu CV, chỉnh sửa trực tiếp và tải PDF tiếng Việt cùng CareerID." />
      <section className="lookbook" aria-label="Hồ sơ nghề nghiệp minh họa">
        <div className="stage">
          <div className="tabletop" aria-hidden="true"><img src={desk} alt="" /></div>
          <h1>Lật trang tới cơ hội.<svg viewBox="0 0 70 64" aria-hidden="true"><path d="M9 31 21 6M27 40 53 19M37 55 65 49" stroke="#ff8633" strokeWidth="7" strokeLinecap="round" fill="none"/></svg></h1>
          <div className="book-block" aria-live="polite" aria-atomic="true">
            <div className="folio" style={{ '--ink2': slide.accent } as React.CSSProperties}>
              <div className="folio-copy">
                <div className="folio-id">
                  <img src={slide.avatar} alt="" />
                  <div>
                    <h2>{slide.name}</h2>
                    <strong>{slide.role}</strong>
                    <p>{['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng'][spreadIndex]}</p>
                  </div>
                </div>
                <p className="folio-intro">{slide.summary}</p>
                <h3>Kinh nghiệm</h3>
                <div className="folio-record"><strong>{slide.company}</strong><time>2022 – 2025</time></div>
                <ul>{slide.highlights.map(h => <li key={h}>{h}</li>)}</ul>
                <h3>Học vấn</h3>
                <div className="folio-record"><strong>{slide.degree}</strong><time>2018 – 2022</time></div>
                <p className="folio-school">{slide.school}</p>
              </div>
              <Link className="folio-art" to={'/mau-cv/' + slide.id} aria-label={'Xem CV của ' + slide.name}>
                <img src={slide.image} alt={slide.alt} />
                {slide.shots.map(src => <img key={src} src={src} alt="" />)}
                <span>{slide.label}</span>
              </Link>
            </div>
          </div>
          <div className="folio-tools">
            <Link className="start-template" to={'/tao-cv?mau=' + slide.id}>Tạo CV <ArrowRight size={21} /></Link>
            <div className="pager">
              <button onClick={() => turn(-1)} aria-label="Mẫu trước"><ArrowLeft size={22} /></button>
              <span className="folio-count">0{spreadIndex + 1} / 03</span>
              <button onClick={() => turn(1)} aria-label="Mẫu tiếp theo"><ArrowRight size={22} /></button>
            </div>
            <Link className="folio-open" to={'/mau-cv/' + slide.id}>Xem mẫu CV</Link>
          </div>
        </div>
      </section>
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-7 lg:px-14 mt-7 space-y-14 pb-12">
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="album-title text-[32px] sm:text-[44px] font-extrabold tracking-tight text-ink-deep">Mẫu CV</h2>
            <Link to="/mau-cv" className="inline-flex items-center gap-2 py-3 text-base font-bold text-[#b43d09]">
              Xem tất cả <ArrowRight size={19}/>
            </Link>
          </div>
          <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6">
            {(
              [
                {
                  style: 'doanh-nghiep' as const,
                  templateId: 'toi-gian' as const,
                  theme: 'emerald' as ColorTheme,
                  badge: 'Thiết kế sản phẩm',
                  title: 'Minh Anh Trần',
                  desc: 'Cột kỹ năng đặt cạnh kinh nghiệm, giúp người đọc đối chiếu nhanh với yêu cầu công việc.',
                },
                {
                  style: 'sang-tao' as const,
                  templateId: 'sang-tao' as const,
                  theme: 'terracotta' as ColorTheme,
                  badge: 'Truyền thông',
                  title: 'Ngọc Hân Lê',
                  desc: 'Bố cục tạp chí dành chỗ cho dự án nổi bật và câu chuyện đằng sau mỗi chiến dịch.',
                },
                {
                  style: 'quoc-te' as const,
                  templateId: 'phan-tich' as const,
                  theme: 'navy' as ColorTheme,
                  badge: 'Phân tích dữ liệu',
                  title: 'Phạm Tuấn',
                  desc: 'Bố cục một cột làm nổi bật kết quả đo lường và các công cụ phân tích đã sử dụng.',
                },
              ]
            ).map((item) => (
              <div
                key={item.style}
                className="flex flex-col rounded-[20px] border border-paper-border bg-white p-4 shadow-sm hover:shadow-card transition-shadow"
              >
                <Link to={'/mau-cv/' + item.templateId + '?kieu=' + item.style} aria-label={'Xem CV của ' + item.title} className="block overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm">
                  <ScaledCvFrame
                    templateId={item.templateId}
                    colorTheme={item.theme}
                    displayStyle={item.style}
                    language="vi"
                    data={getDefaultDataForTemplate(item.templateId)}
                    baseWidth={794}
                    baseHeight={1123}
                  />
                </Link>
                <div className="mt-4 flex-1">
                  <span className="inline-block rounded-full bg-mint-active/70 px-2.5 py-0.5 text-[13px] font-bold text-ink-forest">
                    {item.badge}
                  </span>
                  <h3 className="mt-1.5 text-[20px] font-extrabold text-ink-deep">{item.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink-body">{item.desc}</p>
                </div>
                <Link
                  to={'/mau-cv/' + item.templateId + '?kieu=' + item.style}
                  className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-extrabold text-[#C2410C] hover:underline"
                >
                  Xem mẫu CV <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* 2 Pathways Section (Spec Section 3.2) */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[13px] font-extrabold uppercase tracking-widest text-[#C2410C]">
                8 học kỳ → 1 hồ sơ → nhiều CV
              </span>
              <h2 className="mt-1 text-[30px] sm:text-[40px] font-extrabold tracking-tight text-ink-deep">
                Chọn cách bắt đầu
              </h2>
            </div>
            <Link
              to="/quy-trinh"
              className="inline-flex items-center gap-1.5 text-[16px] font-bold text-[#C2410C] hover:underline"
            >
              Tìm hiểu hồ sơ số <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative overflow-hidden rounded-[24px] border border-mint-line/60 bg-gradient-to-br from-[#DFFAF1] to-[#F3FCF8] p-7 sm:p-8 shadow-card-sm">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-[13px] font-bold text-ink-forest shadow-2xs">
                <CalendarRange className="h-4 w-4 text-brand-orange" />
                02 · Hồ sơ số không thời hạn
              </div>
              <h3 className="mt-4 text-[26px] sm:text-[30px] font-extrabold text-ink-deep">
                Bắt đầu hồ sơ 4 năm
              </h3>
              <p className="mt-2 text-[15.5px] leading-relaxed text-ink-body">
                Ghi trải nghiệm theo từng học kỳ, đính kèm ảnh/PDF/link minh chứng, mời giảng viên
                hoặc CLB xác nhận. Khi ứng tuyển, dán JD để hệ thống tự tổng hợp CV phù hợp kèm mã QR.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={user ? '/ho-so' : '/dang-ky'}
                  className="btn-primary h-[46px] px-6 text-[16px]"
                >
                  <span>{user ? 'Mở Hồ sơ số của tôi' : 'Bắt đầu miễn phí'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/ho-so-mau"
                  className="btn-outline-ink h-[46px] px-5 text-[15px] bg-white"
                >
                  <QrCode className="h-4 w-4" />
                  Xem hồ sơ mẫu có QR
                </Link>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[24px] border border-lilac-divider/60 bg-gradient-to-br from-[#EFE5FC] to-[#FAF6FE] p-7 sm:p-8 shadow-card-sm">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-[13px] font-bold text-lilac-deep shadow-2xs">
                <FileText className="h-4 w-4 text-brand-orange" />
                01 · 10–20 phút
              </div>
              <h3 className="mt-4 text-[26px] sm:text-[30px] font-extrabold text-ink-deep">
                Tạo CV nhanh & Nhập CV cũ
              </h3>
              <p className="mt-2 text-[15.5px] leading-relaxed text-ink-body">
                Cần CV nộp gấp? Chọn 1 trong 7 mẫu thiết kế tinh tế (hoặc nhập từ PDF/DOCX sẵn có),
                nhận gợi ý diễn đạt từ AI và xuất PDF chuẩn dấu tiếng Việt — sau đó 1 chạm lưu vào Hồ sơ số.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/tao-cv" className="btn-primary h-[46px] px-6 text-[16px]">
                  <span>Tạo CV ngay</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/nhap-cv"
                  className="btn-outline-ink h-[46px] px-5 text-[15px] bg-white"
                >
                  <Sparkles className="h-4 w-4 text-brand-orange" />
                  Nhập từ PDF / DOCX
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 8-Semester Journey Showcase */}
        <section className="rounded-[26px] border border-paper-border bg-white p-6 sm:p-9 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-[26px] sm:text-[34px] font-extrabold text-ink-deep">
                Hành trình 8 học kỳ, lật từng trang trưởng thành
              </h2>
              <p className="mt-1 text-[15.5px] text-ink-body">
                Không còn cảnh năm cuối ngồi nhớ lại 4 năm đại học đã làm gì.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {EIGHT_SEMESTER_STORY.map((item, idx) => (
                <button
                  key={item.year}
                  type="button"
                  onClick={() => setJourneyYear(idx)}
                  className={`rounded-full px-4 py-2 text-[14.5px] font-bold transition-all ${
                    journeyYear === idx
                      ? 'bg-ink-forest text-white shadow-sm'
                      : 'bg-paper-deep text-ink hover:bg-mint-active'
                  }`}
                >
                  {item.year}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-[0.95fr_1.05fr] gap-6 items-center">
            <img
              src={EIGHT_SEMESTER_STORY[journeyYear].photo}
              alt={EIGHT_SEMESTER_STORY[journeyYear].title}
              className="h-[240px] sm:h-[290px] w-full rounded-[18px] object-cover shadow-sm"
            />
            <div className="space-y-4">
              <span className="inline-block rounded-full bg-brand-peachSoft px-3.5 py-1 text-[13px] font-bold text-[#C2410C]">
                {EIGHT_SEMESTER_STORY[journeyYear].year} · Hồ sơ mẫu Nga Ho
              </span>
              <h3 className="text-[24px] sm:text-[30px] font-extrabold text-ink-deep">
                {EIGHT_SEMESTER_STORY[journeyYear].title}
              </h3>
              <div className="space-y-3">
                <div className="rounded-[14px] border border-mint-line/50 bg-[#F4FCF9] p-4">
                  <div className="text-[13px] font-extrabold uppercase tracking-wide text-ink-forest">
                    Học kỳ {journeyYear * 2 + 1}
                  </div>
                  <p className="mt-1 text-[15px] text-ink-body">
                    {EIGHT_SEMESTER_STORY[journeyYear].hk1}
                  </p>
                </div>
                <div className="rounded-[14px] border border-paper-border bg-paper p-4">
                  <div className="text-[13px] font-extrabold uppercase tracking-wide text-[#C2410C]">
                    Học kỳ {journeyYear * 2 + 2}
                  </div>
                  <p className="mt-1 text-[15px] text-ink-body">
                    {EIGHT_SEMESTER_STORY[journeyYear].hk2}
                  </p>
                </div>
              </div>
              <Link
                to="/ho-so-mau"
                className="inline-flex items-center gap-1.5 text-[15.5px] font-bold text-[#C2410C] hover:underline"
              >
                Xem trang hồ sơ nhà tuyển dụng thấy khi quét QR <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 4 Trust Levels Transparency Band (Spec Section 6.1) */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[13px] font-extrabold uppercase tracking-wider text-ink-forest">
                <ShieldCheck className="h-4 w-4 text-brand-orange" /> Minh bạch mức độ tin cậy
              </div>
              <h2 className="mt-1 text-[28px] sm:text-[36px] font-extrabold text-ink-deep">
                4 mức tin cậy rõ ràng trên từng dòng kinh nghiệm
              </h2>
            </div>
            <Link
              to="/quy-trinh"
              className="text-[15.5px] font-bold text-[#C2410C] hover:underline"
            >
              Xem quy chế xác thực & chống gian lận →
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                level: 0 as const,
                desc: 'Sinh viên tự ghi nhận trải nghiệm, chưa đính kèm tệp hay liên kết minh chứng.',
              },
              {
                level: 1 as const,
                desc: 'Có ảnh, PDF hoặc link sản phẩm đi kèm; đã qua kiểm tra định dạng, băm SHA-256 và xóa GPS.',
              },
              {
                level: 2 as const,
                desc: 'Giảng viên, quản lý hoặc chủ nhiệm CLB đã xác nhận độc lập qua email (tự mất nhãn nếu nội dung bị sửa).',
              },
              {
                level: 3 as const,
                desc: 'Khoa, trường, CLB hoặc doanh nghiệp đối tác đã xác minh phát hành thẳng vào hồ sơ, có mã tra cứu.',
              },
            ].map((item) => (
              <div
                key={item.level}
                className="rounded-[20px] border border-paper-border bg-white p-5 shadow-card-sm space-y-3"
              >
                <TrustBadge level={item.level} size="md" />
                <p className="text-[14.5px] leading-relaxed text-ink-body">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ & Final CTA */}
        <section className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-7 items-start">
          <div className="rounded-[24px] border-l-8 border-brand-orange bg-[#F8EBD9] p-7 sm:p-9 space-y-4">
            <h2 className="text-[28px] sm:text-[34px] font-extrabold leading-tight text-ink-deep">
              Bắt đầu trang hồ sơ đầu tiên của bạn hôm nay.
            </h2>
            <p className="text-[15.5px] leading-relaxed text-ink-body">
              Miễn phí để bắt đầu, dữ liệu luôn thuộc quyền làm chủ của bạn, không bao giờ bị khóa
              khi tốt nghiệp hay hết hạn gói.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/tao-cv" className="btn-primary h-[48px] px-6 text-[16.5px]">
                Tạo CV ngay
              </Link>
              <Link
                to={user ? '/ho-so' : '/dang-nhap'}
                className="btn-outline-ink h-[48px] px-5 text-[15.5px] bg-white"
              >
                {user ? 'Vào Hồ sơ số' : 'Đăng nhập / Dùng thử'}
              </Link>
            </div>
          </div>

          <div className="rounded-[24px] border border-paper-border bg-white p-6 sm:p-8 shadow-card-sm">
            <div className="flex items-center gap-2 text-[22px] font-extrabold text-ink-deep">
              <HelpCircle className="h-6 w-6 text-brand-orange" />
              <h2>Câu hỏi thường gặp</h2>
            </div>
            <div className="mt-4 divide-y divide-paper-border">
              {HOME_FAQS.map((faq) => (
                <details key={faq.q} className="group py-3.5">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 text-[16px] font-bold text-ink list-none">
                    <span>{faq.q}</span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-brand-orange transition-transform group-open:rotate-90" />
                  </summary>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-ink-body">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};
