import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import { CameraProp, LeavesTopLeft } from '@/components/decorations/Decorations';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { refImg } from '@/assets/ref';
import { getDefaultDataForTemplate } from '@/content/sample-cvs';
import { TEMPLATES_META } from '@/cv-templates/themes';
import { filterTemplates, type FilterGroup } from '@/lib/templateFilter';

export const TemplatesPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const group = (searchParams.get('nhom') as FilterGroup) || 'tat-ca';

  const setFilter = (nextQ: string, nextGroup: FilterGroup) => {
    const params = new URLSearchParams();
    if (nextQ.trim()) params.set('q', nextQ);
    if (nextGroup !== 'tat-ca') params.set('nhom', nextGroup);
    setSearchParams(params, { replace: true });
  };

  const filtered = useMemo(() => filterTemplates(TEMPLATES_META, query, group), [query, group]);
  const topRow = filtered.filter((tpl) =>
    ['hanh-trinh', 'toi-gian', 'sang-tao', 'phan-tich'].includes(tpl.id),
  );
  const bottomRow = filtered.filter((tpl) => ['nghien-cuu', 'ky-thuat'].includes(tpl.id));

  const tabs: Array<{ id: FilterGroup; label: string }> = [
    { id: 'tat-ca', label: t('templates.filterAll') },
    { id: 'sinh-vien', label: t('templates.filterStudent') },
    { id: 'chuyen-nghiep', label: t('templates.filterPro') },
    { id: 'sang-tao', label: t('templates.filterCreative') },
  ];

  return (
    <>
      <PageMeta
        title="Thư viện mẫu CV – CareerID"
        description="Khám phá bộ sưu tập mẫu CV tiếng Việt chuyên nghiệp: Hành trình, Tối giản, Sáng tạo, Phân tích, Nghiên cứu, Kỹ thuật."
      />

      <div className="relative min-h-[968px] pb-12">
        <HeroBand variant="tall" />

        <div className="relative mx-auto max-w-[1536px] px-4 sm:px-6 lg:px-[40px] pc:pl-[40px] pc:pr-[28px]">
          <LeavesTopLeft className="hidden md:block absolute left-0 top-0 z-10 w-[235px]" />
          <CameraProp className="hidden lg:block absolute left-0 top-[102px] z-10 w-[132px] drop-shadow-md" />

          {/* Header & Search */}
          <div className="relative z-10 pt-[6px] text-center">
            <h1 className="text-[36px] sm:text-[48px] lg:text-[62px] font-extrabold leading-tight tracking-[-1.2px] text-ink-deep">
              {t('templates.title')}
            </h1>

            {/* Search bar (~770px wide x 42px tall matching PC/02) */}
            <div className="mx-auto mt-2.5 max-w-[770px]">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-5 h-5 w-5 text-ink-body" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setFilter(e.target.value, group)}
                  placeholder={t('templates.searchPlaceholder')}
                  aria-label={t('templates.searchPlaceholder')}
                  className="h-[42px] w-full rounded-full border border-paper-border/80 bg-white pl-14 pr-5 text-[19px] text-ink shadow-card-sm placeholder:text-ink-placeholder focus:border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-orange/20"
                />
              </div>
            </div>

            {/* Filter Tabs */}
            <div
              role="tablist"
              aria-label="Nhóm mẫu CV"
              className="mt-[24px] flex flex-wrap items-center justify-center gap-3 sm:gap-7"
            >
              {tabs.map((tab) => {
                const active = group === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(query, tab.id)}
                    className={`rounded-full px-6 py-1.5 text-[18px] sm:text-[20px] transition-all ${
                      active
                        ? 'bg-brand-orange font-bold text-white shadow-btn'
                        : 'bg-transparent font-medium text-ink hover:text-brand-orange'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Empty state */}
          {filtered.length === 0 ? (
            <div className="career-card relative z-10 mx-auto mt-12 max-w-lg p-10 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mint-active text-ink-forest">
                <SearchX className="h-8 w-8" />
              </div>
              <h2 className="mt-4 text-[24px] font-bold text-ink">{t('templates.emptyTitle')}</h2>
              <p className="mt-2 text-[16px] text-ink-muted">{t('templates.emptyDesc')}</p>
              <button
                type="button"
                onClick={() => setFilter('', 'tat-ca')}
                className="btn-primary mt-6 px-6 py-2.5 text-[16px]"
              >
                {t('templates.resetFilter')}
              </button>
            </div>
          ) : (
            <div className="relative z-10 mt-[30px] space-y-5">
              {/* Top 4-column grid matching PC/02 */}
              {topRow.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[362fr_362fr_362fr_340fr] gap-5 lg:gap-x-[14px]">
                  {topRow.map((tpl) => (
                    <article
                      key={tpl.id}
                      className="group flex flex-col"
                    >
                      {refImg(`lib-${tpl.id}`) ? (
                        <Link
                          to={`/mau-cv/${tpl.slug}`}
                          aria-label={`Xem mẫu ${tpl.name}`}
                          className="block transition-transform duration-200 group-hover:-translate-y-1.5"
                        >
                          <img
                            src={refImg(`lib-${tpl.id}`)}
                            alt={`Mẫu CV ${tpl.name}`}
                            className="block h-auto w-full"
                            draggable={false}
                          />
                        </Link>
                      ) : (
                        <Link
                          to={`/mau-cv/${tpl.slug}`}
                          className="block overflow-hidden rounded-[12px] border border-paper-border bg-white shadow-cv transition-transform duration-200 group-hover:-translate-y-1.5"
                        >
                          <ScaledCvFrame
                            templateId={tpl.id}
                            colorTheme={tpl.defaultTheme}
                            language="vi"
                            data={getDefaultDataForTemplate(tpl.id)}
                            variant="standard"
                            baseWidth={794}
                            baseHeight={1060}
                          />
                        </Link>
                      )}
                      <div className="mt-3 flex items-center justify-between gap-2 px-1">
                        <div className="min-w-0">
                          <h2 className="text-[22px] pc:text-[24px] font-extrabold leading-snug text-ink">
                            {tpl.name}
                          </h2>
                          <p className="truncate text-[13.5px] text-ink-muted">
                            {tpl.description}
                          </p>
                        </div>
                        <Link
                          to={`/mau-cv/${tpl.slug}`}
                          className="btn-primary h-[38px] shrink-0 rounded-[9px] px-4 text-[16px] font-semibold"
                        >
                          {t('templates.viewTemplate')}
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* Bottom 2 wide horizontal cards (Thao Vu & Hoang Vo matching PC/02!) */}
              {bottomRow.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-[685fr_712fr] pc:grid-cols-[685px_712px] gap-6 lg:gap-x-[25px] pt-1">
                  {bottomRow.map((tpl) => (
                    <article key={tpl.id} className="group flex flex-col">
                      {refImg(`lib-${tpl.id}`) ? (
                        <Link
                          to={`/mau-cv/${tpl.slug}`}
                          aria-label={`Xem mẫu ${tpl.name}`}
                          className="block transition-transform duration-200 group-hover:-translate-y-1"
                        >
                          <img
                            src={refImg(`lib-${tpl.id}`)}
                            alt={`Mẫu CV ${tpl.name}`}
                            className="block h-auto w-full"
                            draggable={false}
                          />
                        </Link>
                      ) : (
                        <Link
                          to={`/mau-cv/${tpl.slug}`}
                          className="block overflow-hidden rounded-[14px] border border-paper-border bg-white shadow-cv transition-transform duration-200 group-hover:-translate-y-1"
                        >
                          <ScaledCvFrame
                            templateId={tpl.id}
                            colorTheme={tpl.defaultTheme}
                            language="vi"
                            data={getDefaultDataForTemplate(tpl.id)}
                            variant="wide-banner"
                            baseWidth={794}
                            baseHeight={235}
                          />
                        </Link>
                      )}
                      <div className="mt-3 flex items-center justify-between gap-3 px-1">
                        <div>
                          <h2 className="text-[22px] font-extrabold text-ink">{tpl.name}</h2>
                          <p className="text-[14.5px] text-ink-muted">{tpl.description}</p>
                        </div>
                        <Link
                          to={`/mau-cv/${tpl.slug}`}
                          className="btn-primary h-[38px] shrink-0 rounded-[9px] px-5 text-[16px] font-semibold"
                        >
                          {t('templates.viewTemplate')}
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};
