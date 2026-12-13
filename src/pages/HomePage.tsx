import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CalendarRange,
  ChevronRight,
  FileText,
  HelpCircle,
  Pencil,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ASSETS } from '@/assets';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import { TrustBadge } from '@/cv-templates/CvHelpers';
import {
  CameraProp,
  LeavesRightProp,
  LeavesTopLeft,
  MapFoldedProp,
  RibbonSlogan,
  ToteBagProp,
} from '@/components/decorations/Decorations';
import { HeroBand } from '@/components/layout/HeroBand';
import { BrushUnderline } from '@/components/ui/BrushUnderline';
import { PageMeta } from '@/components/ui/PageMeta';
import {
  HOME_BOOK_NGA_HO,
  HOME_CARDS_DATA,
  MINH_ANH_BASE,
  NGA_HO_PREVIEW_DATA,
  NGOC_HAN_BASE,
} from '@/content/sample-cvs';
import { useAuthStore } from '@/store/useAuthStore';
import type { ColorTheme, CvData, TemplateId } from '@/types/cv';

interface BookSpread {
  templateId: TemplateId;
  colorTheme: ColorTheme;
  data: CvData;
  photos: [string, string, string];
}

const BOOK_SPREADS: BookSpread[] = [
  {
    templateId: 'hanh-trinh',
    colorTheme: 'mint',
    data: HOME_BOOK_NGA_HO,
    photos: [ASSETS.ngaHoStreet, ASSETS.ngaHoWriting, ASSETS.citywalkMap],
  },
  {
    templateId: 'toi-gian',
    colorTheme: 'lilac',
    data: MINH_ANH_BASE,
    photos: [ASSETS.auxWireframe2, ASSETS.auxWireframe, ASSETS.auxStickyNotes],
  },
  {
    templateId: 'sang-tao',
    colorTheme: 'mint',
    data: NGOC_HAN_BASE,
    photos: [ASSETS.auxTerraces, ASSETS.auxOranges, ASSETS.auxCampaignPlan],
  },
];

const HOME_PILLS: Array<{
  templateId: 'hanh-trinh' | 'toi-gian' | 'sang-tao' | 'phan-tich';
  label: string;
  pillClass: string;
  colorTheme: ColorTheme;
}> = [
  {
    templateId: 'hanh-trinh',
    label: 'Hành trình',
    pillClass: 'bg-mint-pill text-[#08362A]',
    colorTheme: 'mint',
  },
  {
    templateId: 'toi-gian',
    label: 'Tối giản',
    pillClass: 'bg-brand-peachPill text-[#5A2D12]',
    colorTheme: 'cream',
  },
  {
    templateId: 'sang-tao',
    label: 'Ấn tượng',
    pillClass: 'bg-lilac-pill text-[#351891]',
    colorTheme: 'lilac',
  },
  {
    templateId: 'phan-tich',
    label: 'Chuyên nghiệp',
    pillClass: 'bg-cobalt-pill text-[#16357E]',
    colorTheme: 'mint',
  },
];

