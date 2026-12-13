import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ASSETS } from '@/assets';
import { LeavesTopLeft } from '@/components/decorations/Decorations';
import { HeroBand } from '@/components/layout/HeroBand';
import { BookIcon } from '@/components/ui/BookIcon';
import { BrushUnderline } from '@/components/ui/BrushUnderline';
import { PageMeta } from '@/components/ui/PageMeta';
import { GUIDE_ARTICLES } from '@/content/guides';
import { normalizeSearch } from '@/lib/vietnamese';

export const GuidesPage: React.FC = () => {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const normQ = normalizeSearch(query);

  const filtered = useMemo(() => {
    if (!normQ) return GUIDE_ARTICLES;
    return GUIDE_ARTICLES.filter((g) => {
      const body = g.sections
        .map((s) => `${s.title} ${s.paragraphs.join(' ')}`)
        .join(' ');
      return normalizeSearch(`${g.cardTitle} ${g.title} ${g.summary} ${body}`).includes(normQ);
    });
  }, [normQ]);

  const topFour = normQ
    ? filtered.slice(0, 4)
    : GUIDE_ARTICLES.filter((g) => !g.featured).slice(0, 4);
  const featuredThree = normQ
    ? filtered.slice(4)
    : GUIDE_ARTICLES.filter((g) => g.featured).slice(0, 3);

  return (
    <>
      <PageMeta
        title="Hướng dẫn viết CV – CareerID"
        description="Hướng dẫn viết phần kinh nghiệm, trình bày dự án, CV cho người mới và soát lỗi trước khi gửi nhà tuyển dụng."
      />

      <div className="relative min-h-[968px] pb-14">
        <HeroBand variant="thin" />

        <div className="relative mx-auto max-w-[1536px] px-4 sm:px-6 lg:px-[38px]">
          <LeavesTopLeft className="hidden md:block absolute left-0 top-0 z-10 w-[135px]" />

          {/* Hero Mint Banner with thin orange border matching PC/12 */}
          <section className="relative z-10 pt-[28px] pc:pt-[58px]">
            <div className="relative flex flex-col lg:flex-row items-center justify-between overflow-visible rounded-[24px] border-[1.5px] border-brand-orange/55 bg-gradient-to-r from-[#CBF6E8] via-[#D8F8EE] to-[#E5FAF3] shadow-card-sm">
              {/* Left heading + search input */}
              <div className="relative z-10 w-full lg:w-[54%] px-6 py-7 sm:px-10 lg:py-8">
                <div className="flex items-center gap-4">
                  <BookIcon size={84} />
                  <div className="inline-block">
                    <h1 className="text-[34px] sm:text-[48px] pc:text-[58px] font-extrabold leading-none tracking-[-1.2px] text-ink-deep">
                      {t('guides.title')}
                    </h1>
                    <BrushUnderline color="orange" className="mt-1.5 w-[260px] sm:w-[390px]" />
                  </div>
                </div>

                {/* Search Pill with Orange Circular Arrow Button */}
                <form
                  onSubmit={(e) => e.preventDefault()}
                  className="mt-6 max-w-[615px]"
                >
                  <div className="relative flex items-center rounded-full border-[1.5px] border-brand-orange/60 bg-white p-1.5 pl-5 shadow-sm">
                    <Search className="h-[26px] w-[26px] shrink-0 text-ink" strokeWidth={2} />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t('guides.searchPlaceholder')}
                      aria-label={t('guides.searchPlaceholder')}
                      className="w-full bg-transparent px-[14px] text-[20.5px] text-ink placeholder:text-ink-placeholder focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Tìm hướng dẫn"
                      className="btn-primary h-[42px] w-[58px] shrink-0 rounded-full"
                    >
                      <ArrowRight className="h-5 w-5" />
                    </button>
                  </div>
                </form>
              </div>

              {/* Right photo (Nga Ho at café, sunglasses pop subtly above top border matching PC/12!) */}
              <div className="relative w-full lg:w-[48%] lg:-mt-[34px] self-end overflow-hidden rounded-b-[22px] lg:rounded-bl-none lg:rounded-r-[22px]">
                <img
                  src={ASSETS.guideHero}
                  alt="Nga Ho lập kế hoạch dự án và viết CV tại quán cà phê"
                  className="h-[220px] sm:h-[260px] lg:h-[282px] w-full object-cover object-top"
                />
              </div>
            </div>
          </section>

          {/* Search Empty State */}
          {filtered.length === 0 ? (
            <div className="career-card relative z-10 mx-auto mt-12 max-w-lg p-10 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mint-active text-ink-forest">
                <SearchX className="h-8 w-8" />
              </div>
              <h2 className="mt-4 text-[22px] font-bold text-ink">
                Không tìm thấy hướng dẫn phù hợp
              </h2>
              <p className="mt-2 text-[15.5px] text-ink-muted">
                Thử tìm bằng từ khóa ngắn hơn như &ldquo;kinh nghiệm&rdquo;, &ldquo;dự án&rdquo; hoặc &ldquo;checklist&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="btn-primary mt-5 px-5 py-2.5 text-[15.5px]"
              >
                Xem tất cả hướng dẫn
              </button>
            </div>
          ) : (
            <>
              {/* 4 Main Guide Cards matching PC/12 */}
              <section className="relative z-10 mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {topFour.map((guide, gi) => (
                  <Link
                    key={guide.slug}
                    to={`/huong-dan/${guide.slug}`}
                    className={`group flex flex-col overflow-hidden rounded-[14px] border border-paper-border shadow-card-sm ${gi % 2 === 1 ? 'bg-[#FBEFE3]' : 'bg-[#E4F7F0]'} transition hover:-translate-y-1.5 hover:shadow-card`}
                  >
                    <div className="h-[225px] pc:h-[246px] w-full overflow-hidden bg-white">
                      <img
                        src={guide.image}
                        alt={guide.cardTitle}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col items-center justify-between px-4 py-4 text-center">
                      <h2 className="text-[22px] pc:text-[24px] font-extrabold leading-snug text-ink-deep">
                        {guide.cardTitle}
                      </h2>
                      <span className="mt-2.5 inline-flex items-center gap-1.5 text-[18px] font-semibold text-brand-orange underline underline-offset-4">
                        <span>{t('guides.viewGuide')}</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                ))}
              </section>

              {/* Featured Guides Section matching PC/12 */}
              {featuredThree.length > 0 && (
                <section className="relative z-10 mt-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="h-9 w-[6px] rounded-full bg-brand-orange" aria-hidden="true" />
                      <h2 className="text-[28px] sm:text-[34px] font-extrabold text-ink-deep">
                        {t('guides.featuredTitle')}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAll((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-[19px] font-semibold text-brand-orange underline underline-offset-4 hover:brightness-90"
                    >
                      <span>{showAll ? 'Thu gọn danh sách' : t('guides.viewAll')}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {featuredThree.map((guide) => (
                      <Link
                        key={guide.slug}
                        to={`/huong-dan/${guide.slug}`}
                        className="group flex overflow-hidden rounded-[20px] border border-paper-border bg-[#E4F7F0] shadow-card-sm transition hover:-translate-y-1 hover:shadow-card"
                      >
                        <div className="w-[59%] shrink-0 overflow-hidden bg-white">
                          <img
                            src={guide.image}
                            alt={guide.cardTitle}
                            loading="lazy"
                            className="h-[174px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                          <h3 className="text-[18px] font-bold leading-[1.35] tracking-[-0.3px] text-ink-deep pc:text-[19.5px]">
                            {guide.cardTitle}
                          </h3>
                          <span className="mt-3 inline-flex items-center gap-1.5 text-[16.5px] font-semibold text-brand-orange underline underline-offset-4">
                            <span>{t('guides.viewGuide')}</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* Expanded full list when clicking "Xem tất cả hướng dẫn →" */}
              {showAll && (
                <section className="relative z-10 mt-10 border-t border-paper-border pt-7">
                  <h2 className="text-[26px] font-extrabold text-ink-deep">
                    Tất cả bài hướng dẫn ({GUIDE_ARTICLES.length})
                  </h2>
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {GUIDE_ARTICLES.map((g, idx) => (
                      <Link
                        key={g.slug}
                        to={`/huong-dan/${g.slug}`}
                        className="career-card flex items-start gap-4 p-4 hover:border-brand-border transition"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mint-active text-[16px] font-extrabold text-ink-deep">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-[18px] font-bold text-ink">{g.title}</div>
                          <p className="mt-1 text-[14.5px] text-ink-muted line-clamp-2">{g.summary}</p>
                        </div>
                        <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-brand-orange" />
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
};
