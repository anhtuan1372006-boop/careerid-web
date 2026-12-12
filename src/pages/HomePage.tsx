import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronRight, Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ASSETS } from '@/assets';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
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
  const prefersReducedMotion = useReducedMotion();
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [mobileSlide, setMobileSlide] = useState(0);
  const mobileCardsRef = useRef<HTMLDivElement>(null);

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
          <div className="relative z-10 pt-[8px] text-center">
            <h1 className="font-sans text-[50px] lg:text-[64px] pc:text-[72px] font-extrabold leading-[1.06] tracking-[-1.5px] text-ink-deep">
              {t('home.heroTitle')}
            </h1>
          </div>

          {/* Open Book Spread + Right CTA button */}
          <div className="relative z-10 mt-[10px] flex items-center justify-center lg:justify-start lg:pl-[128px] pc:pl-[138px]">
            {/* Open Book Container */}
            <div className="relative w-full max-w-[1060px]">
              {/* Orange hardcover outer bezel */}
              <div
                className="relative rounded-[10px] p-[8px] shadow-[0_22px_45px_rgba(65,35,12,0.22)]"
                style={{
                  background: 'linear-gradient(135deg, #EA6622 0%, #D94E0F 55%, #BC3F0A 100%)',
                }}
              >
                {/* Stacked paper pages effect */}
                <div className="relative rounded-[5px] bg-[#EFE9E0] p-[4px] shadow-inner">
                  <div
                    className="relative grid grid-cols-2 overflow-hidden rounded-[4px] bg-[#FDFBF7]"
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
                            baseWidth={794}
                            baseHeight={645}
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
                      className="relative min-w-0 cursor-pointer overflow-hidden bg-[#FDFBF7] p-3 pc:p-[14px]"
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
                          className="grid h-full grid-rows-[1.18fr_1fr] gap-2.5"
                        >
                          <div className="overflow-hidden rounded-[6px]">
                            <img
                              src={currentSpread.photos[0]}
                              alt="Ảnh trải nghiệm nghề nghiệp"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="grid grid-cols-[0.84fr_1fr] gap-2.5">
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
            <div className="hidden lg:flex ml-6 pc:ml-[28px] -mt-[175px] shrink-0">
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
            <div className="inline-block">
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
                    className={`mb-3 inline-flex items-center justify-center rounded-full px-7 py-1 text-[18px] font-bold shadow-sm transition-transform group-hover:-translate-y-0.5 ${item.pillClass}`}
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
                        baseWidth={794}
                        baseHeight={595}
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
    </>
  );
};