export const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const prefersReducedMotion = useReducedMotion();
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [mobileSlide, setMobileSlide] = useState(0);
  const [journeyYear, setJourneyYear] = useState(0);
  const mobileCardsRef = useRef<HTMLDivElement>(null);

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
      a: 'Được luôn! Chọn Lối 1 (Tạo CV nhanh), chọn mẫu, chỉnh sửa và tải PDF sắc nét (hoặc in PDF có chữ chọn được). Sau đó bấm 1 chạm để lưu toàn bộ mục vào Hồ sơ số dùng lâu dài.',
    },
    {
      q: 'Mã QR đã in lên CV rồi có thu hồi quyền xem được không?',
      a: 'Có. Trong mục Quản lý chia sẻ, bạn có thể đặt mã PIN, ngày hết hạn, ẩn từng tệp minh chứng hoặc thu hồi liên kết bất kỳ lúc nào — mã QR đã in sẽ dừng hiển thị ngay lập tức.',
    },
  ];

  const isStaticQa = useMemo(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('qa') === '1',
    [],
  );

  useEffect(() => {
    if (prefersReducedMotion || isStaticQa) return;
    const timer = window.setInterval(() => {
      setSpreadIndex((prev) => (prev + 1) % BOOK_SPREADS.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isStaticQa]);

  const currentSpread = BOOK_SPREADS[spreadIndex];
  const nextSpread = () => setSpreadIndex((prev) => (prev + 1) % BOOK_SPREADS.length);
  const prevSpread = () =>
    setSpreadIndex((prev) => (prev - 1 + BOOK_SPREADS.length) % BOOK_SPREADS.length);

  const scrollMobileCards = () => {
    if (!mobileCardsRef.current) return;
    mobileCardsRef.current.scrollBy({ left: 220, behavior: 'smooth' });
  };

  return (
    <>
      <PageMeta
        title="CareerID – Lật trang tới cơ hội."
        description="Tạo CV tiếng Việt chuyên nghiệp, đẹp mắt với CareerID. Chọn mẫu CV, chỉnh sửa trực tiếp và tải PDF miễn phí."
      />

      {/* ==================== DESKTOP / TABLET VIEW (md+) ==================== */}
      <div className="relative hidden md:block min-h-[968px]">
        <HeroBand variant="tall-home" />

        <div className="relative mx-auto max-w-[1536px] px-6 lg:px-[56px] pc:px-[62px]">
          {/* Decorative flatlay props matching PC/01 */}
          <LeavesTopLeft className="absolute left-0 top-0 z-10 w-[195px] pc:w-[250px]" />
          <CameraProp className="hidden xl:block absolute left-0 top-[132px] z-10 w-[160px] pc:w-[180px] drop-shadow-md" />
          <ToteBagProp className="hidden xl:block absolute left-0 top-[305px] z-10 w-[135px] pc:w-[155px]" />
          <MapFoldedProp className="hidden xl:block absolute left-[52px] top-[468px] z-10 w-[112px] pc:w-[126px]" />
          <LeavesRightProp className="hidden xl:block absolute right-0 top-[390px] z-20 w-[170px] pc:w-[205px]" />

          {/* Centered H1 */}
          <div className="relative z-10 pt-[2px] text-center pc:pl-[10px]">
            <h1 className="font-sans text-[50px] lg:text-[66px] pc:text-[76px] font-extrabold leading-[1.06] tracking-[-1.6px] text-[#062E24]">
              {t('home.heroTitle')}
            </h1>
          </div>

          {/* Open Book Spread + Right CTA button */}
          <div className="relative z-10 mt-[10px] pc:mt-[18px] flex items-center justify-center lg:justify-start lg:pl-[128px] pc:pl-[136px]">
            {/* Open Book Container */}
            <div className="relative w-full max-w-[1068px] pc:w-[1068px] pc:shrink-0">
              {/* Orange hardcover outer bezel */}
              <div
                className="relative rounded-[10px] p-[8px] shadow-[0_22px_45px_rgba(65,35,12,0.22)]"
                style={{
                  background: 'linear-gradient(135deg, #EA6622 0%, #D94E0F 55%, #BC3F0A 100%)',
                }}
              >
                {/* Stacked paper pages effect */}
                <div
                  className="relative rounded-[5px] p-[5px] pt-[3px] shadow-inner"
                  style={{
                    background:
                      'repeating-linear-gradient(0deg, #FBF7F0 0px, #FBF7F0 1px, #E3DACD 1px, #E3DACD 2px)',
                  }}
                >
                  <div
                    className="relative grid h-[380px] lg:h-[400px] pc:h-[428px] grid-cols-[539fr_505fr] overflow-hidden rounded-[4px] bg-[#FDFBF7]"
                    style={{ perspective: '1600px' }}
                  >
                    {/* Left Page: Live React CV */}
                    <div
                      onClick={prevSpread}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && prevSpread()}
                      title="Lật về mẫu CV trước"
                      className="relative min-w-0 cursor-pointer overflow-hidden border-r border-[#E4DDD4]"
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`left-${spreadIndex}`}
                          initial={prefersReducedMotion ? false : { rotateY: -22, opacity: 0.35 }}
                          animate={{ rotateY: 0, opacity: 1 }}
                          exit={prefersReducedMotion ? undefined : { rotateY: 22, opacity: 0.35 }}
                          transition={{ duration: 0.45, ease: 'easeInOut' }}
                          style={{ transformOrigin: 'right center' }}
                        >
                          <ScaledCvFrame
                            templateId={currentSpread.templateId}
                            colorTheme={currentSpread.colorTheme}
                            language="vi"
                            data={currentSpread.data}
                            variant={currentSpread.templateId === 'hanh-trinh' ? 'home-book' : 'standard'}
                            baseWidth={currentSpread.templateId === 'hanh-trinh' ? 538 : 794}
                            baseHeight={currentSpread.templateId === 'hanh-trinh' ? 428 : 576}
                          />
                        </motion.div>
                      </AnimatePresence>
                      {/* Inner spine shadow */}
                      <div
                        className="pointer-events-none absolute inset-y-0 right-0 w-10"
                        style={{
                          background:
                            'linear-gradient(90deg, transparent 0%, rgba(70,50,30,0.06) 65%, rgba(45,30,15,0.16) 100%)',
                        }}
                      />
                    </div>

                    {/* Right Page: 3 Travel / Portfolio Photos */}
                    <div
                      onClick={nextSpread}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && nextSpread()}
                      title="Lật sang mẫu CV tiếp theo"
                      className="relative min-w-0 cursor-pointer overflow-hidden p-3 pc:pl-[20px] pc:pr-[30px] pc:pt-[1px] pc:pb-[22px]"
                      style={{ background: 'linear-gradient(90deg, #F3EDE2 0%, #FBF8F2 8%, #FCF9F3 100%)' }}
                    >
                      {/* Left spine shadow */}
                      <div
                        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10"
                        style={{
                          background:
                            'linear-gradient(270deg, transparent 0%, rgba(70,50,30,0.05) 65%, rgba(45,30,15,0.15) 100%)',
                        }}
                      />
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`right-${spreadIndex}`}
                          initial={prefersReducedMotion ? false : { rotateY: 28, opacity: 0.35 }}
                          animate={{ rotateY: 0, opacity: 1 }}
                          exit={prefersReducedMotion ? undefined : { rotateY: -28, opacity: 0.35 }}
                          transition={{ duration: 0.45, ease: 'easeInOut' }}
                          style={{ transformOrigin: 'left center' }}
                          className="grid h-full grid-rows-[220fr_182fr] gap-[5px]"
                        >
                          <div className="overflow-hidden rounded-[6px]">
                            <img
                              src={currentSpread.photos[0]}
                              alt="Ảnh trải nghiệm nghề nghiệp"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="grid grid-cols-[193fr_244fr] gap-[10px]">
                            <div className="overflow-hidden rounded-[6px]">
                              <img
                                src={currentSpread.photos[1]}
                                alt="Ảnh làm việc và ghi chép"
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="overflow-hidden rounded-[6px]">
                              <img
                                src={currentSpread.photos[2]}
                                alt="Ảnh dự án minh họa"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                {/* Protruding orange bookmark ribbon at center bottom */}
                <div
                  className="pointer-events-none absolute -bottom-[34px] left-1/2 z-0 -translate-x-1/2"
                  aria-hidden="true"
                >
                  <svg width="34" height="44" viewBox="0 0 34 44" fill="none">
                    <path d="M4 0H26L30 42L16 33L7 43L4 0Z" fill="#EE6A1E" />
                    <path d="M4 0H14L16 33L7 43L4 0Z" fill="#D94E0F" opacity="0.45" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Big Right Orange CTA Button matching PC/01 (x 1290..1500, y 285..348) */}
            <div className="hidden lg:flex ml-6 -mt-[150px] shrink-0 pc:absolute pc:left-[1228px] pc:top-[127px] pc:m-0">
              <Link
                to="/tao-cv"
                className="btn-primary h-[64px] w-[186px] pc:w-[210px] rounded-[12px] text-[26px] pc:text-[30px] font-bold tracking-tight"
              >
                <span>{t('home.createCv')}</span>
                <ChevronRight className="h-7 w-7 stroke-[2.8]" />
              </Link>
            </div>
          </div>

          {/* Mẫu CV Showcase Section */}
          <section className="relative z-10 mt-[14px] pb-4">
            <div className="inline-block pc:ml-[16px]">
              <h2 className="text-[38px] pc:text-[44px] font-extrabold leading-tight tracking-tight text-ink-deep">
                {t('home.templatesHeading')}
              </h2>
              <BrushUnderline color="mint" className="-mt-0.5 w-[178px]" />
            </div>

            <div className="mt-[8px] grid grid-cols-2 lg:grid-cols-4 gap-6 pc:gap-[26px]">
              {HOME_PILLS.map((item) => (
                <Link
                  key={item.templateId}
                  to={`/mau-cv/${item.templateId}`}
                  className="group flex flex-col items-center focus:outline-none"
                >
                  <span
                    className={`mb-[9px] inline-flex items-center justify-center rounded-full h-[30px] px-5 text-[17px] font-semibold shadow-sm transition-transform group-hover:-translate-y-0.5 ${item.pillClass}`}
                  >
                    {item.label}
                  </span>
                  <div className="paper-stack w-full rounded-[10px] transition-transform duration-200 group-hover:-translate-y-1.5">
                    <div className="overflow-hidden rounded-[10px] border border-[#E5DDD4] bg-white shadow-cv">
                      <ScaledCvFrame
                        templateId={item.templateId}
                        colorTheme={item.colorTheme}
                        language="vi"
                        data={HOME_CARDS_DATA[item.templateId]}
                        variant="home-card"
                        baseWidth={680}
                        baseHeight={520}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* ==================== MOBILE VIEW (≤ 767px, Dien-thoai/01) ==================== */}
      <div className="relative block md:hidden pb-8">
        <HeroBand variant="tall" showRightLilac={false} className="h-[235px]" />

        <div className="relative z-10 px-4 pt-3">
          {/* Huge 2-line left-aligned H1 */}
          <h1 className="pl-2 font-sans text-[42px] font-extrabold leading-[1.05] tracking-[-1.2px] text-ink-deep">
            {t('home.heroTitleLine1')}
            <br />
            {t('home.heroTitleLine2')}
          </h1>

          {/* Open Book Showcase with left leaves + draped ribbon */}
          <div className="relative mt-6">
            <img
              src={ASSETS.mobileLeavesLeft}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -left-4 -top-8 z-20 w-[52px]"
            />
            <RibbonSlogan className="pointer-events-none absolute -left-3 -top-7 z-30 w-[162px] -rotate-2" />

            {/* Book frame */}
            <div className="relative mx-auto overflow-hidden rounded-[14px] border-[3px] border-[#DFD2C3] bg-[#EAE0D4] p-[4px] shadow-[0_14px_30px_rgba(70,45,20,0.18)]">
              <div className="grid grid-cols-[minmax(0,1fr)_40px] overflow-hidden rounded-[10px] bg-white">
                <div
                  onClick={() => setMobileSlide((s) => (s + 1) % 3)}
                  className="relative min-w-0 cursor-pointer overflow-hidden"
                >
                  <ScaledCvFrame
                    templateId={BOOK_SPREADS[mobileSlide].templateId}
                    colorTheme={BOOK_SPREADS[mobileSlide].colorTheme}
                    language="vi"
                    data={mobileSlide === 0 ? NGA_HO_PREVIEW_DATA : BOOK_SPREADS[mobileSlide].data}
                    variant={mobileSlide === 0 ? 'mobile-book' : 'standard'}
                    baseWidth={794}
                    baseHeight={745}
                  />
                </div>
                {/* Right open page peek */}
                <div className="relative border-l border-[#D8CBB8] bg-[#F7EFE5] overflow-hidden">
                  <img
                    src={ASSETS.mobileRightPagePhoto}
                    alt=""
                    className="h-full w-full object-cover opacity-90"
                  />
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 w-3"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(60,40,20,0.25), transparent)',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* 3 Carousel dots (active green matching Dien-thoai/01) */}
            <div className="mt-4 flex items-center justify-center gap-2.5">
              {[0, 1, 2].map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setMobileSlide(i)}
                  aria-label={`Mẫu xem trước ${i + 1}`}
                  className={`h-2.5 w-2.5 rounded-full transition-colors ${
                    mobileSlide === i ? 'bg-leaf-mobile' : 'bg-[#D6CFC6]'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Full-width orange CTA button */}
          <Link
            to="/tao-cv"
            className="btn-primary mt-4 flex h-[54px] w-full rounded-[14px] text-[20px] font-bold"
          >
            <Pencil className="h-5 w-5" />
            <span>{t('home.createCvFree')}</span>
            <ArrowRight className="h-5 w-5" />
          </Link>

          {/* Mẫu CV horizontal carousel */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[28px] font-extrabold text-ink-deep">
                {t('home.templatesHeading')}
              </h2>
              <Link
                to="/mau-cv"
                className="inline-flex items-center gap-1 text-[16px] font-semibold text-brand-orange"
              >
                <span>{t('home.viewAll')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="relative mt-3">
              <div
                ref={mobileCardsRef}
                className="no-scrollbar flex gap-3 overflow-x-auto pb-2 pr-8 snap-x snap-mandatory"
              >
                {[
                  { id: 'toi-gian' as TemplateId, data: HOME_CARDS_DATA['toi-gian'], theme: 'lilac' as ColorTheme },
                  { id: 'sang-tao' as TemplateId, data: HOME_CARDS_DATA['sang-tao'], theme: 'mint' as ColorTheme },
                  { id: 'hanh-trinh' as TemplateId, data: HOME_CARDS_DATA['hanh-trinh'], theme: 'mint' as ColorTheme },
                  { id: 'phan-tich' as TemplateId, data: HOME_CARDS_DATA['phan-tich'], theme: 'mint' as ColorTheme },
                ].map((c) => (
                  <Link
                    key={c.id}
                    to={`/mau-cv/${c.id}`}
                    className="w-[215px] shrink-0 snap-start overflow-hidden rounded-[14px] border border-paper-border bg-white shadow-card-sm"
                  >
                    <ScaledCvFrame
                      templateId={c.id}
                      colorTheme={c.theme}
                      language="vi"
                      data={c.data}
                      variant="home-card"
                      baseWidth={794}
                      baseHeight={680}
                    />
                  </Link>
                ))}
              </div>

              <button
                type="button"
                onClick={scrollMobileCards}
                aria-label="Xem thêm mẫu CV"
                className="absolute right-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-mint-active text-ink shadow-md border border-mint-line/40"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== SHARED CAREERID DIGITAL PORTFOLIO STORY (Spec PC-01) ==================== */}
      <div className="relative z-10 mx-auto max-w-[1536px] px-4 sm:px-6 lg:px-[56px] pc:px-[62px] mt-10 space-y-14">
        {/* 3 Flagship Commercial CV Styles + Vector PDF Showcase */}
        <section className="rounded-[28px] border border-mint-line/50 bg-gradient-to-br from-[#F4FCF9] via-white to-[#FDF6EE] p-6 sm:p-9 shadow-card-sm">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-forest px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-mint-active">
                Mới · Studio Xuất PDF Vector sắc nét
              </span>
              <h2 className="mt-2.5 text-[28px] sm:text-[38px] font-extrabold tracking-tight text-ink-deep">
                3 phong cách CV đẳng cấp — bôi đen chữ & bấm link ngay trong file PDF.
              </h2>
              <p className="mt-1.5 max-w-[780px] text-[15.5px] text-ink-body">
                Tự căn chỉnh bố cục cân đối kể cả khi CV ngắn gọn, hỗ trợ 6 bảng màu thương mại, 3 cặp phông chữ Việt hóa chuẩn Inter/Lora, gắn mã QR Hồ sơ số và nút AI nâng cấp toàn bộ nội dung trong 1 bấm.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link to="/nhap-cv" className="btn-primary h-[46px] px-5 text-[15.5px]">
                Biến CV cũ thành bản đẹp
              </Link>
              <Link to="/tao-cv" className="btn-outline-ink h-[46px] bg-white px-5 text-[15.5px]">
                Mở Studio tạo CV
              </Link>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-6">
            {(
              [
                {
                  style: 'doanh-nghiep' as const,
                  theme: 'emerald' as ColorTheme,
                  badge: 'Khuyên dùng · Doanh nghiệp',
                  title: 'Executive Sidebar',
                  desc: 'Thanh bên màu đậm sang trọng, huy hiệu Monogram 2 vòng, thanh kỹ năng trực quan và lưới học vấn nổi bật.',
                },
                {
                  style: 'sang-tao' as const,
                  theme: 'terracotta' as ColorTheme,
                  badge: 'Tạp chí · Portfolio',
                  title: 'Editorial Studio',
                  desc: 'Header kiến trúc nổi bật, trích dẫn giới thiệu, thẻ kinh nghiệm & dự án bố cục 2 cột tạp chí giàu chiều sâu.',
                },
                {
                  style: 'quoc-te' as const,
                  theme: 'navy' as ColorTheme,
                  badge: 'Chuẩn Quốc tế · ATS',
                  title: 'Harvard · Big Tech',
                  desc: 'Typography tinh tế với đường kẻ kép sang trọng, tỷ lệ đọc 100% ATS cho tập đoàn đa quốc gia & học thuật.',
                },
              ]
            ).map((item) => (
              <div
                key={item.style}
                className="flex flex-col rounded-[20px] border border-paper-border bg-white p-4 shadow-sm hover:shadow-card transition-shadow"
              >
                <div className="overflow-hidden rounded-[12px] border border-black/10 bg-white shadow-sm">
                  <ScaledCvFrame
                    templateId="hanh-trinh"
                    colorTheme={item.theme}
                    displayStyle={item.style}
                    language="vi"
                    data={HOME_CARDS_DATA['hanh-trinh']}
                    baseWidth={794}
                    baseHeight={1040}
                  />
                </div>
                <div className="mt-4 flex-1">
                  <span className="inline-block rounded-full bg-mint-active/70 px-2.5 py-0.5 text-[11.5px] font-bold text-ink-forest">
                    {item.badge}
                  </span>
                  <h3 className="mt-1.5 text-[20px] font-extrabold text-ink-deep">{item.title}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-ink-body">{item.desc}</p>
                </div>
                <Link
                  to="/nhap-cv"
                  className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-extrabold text-[#C2410C] hover:underline"
                >
                  Thử phong cách này ngay <ArrowRight className="h-4 w-4" />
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
                CV giấy cho biết bạn nói gì, CV số cho thấy bạn đã làm gì.
              </h2>
            </div>
            <Link
              to="/quy-trinh"
              className="inline-flex items-center gap-1.5 text-[16px] font-bold text-[#C2410C] hover:underline"
            >
              Tìm hiểu mô hình Hồ sơ số <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative overflow-hidden rounded-[24px] border border-mint-line/60 bg-gradient-to-br from-[#DFFAF1] to-[#F3FCF8] p-7 sm:p-8 shadow-card-sm">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-[13px] font-bold text-ink-forest shadow-2xs">
                <CalendarRange className="h-4 w-4 text-brand-orange" />
                Lối 2 · Hồ sơ số không thời hạn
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
                Lối 1 · 10–20 phút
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
