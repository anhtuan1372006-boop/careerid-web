import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { HeroBand } from '@/components/layout/HeroBand';
import { BookIcon } from '@/components/ui/BookIcon';
import { PageMeta } from '@/components/ui/PageMeta';

export const NotFoundPage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <>
      <PageMeta title="404 – Trang không tồn tại – CareerID" />
      <div className="relative flex min-h-[75vh] items-center justify-center px-4 py-16">
        <HeroBand variant="tall" />
        <div className="career-card relative z-10 max-w-lg p-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-mint-active">
            <BookIcon size={40} />
          </div>
          <div className="mt-4 text-[64px] font-extrabold leading-none text-brand-orange">404</div>
          <h1 className="mt-2 text-[28px] font-extrabold text-ink-deep">{t('notFound.title')}</h1>
          <p className="mt-2 text-[16px] text-ink-body">{t('notFound.desc')}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-primary h-[48px] px-7 text-[17px]">
              <ArrowLeft className="h-5 w-5" />
              <span>{t('notFound.backHome')}</span>
            </Link>
            <Link to="/mau-cv" className="btn-outline-orange h-[48px] px-6 text-[17px]">
              {t('nav.templates')}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
