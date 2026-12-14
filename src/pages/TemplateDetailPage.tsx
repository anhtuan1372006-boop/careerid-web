import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, ChevronRight, Home, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import {
  CameraProp,
  LeavesTopLeft,
  MapFoldedProp,
  PolaroidPostcardProp,
} from '@/components/decorations/Decorations';
import { HeroBand } from '@/components/layout/HeroBand';
import { BookIcon } from '@/components/ui/BookIcon';
import { PageMeta } from '@/components/ui/PageMeta';
import { getDefaultDataForTemplate, SIMILAR_CARDS_DATA } from '@/content/sample-cvs';
import { refImg } from '@/assets/ref';
import { COLOR_THEMES, STUDIO_THEME_IDS, TEMPLATES_META } from '@/cv-templates/themes';
import { useAuthStore } from '@/store/useAuthStore';
import { useCvStore } from '@/store/useCvStore';
import type { ColorTheme, TemplateId } from '@/types/cv';
import { NotFoundPage } from './NotFoundPage';
import { useEntitlements } from '@/hooks/useEntitlements';

const THEME_OPTIONS: ColorTheme[] = ['mint', 'lilac', 'cream'];

export const TemplateDetailPage: React.FC = () => {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const createCv = useCvStore((s) => s.createCv);
  const ent = useEntitlements();

  const meta = useMemo(() => TEMPLATES_META.find((m) => m.slug === slug), [slug]);
  const [search] = useSearchParams();
  const style = search.get('kieu');
  const displayStyle =
    style === 'doanh-nghiep' || style === 'sang-tao' || style === 'quoc-te' ? style : undefined;
  const preview = React.useRef<HTMLDialogElement>(null);
  const initialColor: ColorTheme = displayStyle
    ? ({ 'doanh-nghiep': 'emerald', 'sang-tao': 'terracotta', 'quoc-te': 'navy' } as const)[displayStyle]
    : meta?.defaultTheme || 'mint';
  const [selectedColor, setSelectedColor] = useState<ColorTheme>(initialColor);

  // Keep default theme synced if route slug or ?kieu= changes
  React.useEffect(() => {
    setSelectedColor(initialColor);
  }, [meta, initialColor]);

  if (!meta) {
    return <NotFoundPage />;
  }

  const sampleData = getDefaultDataForTemplate(meta.id);
  const similarTemplates = TEMPLATES_META.filter((m) => m.id !== meta.id).slice(0, 3);

  const handleUseTemplate = () => {
    if (!ent.canCreateCv) {
      ent.requirePlus('cv_versions');
      return;
    }
    if (!ent.canUseTemplate(meta.id)) {
      ent.requirePlus('template');
      return;
    }
    const created = createCv({
      ownerId: user?.id ?? null,
      templateId: meta.id,
      colorTheme: selectedColor,
      displayStyle,
      language: 'vi',
      title: `CV ${meta.name}`,
    });
    navigate(`/cv/${created.id}/chinh-sua`);
  };

  return (
    <>
      <PageMeta
        title={`Mẫu CV ${meta.name} – CareerID`}
        description={`${meta.detailSubtitle} Dùng ngay mẫu CV ${meta.name} trên CareerID.`}
      />

      <div className="relative min-h-[968px] pb-12">
        <HeroBand variant="thin" className="h-[34px]" />

        <div className="relative mx-auto max-w-[1536px] px-4 sm:px-8 lg:px-[56px] pc:px-[62px]">
          <LeavesTopLeft className="hidden md:block absolute left-0 top-0 z-10 w-[145px]" />
          <PolaroidPostcardProp className="hidden xl:block absolute right-[20px] top-[90px] z-10 w-[335px] drop-shadow-md" />
          <CameraProp className="hidden xl:block absolute left-0 bottom-[26px] pc:bottom-auto pc:top-[772px] z-20 w-[135px] pc:w-[112px] drop-shadow-lg" />
          <MapFoldedProp className="hidden xl:block absolute left-0 bottom-0 pc:bottom-auto pc:top-[866px] z-10 w-[155px] pc:w-[200px]" />

          {/* Breadcrumb matching PC/03 */}
          <nav
            aria-label="Breadcrumb"
            className="relative z-10 flex items-center gap-2 pt-[18px] pc:pt-[41px] pl-2 sm:pl-[44px] text-[17px] text-[#1F2A28]"
          >
            <Link to="/" className="hover:text-brand-orange" aria-label="Trang chủ">
              <Home className="h-[18px] w-[18px]" />
            </Link>
            <ChevronRight className="h-4 w-4 text-ink-muted" />
            <Link to="/mau-cv" className="hover:text-brand-orange">
              {t('nav.templates')}
            </Link>
            <span className="text-ink-muted">/</span>
            <span className="font-medium text-[#1F2A28]">{meta.name}</span>
          </nav>

          {/* 2-Column Hero Detail Layout */}
          <div className="relative z-10 mt-5 pc:mt-[20px] grid grid-cols-1 lg:grid-cols-[minmax(0,588px)_1fr] pc:grid-cols-[588px_minmax(0,1fr)] gap-8 pc:gap-[45px] items-start">
            {/* Left: Large Live CV inside Orange Hardcover Notebook Frame */}
            <div className="relative">
              <div
                className="relative rounded-[12px] pb-[3px] pl-[12px] pr-[6px] pt-[6px] shadow-[0_22px_48px_rgba(70,35,10,0.24)]"
                style={{
                  background: 'linear-gradient(155deg, #F06D22 0%, #DF5512 52%, #C0410A 100%)',
                }}
              >
                {/* Mép giấy xếp chồng của cuốn sổ (PC/03) */}
                <div
                  className="rounded-[6px] pb-[0px] pl-[33px] pr-[2px] pt-[14px]"
                  style={{
                    background:
                      'repeating-linear-gradient(90deg, #FBF7F0 0px, #FBF7F0 2px, #E6DDCF 2px, #E6DDCF 3px)',
                  }}
                >
                <button
                  type="button"
                  onClick={() => preview.current?.showModal()}
                  aria-label="Phóng to CV"
                  title="Bấm để phóng to CV"
                  className="block w-full cursor-zoom-in overflow-hidden rounded-[6px] bg-white text-left shadow-[0_2px_6px_rgba(60,40,20,0.12)]"
                >
                  <ScaledCvFrame
                    displayStyle={displayStyle}
                    templateId={meta.id}
                    colorTheme={selectedColor}
                    language="vi"
                    data={sampleData}
                    variant={meta.id === 'hanh-trinh' && !displayStyle ? 'detail-page' : 'standard'}
                    baseWidth={meta.id === 'hanh-trinh' && !displayStyle ? 535 : 794}
                    baseHeight={meta.id === 'hanh-trinh' && !displayStyle ? 790 : 1098}
                  />
                </button>
                </div>
              </div>
              <dialog
                ref={preview}
                aria-label="Xem CV cỡ lớn"
                className="m-auto w-[840px] max-w-[96vw] overflow-hidden rounded-2xl bg-paper shadow-xl backdrop:bg-black/60"
              >
                <div className="flex items-center justify-between p-3 pl-5 font-bold text-ink">
                  Mẫu CV {meta.name}
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-lg bg-white p-3"
                    onClick={() => preview.current?.close()}
                  >
                    Đóng <X size={19} />
                  </button>
                </div>
                <div className="max-h-[75dvh] overflow-auto overscroll-contain" tabIndex={0}>
                  <div className="mx-auto w-[794px]">
                    <ScaledCvFrame
                      displayStyle={displayStyle}
                      templateId={meta.id}
                      colorTheme={selectedColor}
                      language="vi"
                      data={sampleData}
                      variant="standard"
                      explicitWidth={794}
                    />
                  </div>
                </div>
              </dialog>
            </div>

            {/* Right: Metadata, Color Swatches, CTA, and Similar Templates */}
            <div className="flex flex-col pt-1 pc:-mt-[22px]">
              <div className="max-w-[540px] pc:pl-[17px]">
                <div className="flex items-center gap-3.5">
                  <BookIcon size={46} />
                  <h1 className="text-[34px] sm:text-[42px] pc:text-[48px] font-extrabold leading-tight tracking-tight text-ink-deep">
                    Mẫu CV {meta.name}
                  </h1>
                </div>
                <p className="mt-2 text-[20px] pc:text-[22px] text-ink-body">
                  {meta.detailSubtitle}
                </p>

                {/* Color Picker Swatches matching PC/03 */}
                <div className="mt-7">
                  <h2 className="text-[22px] font-bold text-ink">{t('templates.chooseColor')}</h2>
                  <div className="mt-3.5 flex flex-wrap items-center gap-4">
                    {(displayStyle ? STUDIO_THEME_IDS : THEME_OPTIONS).map((themeKey) => {
                      const pal = COLOR_THEMES[themeKey];
                      const active = selectedColor === themeKey;
                      const label = displayStyle
                        ? pal.label
                        : themeKey === 'mint'
                          ? t('templates.colorMint')
                          : themeKey === 'lilac'
                            ? t('templates.colorLilac')
                            : t('templates.colorCream');
                      return (
                        <button
                          key={themeKey}
                          type="button"
                          onClick={() => setSelectedColor(themeKey)}
                          className={`relative flex w-[124px] pc:w-[117px] flex-col items-center rounded-[16px] border-2 bg-paper-card p-1.5 pb-2.5 transition-all ${
                            active
                              ? 'border-brand-border shadow-card-sm'
                              : 'border-paper-border hover:border-ink-inputBorder'
                          }`}
                        >
                          {active && (
                            <span className="absolute right-2.5 top-2.5 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-brand-orange text-white shadow">
                              <Check className="h-3.5 w-3.5 stroke-[3]" />
                            </span>
                          )}
                          {/* Inner decorative wave preview */}
                          <div
                            className="h-[64px] w-full overflow-hidden rounded-[11px]"
                            style={{ backgroundColor: pal.swatchTop }}
                          >
                            <svg
                              viewBox="0 0 120 64"
                              preserveAspectRatio="none"
                              className="h-full w-full"
                              aria-hidden="true"
                            >
                              <path
                                d="M0,40 C35,28 75,54 120,34 L120,64 L0,64 Z"
                                fill={pal.swatchWave}
                              />
                            </svg>
                          </div>
                          <span className="mt-2 text-[15.5px] font-semibold text-ink">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Primary CTA button */}
                <div className="mt-7">
                  <button
                    type="button"
                    onClick={handleUseTemplate}
                    className="btn-primary h-[52px] min-w-[260px] rounded-[12px] px-7 text-[21px] font-bold"
                  >
                    <span>{t('templates.useTemplate')}</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Lilac horizontal divider */}
              <div className="my-4 h-[2px] w-full rounded-full bg-gradient-to-r from-lilac-divider via-lilac-blob to-transparent" />

              {/* Similar Style Templates (3 cards matching PC/03) */}
              <div>
                <h2 className="text-[28px] pc:text-[31px] font-extrabold text-ink-deep">
                  {t('templates.similarStyle')}
                </h2>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-[266fr_266fr_286fr] gap-4 sm:gap-x-[6px] pc:-ml-[15px] pc:w-[842px]">
                  {similarTemplates.map((sim) => {
                    const simData =
                      sim.id === 'toi-gian' || sim.id === 'sang-tao' || sim.id === 'phan-tich'
                        ? SIMILAR_CARDS_DATA[sim.id as 'toi-gian' | 'sang-tao' | 'phan-tich']
                        : getDefaultDataForTemplate(sim.id as TemplateId);
                    const simImg = refImg(`similar-${sim.id}`);
                    if (simImg) {
                      return (
                        <Link
                          key={sim.id}
                          to={`/mau-cv/${sim.slug}`}
                          className="group block transition-transform duration-200 hover:-translate-y-1.5"
                          title={`Xem mẫu CV ${sim.name}`}
                        >
                          <img src={simImg} alt={`Mẫu CV ${sim.name}`} className="block h-auto w-full" draggable={false} />
                        </Link>
                      );
                    }
                    return (
                      <Link
                        key={sim.id}
                        to={`/mau-cv/${sim.slug}`}
                        className="group block overflow-hidden rounded-[14px] border border-paper-border bg-white shadow-cv transition-transform duration-200 hover:-translate-y-1.5"
                        title={`Xem mẫu CV ${sim.name}`}
                      >
                        <ScaledCvFrame
                          templateId={sim.id}
                          colorTheme={sim.defaultTheme}
                          language="vi"
                          data={simData}
                          variant={
                            ['toi-gian', 'sang-tao', 'phan-tich'].includes(sim.id)
                              ? 'detail-similar'
                              : 'standard'
                          }
                          baseWidth={794}
                          baseHeight={935}
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
