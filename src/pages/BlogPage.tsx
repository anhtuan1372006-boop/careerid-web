import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Briefcase, FileText, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LeavesTopLeft } from '@/components/decorations/Decorations';
import { HeroBand } from '@/components/layout/HeroBand';
import { BrushUnderline } from '@/components/ui/BrushUnderline';
import { PageMeta } from '@/components/ui/PageMeta';
import { BLOG_ARTICLES } from '@/content/blog';
import type { BlogCategory } from '@/types/content';

type CategoryFilter = 'tat-ca' | BlogCategory;

export const BlogPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [visibleCount, setVisibleCount] = useState(3);

  const activeCategory = (searchParams.get('chuyen-muc') as CategoryFilter) || 'tat-ca';

  const setCategory = (cat: CategoryFilter) => {
    setVisibleCount(3);
    setSearchParams(cat === 'tat-ca' ? {} : { 'chuyen-muc': cat }, { replace: true });
  };

  const filtered = useMemo(() => {
    if (activeCategory === 'tat-ca') return BLOG_ARTICLES;
    return BLOG_ARTICLES.filter((post) => post.category === activeCategory);
  }, [activeCategory]);

  const featuredPost = filtered[0] || BLOG_ARTICLES[0];
  const gridPosts = filtered.slice(1, 1 + visibleCount);
  const hasMore = filtered.length > 1 + visibleCount;

  const chips: Array<{ id: CategoryFilter; label: string; icon?: React.ReactNode }> = [
    { id: 'tat-ca', label: t('blog.all') },
    { id: 'viet-cv', label: t('blog.writeCv'), icon: <FileText className="h-[24px] w-[24px]" strokeWidth={1.7} /> },
    { id: 'ung-tuyen', label: t('blog.apply'), icon: <Send className="h-[24px] w-[24px]" strokeWidth={1.7} /> },
    { id: 'chuyen-nghe', label: t('blog.career'), icon: <Briefcase className="h-[24px] w-[24px]" strokeWidth={1.7} /> },
  ];

  return (
    <>
      <PageMeta
        title="Blog CareerID – Kinh nghiệm viết CV & ứng tuyển"
        description="Kinh nghiệm viết CV, trình bày dự án, ứng tuyển và phát triển nghề nghiệp trên CareerID."
      />

      <div className="relative min-h-[968px] pb-14">
        <HeroBand variant="thin" />

        <div className="relative mx-auto max-w-[1536px] px-4 sm:px-6 lg:px-[35px]">
          <LeavesTopLeft className="hidden md:block absolute left-0 top-0 z-10 w-[130px]" />

          {/* Header Row + Category Filter Chips matching PC/14 */}
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-4 pt-[20px] lg:pl-[46px] pc:pt-[36px]">
            <div>
              <div className="inline-block">
                <h1 className="text-[42px] sm:text-[54px] pc:text-[64px] font-extrabold leading-none tracking-[-1.2px] text-ink-deep">
                  {t('blog.title')}
                </h1>
                <BrushUnderline color="orange" className="mt-1 w-[260px] sm:w-[445px]" />
              </div>
              <p className="mt-[6px] text-[19px] text-ink-body sm:text-[21px]">{t('blog.subtitle')}</p>
            </div>

            <div className="flex flex-wrap items-center gap-[12px] pb-1 pc:mt-[28px]">
              {chips.map((ch) => {
                const active = activeCategory === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setCategory(ch.id)}
                    className={`inline-flex h-[52px] items-center gap-[12px] rounded-[10px] px-[24px] text-[18px] sm:text-[20.5px] transition ${
                      active
                        ? 'bg-brand-orange font-bold text-white shadow-btn'
                        : 'bg-[#E2F2EC] font-medium text-ink hover:bg-mint-active'
                    }`}
                  >
                    {ch.icon}
                    <span>{ch.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Featured Hero Blog Card matching PC/14 */}
          {featuredPost && (
            <section className="relative z-10 mt-4 overflow-hidden rounded-[20px] pc:mt-[16px] border border-paper-border bg-[#C8F5E7] shadow-card">
              <div className="grid grid-cols-1 lg:grid-cols-[1.92fr_1fr] pc:grid-cols-[996px_minmax(0,1fr)]">
                <Link to={`/blog/${featuredPost.slug}`} className="block h-full overflow-hidden bg-white">
                  <img
                    src={featuredPost.cardImage}
                    alt={featuredPost.title}
                    className="h-[260px] w-full object-cover sm:h-[340px] lg:h-full lg:min-h-[420px] pc:min-h-[462px] transition-transform duration-300 hover:scale-[1.02]"
                  />
                </Link>

                <div className="flex flex-col justify-between p-5 sm:p-7 pc:px-[30px] pc:pb-[50px] pc:pt-[20px]">
                  <div>
                    <span className="inline-block rounded-full bg-brand-peach px-4 py-1 text-[16px] font-bold text-brand-orange">
                      {featuredPost.categoryLabel}
                    </span>

                    <Link to={`/blog/${featuredPost.slug}`} className="block mt-3">
                      <h2 className="text-[32px] font-extrabold leading-[1.12] tracking-[-1px] sm:text-[45px] text-ink-deep hover:text-brand-orange transition-colors">
                        {featuredPost.title}
                      </h2>
                    </Link>

                    <p className="mt-[16px] text-[15.5px] leading-[1.36] tracking-[-0.1px] text-ink-body">
                      {featuredPost.excerpt}
                    </p>

                    {/* Author strip */}
                    <div className="mt-5 flex items-center gap-3.5">
                      <img
                        src={featuredPost.author.avatar}
                        alt={featuredPost.author.name}
                        className="h-14 w-14 rounded-full object-cover ring-2 ring-white shadow-sm"
                      />
                      <div>
                        <div className="text-[19px] font-extrabold text-ink">
                          {featuredPost.author.name}
                        </div>
                        <div className="text-[16px] font-semibold text-brand-orange">
                          {featuredPost.author.role}
                        </div>
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/blog/${featuredPost.slug}`}
                    className="btn-primary mt-6 h-[52px] w-full rounded-[9px] text-[23px] font-bold"
                  >
                    <span>{t('blog.readPost')}</span>
                    <ArrowRight className="h-6 w-6" />
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* 3-Column Articles Grid matching PC/14 */}
          {gridPosts.length > 0 && (
            <section className="relative z-10 mt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
              {gridPosts.map((post) => (
                <Link
                  key={post.slug}
                  to={`/blog/${post.slug}`}
                  className="group flex flex-col overflow-hidden rounded-[20px] border border-paper-border bg-paper-card shadow-card-sm transition hover:-translate-y-1.5 hover:shadow-card"
                >
                  <div className="h-[214px] w-full overflow-hidden bg-white">
                    <img
                      src={post.cardImage}
                      alt={post.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between px-4 pb-3 pt-2">
                    <div>
                      <span className="inline-block rounded-full bg-brand-peach px-3.5 py-0.5 text-[15px] font-bold text-brand-orange">
                        {post.categoryLabel}
                      </span>
                      <h3 className="mt-[6px] text-[22px] tracking-[-0.4px] pc:text-[25px] font-extrabold leading-snug text-ink-deep group-hover:text-brand-orange transition-colors">
                        {post.title}
                      </h3>
                    </div>
                    <div className="mt-2 flex items-end justify-between gap-3">
                      <p className="text-[14.5px] leading-snug text-ink-body line-clamp-2">
                        {post.excerpt}
                      </p>
                      <ArrowRight className="h-6 w-6 shrink-0 text-brand-orange transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              ))}
            </section>
          )}

          {hasMore && (
            <div className="relative z-10 mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + 3)}
                className="btn-outline-orange h-[48px] rounded-[12px] px-8 text-[18px] font-bold"
              >
                {t('blog.loadMore')}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
