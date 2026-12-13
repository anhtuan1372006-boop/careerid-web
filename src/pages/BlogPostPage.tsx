import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BarChart3, Sparkles, Target, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import { refImg } from '@/assets/ref';
import { LeavesTopLeft } from '@/components/decorations/Decorations';
import { HeroBand } from '@/components/layout/HeroBand';
import { BrushUnderline } from '@/components/ui/BrushUnderline';
import { PageMeta } from '@/components/ui/PageMeta';
import { BLOG_ARTICLES, getBlogBySlug } from '@/content/blog';
import {
  BLOG_HOANG_VO_DATA,
  BLOG_NGA_HO_DATA,
  getDefaultDataForTemplate,
} from '@/content/sample-cvs';
import { NotFoundPage } from './NotFoundPage';

function TipIcon({ icon }: { icon: 'user' | 'chart' | 'sparkles' | 'target' }) {
  const cls = 'h-7 w-7 text-brand-orange';
  switch (icon) {
    case 'user':
      return <User className={cls} />;
    case 'chart':
      return <BarChart3 className={cls} />;
    case 'target':
      return <Target className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

export const BlogPostPage: React.FC = () => {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getBlogBySlug(slug) : undefined;

  if (!post) {
    return <NotFoundPage />;
  }

  const relatedPosts = BLOG_ARTICLES.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <>
      <PageMeta title={`${post.title} – Blog CareerID`} description={post.excerpt} />

      <div className="relative min-h-[968px] pb-16">
        <HeroBand variant="thin" />

        <div className="relative mx-auto max-w-[1536px] px-4 sm:px-6 lg:px-[45px]">
          <LeavesTopLeft className="hidden md:block absolute left-0 top-0 z-10 w-[130px]" />

          {/* Main 2-Column Article + Sticky CV Examples matching PC/15 */}
          <div className="relative z-10 grid grid-cols-1 items-start gap-8 pt-[18px] lg:grid-cols-[1fr_520px] pc:grid-cols-[minmax(0,1fr)_520px] pc:gap-x-[60px] pc:pt-[42px]">
            {/* Left Article Column */}
            <article className="relative z-20 min-w-0 lg:pl-[22px]">
              <div>
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-2 pl-[44px] text-[19px] font-medium text-brand-orange hover:underline"
                >
                  <ArrowLeft className="h-5 w-5" />
                  <span>{t('blog.backToBlog')}</span>
                </Link>
              </div>

              <div className="mt-1.5 inline-block">
                <h1 className="text-[36px] sm:text-[48px] pc:text-[54px] font-extrabold leading-[1.08] tracking-[-1.2px] text-ink-deep">
                  {post.title}
                </h1>
                <BrushUnderline color="orange" className="mt-1 w-[260px] sm:w-[440px]" />
              </div>

              <p className="mt-[14px] text-[17px] leading-[1.38] text-ink-body">{post.intro}</p>

              {/* Hero photo */}
              <div className="mt-3.5 overflow-hidden rounded-[18px] shadow-card">
                <img
                  src={post.heroImage}
                  alt={post.title}
                  className="h-[220px] w-full object-cover sm:h-[280px] pc:h-[308px]"
                />
              </div>

              {/* Highlight section: e.g., "Dự án: City Walk Chợ Lớn" */}
              <div className="mt-4">
                <div className="flex items-center gap-3">
                  <span className="h-8 w-[6px] rounded-full bg-brand-orange" aria-hidden="true" />
                  <h2 className="text-[26px] sm:text-[31px] font-extrabold text-ink-deep">
                    {post.highlightSectionTitle}
                  </h2>
                </div>
                <div className="mt-[8px] space-y-2.5 text-[16.5px] leading-[1.4] text-ink-body">
                  {post.highlightParagraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>

              {/* 2 Tip Cards matching PC/15 ("Nêu vai trò của bạn" & "Cho thấy kết quả") */}
              <div className="mt-[14px] grid grid-cols-1 gap-[10px] sm:grid-cols-2">
                {post.tipCards.map((card, idx) => (
                  <div
                    key={card.title}
                    className={`rounded-[12px] border border-paper-border px-[16px] py-[12px] shadow-card-sm ${
                      idx === 0 ? 'bg-[#E3F6EF]' : 'bg-[#FDF1E4]'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-brand-peach">
                        <TipIcon icon={card.icon} />
                      </div>
                      <div>
                        <h3 className="text-[23px] font-bold tracking-[-0.3px] text-ink-deep">{card.title}</h3>
                        <p className="mt-1 text-[15px] leading-snug text-ink-body">
                          {card.description}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 flex items-start gap-2 text-[15px] leading-snug text-ink">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-orange" />
                      <span>{card.example}</span>
                    </p>
                  </div>
                ))}
              </div>

              {/* Bottom 2 Images (Map + Close-up CV matching PC/15) */}
              {post.bottomImages && (
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-[1.28fr_1fr] gap-4">
                  <img
                    src={post.bottomImages[0]}
                    alt="Bản đồ tuyến City Walk Chợ Lớn"
                    loading="lazy"
                    className="h-[195px] w-full rounded-[16px] object-cover shadow-card-sm"
                  />
                  <img
                    src={post.bottomImages[1]}
                    alt="Cận cảnh trình bày dự án trong CV"
                    loading="lazy"
                    className="h-[195px] w-full rounded-[16px] object-cover shadow-card-sm"
                  />
                </div>
              )}

              {/* Extra deep-dive sections */}
              {post.extraSections.map((sec) => (
                <div key={sec.heading} className="mt-8 space-y-3">
                  <h2 className="text-[24px] font-extrabold text-ink-deep">{sec.heading}</h2>
                  {sec.paragraphs.map((p, i) => (
                    <p key={i} className="text-[17.5px] leading-relaxed text-ink-body">
                      {p}
                    </p>
                  ))}
                  {sec.bullets && (
                    <ul className="space-y-2 rounded-[16px] border border-paper-border bg-paper-card p-5 text-[16px] text-ink-body">
                      {sec.bullets.map((b, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-orange" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </article>

            {/* Right Sticky Mint CV Showcase Sidebar matching PC/15 */}
            <aside className="lg:sticky lg:top-[76px] rounded-[20px] pc:-mt-[2px] border border-mint-line/35 bg-[#CBF5E8] p-5 sm:p-6 shadow-card-sm">
              <div className="flex items-center gap-3">
                <span className="h-8 w-[6px] rounded-full bg-brand-orange" aria-hidden="true" />
                <h2 className="text-[30px] font-extrabold text-ink-deep">{t('blog.sampleCvs')}</h2>
              </div>
              <p className="mt-1.5 max-w-[360px] text-[17px] leading-snug text-ink-body">
                {t('blog.sampleCvsDesc')}
              </p>

              <div className="mt-[16px] space-y-[12px]">
                {post.sampleTemplates.map((tplId, idx) => {
                  const data =
                    tplId === 'hanh-trinh'
                      ? BLOG_NGA_HO_DATA
                      : tplId === 'ky-thuat'
                        ? BLOG_HOANG_VO_DATA
                        : getDefaultDataForTemplate(tplId);
                  return (
                    <Link
                      key={`${tplId}-${idx}`}
                      to={`/mau-cv/${tplId}`}
                      className="block overflow-hidden rounded-[10px] bg-white shadow-[0_6px_16px_-8px_rgba(0,0,0,0.25)] transition hover:-translate-y-1"
                    >
                      {refImg(`blog-${tplId}`) ? (
                        <img src={refImg(`blog-${tplId}`)} alt="" className="block w-full" />
                      ) : (
                        <ScaledCvFrame
                          templateId={tplId}
                          colorTheme="mint"
                          language="vi"
                          data={data}
                          variant="blog-sample"
                          baseWidth={794}
                          baseHeight={585}
                        />
                      )}
                    </Link>
                  );
                })}
              </div>

              <Link
                to="/mau-cv"
                className="btn-primary mt-[18px] h-[46px] w-full rounded-[9px] text-[23px] font-semibold"
              >
                <span>{t('blog.viewTemplates')}</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
            </aside>
          </div>

          {/* Related Articles Section */}
          <section className="relative z-10 mt-14 border-t border-paper-border pt-9">
            <div className="flex items-center gap-3">
              <span className="h-8 w-[6px] rounded-full bg-brand-orange" aria-hidden="true" />
              <h2 className="text-[28px] sm:text-[32px] font-extrabold text-ink-deep">
                {t('blog.relatedPosts')}
              </h2>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedPosts.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/blog/${rel.slug}`}
                  className="group flex flex-col overflow-hidden rounded-[20px] border border-paper-border bg-paper-card shadow-card-sm transition hover:-translate-y-1 hover:shadow-card"
                >
                  <div className="h-[190px] w-full overflow-hidden bg-white">
                    <img
                      src={rel.cardImage}
                      alt={rel.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="inline-block rounded-full bg-brand-peach px-3 py-0.5 text-[14px] font-bold text-brand-orange">
                        {rel.categoryLabel}
                      </span>
                      <h3 className="mt-2 text-[21px] font-extrabold text-ink-deep group-hover:text-brand-orange">
                        {rel.title}
                      </h3>
                    </div>
                    <div className="mt-2 flex items-end justify-between gap-2">
                      <p className="text-[15px] text-ink-body line-clamp-2">{rel.excerpt}</p>
                      <ArrowRight className="h-5 w-5 shrink-0 text-brand-orange" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
};
