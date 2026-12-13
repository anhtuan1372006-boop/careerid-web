import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, ChevronRight, Home, ZoomIn, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import { HeroBand } from '@/components/layout/HeroBand';
import { BookIcon } from '@/components/ui/BookIcon';
import { PageMeta } from '@/components/ui/PageMeta';
import { getDefaultDataForTemplate, SIMILAR_CARDS_DATA } from '@/content/sample-cvs';
import { COLOR_THEMES, STUDIO_THEME_IDS, TEMPLATES_META } from '@/cv-templates/themes';
import { useAuthStore } from '@/store/useAuthStore';
import { useCvStore } from '@/store/useCvStore';
import type { ColorTheme, TemplateId } from '@/types/cv';
import { NotFoundPage } from './NotFoundPage';

const THEME_OPTIONS: ColorTheme[] = ['mint', 'lilac', 'cream'];

export const TemplateDetailPage: React.FC = () => {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const createCv = useCvStore((s) => s.createCv);

  const [search] = useSearchParams();
  const style = search.get('kieu');
  const displayStyle = style === 'doanh-nghiep' || style === 'sang-tao' || style === 'quoc-te' ? style : undefined;
  const preview = React.useRef<HTMLDialogElement>(null);
  const meta = useMemo(() => TEMPLATES_META.find((m) => m.slug === slug), [slug]);
  const initialColor = displayStyle ? ({ 'doanh-nghiep': 'emerald', 'sang-tao': 'terracotta', 'quoc-te': 'navy' } as const)[displayStyle] : meta?.defaultTheme || 'mint';
  const [selectedColor, setSelectedColor] = useState<ColorTheme>(initialColor);

  // Keep default theme synced if route slug changes
  React.useEffect(() => {
    setSelectedColor(initialColor);
  }, [meta, initialColor]);

  if (!meta) {
    return <NotFoundPage />;
  }

  const sampleData = getDefaultDataForTemplate(meta.id);
  const similarTemplates = TEMPLATES_META.filter((m) => m.id !== meta.id).slice(0, 3);

  const handleUseTemplate = () => {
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

      <div className="relative min-h-[70vh] pb-12">
        <HeroBand variant="thin" />

        <div className="relative mx-auto max-w-[1536px] px-4 sm:px-8 lg:px-[56px] pc:px-[62px]">

          {/* Breadcrumb matching PC/03 */}
          <nav
            aria-label="Breadcrumb"
            className="relative z-10 flex items-center gap-2 pt-[18px] flex-wrap text-[16px] text-ink-body"
          >
            <Link to="/" className="hover:text-brand-orange" aria-label="Trang chủ">
              <Home className="h-[18px] w-[18px]" />
            </Link>
            <ChevronRight className="h-4 w-4 text-ink-muted" />
            <Link to="/mau-cv" className="hover:text-brand-orange">
              {t('nav.templates')}
            </Link>
            <span className="text-ink-muted">/</span>
            <span className="font-bold text-ink">{meta.name}</span>
          </nav>

          {/* 2-Column Hero Detail Layout */}
          <div className="relative z-10 mt-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-8 pc:gap-[46px] items-start">
            {/* Left: Large Live CV inside Orange Hardcover Notebook Frame */}
            <div className="relative">
              <div
                className="rounded-[18px] p-[8px] pl-[16px] pt-[12px] shadow-[0_22px_48px_rgba(70,35,10,0.24)]"
                style={{
                  background: 'linear-gradient(155deg, #F06D22 0%, #DF5512 52%, #C0410A 100%)',
                }}
              >
                <div className="overflow-hidden rounded-[12px] border border-[#E5DDD4] bg-white shadow-inner">
                  <ScaledCvFrame
                    displayStyle={displayStyle} templateId={meta.id}
                    colorTheme={selectedColor}
                    language="vi"
                    data={sampleData}
                    variant="standard"
                    baseWidth={794}
                    baseHeight={1123}
                  />
                </div>
              </div>
              <button type="button" className="btn-outline-ink mx-auto mt-5 flex min-h-[46px] bg-white px-5" onClick={() => preview.current?.showModal()}>
                <ZoomIn size={19}/> Phóng to CV
              </button>
              <dialog ref={preview} aria-label="Xem CV cỡ lớn" className="m-auto w-[840px] max-w-[96vw] overflow-hidden rounded-2xl bg-paper shadow-xl backdrop:bg-black/60">
                <div className="flex items-center justify-between p-3 pl-5 font-bold text-ink">
                  {meta.name}
                  <button type="button" className="flex items-center gap-2 rounded-lg bg-white p-3" onClick={() => preview.current?.close()}>
                    Đóng <X size={19}/>
                  </button>
                </div>
                <div className="max-h-[75dvh] overflow-auto overscroll-contain" tabIndex={0}>
                  <div className="mx-auto w-[794px]">
                    <ScaledCvFrame displayStyle={displayStyle} templateId={meta.id} colorTheme={selectedColor} language="vi" data={sampleData} variant="standard" explicitWidth={794}/>
                  </div>
                </div>
              </dialog>
            </div>

            {/* Right: Metadata, Color Swatches, CTA, and Similar Templates */}
            <div className="flex flex-col pt-1">
              <div className="max-w-[540px]">
                <div className="flex items-center gap-3.5">
                  <BookIcon size={46} />
                  <h1 className="text-[27px] sm:text-[38px] pc:text-[44px] font-extrabold leading-tight tracking-tight text-ink-deep">
                    Mẫu CV {meta.name}
                  </h1>
                </div>
                <p className="mt-2 text-[20px] pc:text-[22px] text-ink-body">
                  {meta.detailSubtitle}
                </p>

                {/* Color Picker Swatches matching PC/03 */}
                <div className="mt-7">
                  <h2 className="text-[22px] font-bold text-ink">{t('templates.chooseColor')}</h2>
                  <div className="mt-3.5 grid grid-cols-3 gap-2 sm:gap-4">
                    {(displayStyle ? STUDIO_THEME_IDS : THEME_OPTIONS).map((themeKey) => {
                      const pal = COLOR_THEMES[themeKey];
                      const active = selectedColor === themeKey;
                      const label = displayStyle ? pal.label :
                        themeKey === 'mint'
                          ? t('templates.colorMint')
                          : themeKey === 'lilac'
                            ? t('templates.colorLilac')
                            : t('templates.colorCream');
                      return (
                        <button
                          key={themeKey}
                          type="button"
                          aria-pressed={active}
                        onClick={() => setSelectedColor(themeKey)}
                          className={`relative flex min-w-0 flex-col items-center rounded-[16px] border-2 bg-paper-card p-1.5 pb-2.5 transition-all ${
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
                          <span className="mt-2 text-[13px] sm:text-[15.5px] font-semibold text-ink">{label}</span>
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
                    className="btn-primary h-[52px] w-full sm:w-auto sm:min-w-[260px] rounded-[12px] px-7 text-[21px] font-bold"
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
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {similarTemplates.map((sim) => {
                    const simData =
                      sim.id === 'toi-gian' || sim.id === 'sang-tao' || sim.id === 'phan-tich'
                        ? SIMILAR_CARDS_DATA[sim.id as 'toi-gian' | 'sang-tao' | 'phan-tich']
                        : getDefaultDataForTemplate(sim.id as TemplateId);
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
                          baseHeight={1123}
                        />
                        <span className="block p-2 text-center font-semibold text-ink">{sim.name}</span>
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
