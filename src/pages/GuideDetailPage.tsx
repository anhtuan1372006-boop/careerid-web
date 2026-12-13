import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Home, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import { refImg } from '@/assets/ref';
import { PenProp, RibbonSlogan } from '@/components/decorations/Decorations';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { getGuideBySlug } from '@/content/guides';
import {
  getDefaultDataForTemplate,
  GUIDE_PHAM_TUAN_DATA,
  NGA_HO_PREVIEW_DATA,
} from '@/content/sample-cvs';
import { NotFoundPage } from './NotFoundPage';

export const GuideDetailPage: React.FC = () => {
  const { t } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const guide = slug ? getGuideBySlug(slug) : undefined;
  const [activeSecId, setActiveSecId] = useState<string>(guide?.sections[0]?.id || '');

  useEffect(() => {
    if (!guide) return;
    setActiveSecId(guide.sections[0]?.id || '');

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) {
          setActiveSecId(visible.target.id);
        }
      },
      { rootMargin: '-120px 0px -60% 0px', threshold: 0.1 },
    );

    guide.sections.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [guide]);

  if (!guide) {
    return <NotFoundPage />;
  }

  return (
    <>
      <PageMeta title={`${guide.title} – Hướng dẫn viết CV – CareerID`} description={guide.summary} />

      <div className="relative min-h-[968px] pb-16">
        <HeroBand variant="medium" />

        {/* Subtle bottom-left lilac corner + Pen matching PC/13 */}
        <div
          className="pointer-events-none hidden lg:block absolute left-0 bottom-0 z-0 h-[145px] w-[320px] rounded-tr-[180px] bg-lilac-blob/65"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-[1536px] px-4 sm:px-6 lg:px-[36px]">
          <RibbonSlogan className="hidden md:block absolute left-0 top-0 z-10 w-[355px] pc:w-[405px]" />
          <PenProp className="hidden xl:block absolute left-[16px] bottom-[8px] z-20 w-[235px]" />

          {/* Main 2-area layout matching PC/13: Left+Center article & Right Applied CV Templates */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1fr_412px] gap-8 pt-[54px] lg:pt-[62px] pc:grid-cols-[minmax(0,1fr)_415px] pc:gap-x-[50px] pc:pr-0 pc:pt-[96px]">
            {/* Left + Center Article Area */}
            <div>
              {/* Breadcrumb + H1 */}
              <div className="lg:pl-[180px]">
                <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[19px] text-ink-body">
                  <Link to="/" aria-label="Trang chủ" className="hover:text-brand-orange">
                    <Home className="h-[19px] w-[19px]" />
                  </Link>
                  <Link to="/huong-dan" className="hover:text-brand-orange">
                    {t('nav.guides')}
                  </Link>
                  <span className="text-ink-muted">/</span>
                  <span className="font-bold text-ink">{guide.breadcrumbLabel}</span>
                </nav>

                <h1 className="mt-[12px] text-[36px] sm:text-[48px] pc:text-[55px] font-extrabold leading-[1.12] tracking-[-1px] text-ink-deep">
                  {guide.title}
                </h1>
              </div>

              {/* Sticky TOC + Sections */}
              <div className="mt-5 grid grid-cols-1 items-start gap-6 md:grid-cols-[232px_1fr] pc:mt-[30px] pc:grid-cols-[232px_minmax(0,1fr)] pc:gap-x-[26px]">
                {/* Sticky Table of Contents matching PC/13 */}
                <aside className="md:sticky md:top-[80px] rounded-[20px] border border-paper-border bg-paper-card/95 p-4 shadow-card-sm">
                  <h2 className="px-2 text-[22px] font-extrabold text-ink">{t('guides.tocTitle')}</h2>
                  <nav aria-label="Mục lục bài viết" className="mt-3 space-y-1.5">
                    {guide.sections.map((sec) => {
                      const active = activeSecId === sec.id;
                      return (
                        <a
                          key={sec.id}
                          href={`#${sec.id}`}
                          onClick={() => setActiveSecId(sec.id)}
                          className={`relative block rounded-[8px] px-3 py-2 text-[15.5px] leading-snug transition ${
                            active
                              ? 'bg-brand-peachSoft font-bold text-brand-orange'
                              : 'font-medium text-ink-body hover:bg-paper-deep/60 hover:text-ink'
                          }`}
                        >
                          <span
                            className={`absolute left-1.5 top-2 bottom-2 w-[3.5px] rounded-full ${
                              active ? 'bg-brand-orange' : 'bg-ink-inputBorder/80'
                            }`}
                          />
                          <span className="pl-2 block">{sec.title}</span>
                        </a>
                      );
                    })}
                  </nav>
                </aside>

                {/* Article Sections */}
                <article className="space-y-[30px]">
                  {guide.sections.map((sec) => (
                    <section key={sec.id} id={sec.id} className="scroll-mt-24">
                      <div className="flex items-center gap-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B9F4E3] text-[22px] font-extrabold text-ink-deep">
                          {sec.number}
                        </span>
                        <h2 className="text-[26px] sm:text-[31px] font-extrabold leading-tight text-ink-deep">
                          {sec.title}
                        </h2>
                      </div>

                      <div className="mt-[10px] space-y-3 text-[18.5px] leading-[1.38] text-ink-body">
                        {sec.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>

                      {/* Comparison Example Card matching PC/13 */}
                      {sec.comparison && (
                        <div className="mt-[18px] rounded-[12px] border border-paper-border bg-paper-card p-[14px] shadow-card-sm">
                          <div className="flex flex-col sm:flex-row gap-4 items-start">
                            {sec.comparison.image && (
                              <img
                                src={sec.comparison.image}
                                alt=""
                                className={
                                  sec.comparison.isPostcard
                                    ? 'w-[148px] shrink-0 object-contain drop-shadow-sm'
                                    : 'h-[155px] w-[142px] shrink-0 rounded-[16px] object-cover shadow-sm'
                                }
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-[16px] leading-[1.35] text-ink">
                                <strong className="font-extrabold">
                                  {sec.comparison.caption.split(':')[0]}:
                                </strong>
                                {sec.comparison.caption.includes(':')
                                  ? sec.comparison.caption.slice(sec.comparison.caption.indexOf(':') + 1)
                                  : ''}
                              </p>

                              <div className="mt-3.5 grid grid-cols-1 xl:grid-cols-[1fr_auto_1fr] items-center gap-3">
                                {/* Red "Chưa phù hợp" Box */}
                                <div className="h-full rounded-[8px] bg-feedback-badBg px-[14px] py-[12px]">
                                  <div className="flex items-center gap-1.5 text-[17px] font-extrabold text-feedback-badText">
                                    <X className="h-5 w-5 stroke-[2.8]" />
                                    <span>{sec.comparison.badTitle}</span>
                                  </div>
                                  {sec.comparison.badCompany && (
                                    <div className="mt-2">
                                      <div className="text-[14.5px] font-bold text-ink">
                                        {sec.comparison.badCompany}
                                      </div>
                                      <div className="text-[13.5px] text-ink-muted">
                                        {sec.comparison.badRole}
                                      </div>
                                    </div>
                                  )}
                                  <ul className="mt-[8px] space-y-1 text-[14px] leading-[1.35] text-ink-body">
                                    {sec.comparison.badPoints.map((pt, i) => (
                                      <li key={i} className="flex items-start gap-2">
                                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
                                        <span>{pt}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                <div className="flex justify-center">
                                  <ArrowRight className="h-6 w-6 text-brand-orange rotate-90 xl:rotate-0" />
                                </div>

                                {/* Green "Phù hợp hơn" Box with celebratory orange ticks */}
                                <div className="relative h-full rounded-[8px] bg-feedback-goodBg px-[14px] py-[12px]">
                                  {/* 3 celebratory tiny orange lines matching PC/13 */}
                                  <svg
                                    width="26"
                                    height="24"
                                    viewBox="0 0 26 24"
                                    className="pointer-events-none absolute -right-1 -top-3 text-brand-orange"
                                    aria-hidden="true"
                                  >
                                    <path
                                      d="M4 12L8 3M13 15L20 7M16 21L24 18"
                                      stroke="currentColor"
                                      strokeWidth="2.5"
                                      strokeLinecap="round"
                                    />
                                  </svg>
                                  <div className="flex items-center gap-1.5 text-[17px] font-extrabold text-feedback-goodText">
                                    <CheckCircle2 className="h-5 w-5" />
                                    <span>{sec.comparison.goodTitle}</span>
                                  </div>
                                  {sec.comparison.goodCompany && (
                                    <div className="mt-2">
                                      <div className="text-[14.5px] font-bold text-ink">
                                        {sec.comparison.goodCompany}
                                      </div>
                                      <div className="text-[13.5px] text-ink-muted">
                                        {sec.comparison.goodRole}
                                      </div>
                                    </div>
                                  )}
                                  <ul className="mt-[8px] space-y-1 text-[14px] leading-[1.35] text-ink-body">
                                    {sec.comparison.goodPoints.map((pt, i) => (
                                      <li key={i} className="flex items-start gap-2">
                                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-orange" />
                                        <span>{pt}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {sec.tips && sec.tips.length > 0 && (
                        <ul className="mt-4 space-y-2 rounded-[16px] border border-mint-line/40 bg-mint-active/45 p-5 text-[16px] text-ink-body">
                          {sec.tips.map((tip, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-feedback-goodText" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  ))}
                </article>
              </div>
            </div>

            {/* Right Sidebar: "Mẫu CV áp dụng" matching PC/13 */}
            <aside className="space-y-4 pc:-mt-[34px]">
              <div>
                <h2 className="text-[30px] font-extrabold leading-tight text-ink-deep">
                  {t('guides.appliedTemplates')}
                </h2>
                <p className="mt-1.5 text-[17.5px] leading-snug text-ink-body">
                  {t('guides.appliedTemplatesDesc')}
                </p>
              </div>

              <div className="space-y-5">
                {guide.relatedTemplates.map((tplId, idx) => {
                  const data =
                    tplId === 'hanh-trinh'
                      ? NGA_HO_PREVIEW_DATA
                      : tplId === 'phan-tich'
                        ? GUIDE_PHAM_TUAN_DATA
                        : getDefaultDataForTemplate(tplId);
                  return (
                    <div key={`${tplId}-${idx}`} className="flex flex-col items-center">
                      <Link
                        to={`/mau-cv/${tplId}`}
                        className="block w-full overflow-hidden rounded-[6px] bg-white shadow-[0_6px_18px_-8px_rgba(0,0,0,0.3)] transition hover:-translate-y-1"
                      >
                        {refImg(`guide-${tplId}`) ? (
                          <img src={refImg(`guide-${tplId}`)} alt="" className="block w-full" />
                        ) : (
                          <ScaledCvFrame
                            templateId={tplId}
                            colorTheme="mint"
                            language="vi"
                            data={data}
                            variant={
                              tplId === 'hanh-trinh'
                                ? 'preview-rich'
                                : tplId === 'phan-tich'
                                  ? 'guide-sample'
                                  : 'standard'
                            }
                            baseWidth={794}
                            baseHeight={630}
                          />
                        )}
                      </Link>
                      <Link
                        to={`/tao-cv?mau=${tplId}`}
                        className="btn-primary mt-[10px] h-[34px] min-w-[190px] rounded-[7px] px-6 text-[18.5px] font-semibold"
                      >
                        <span>{t('guides.useCvTemplate')}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  );
                })}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
};
