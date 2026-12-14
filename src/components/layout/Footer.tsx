import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookIcon } from '@/components/ui/BookIcon';
import { setUiLanguage } from '@/i18n';

export const Footer: React.FC = () => {
  const { t, i18n } = useTranslation();

  const toggleLang = () => {
    const next = i18n.language === 'en' ? 'vi' : 'en';
    setUiLanguage(next);
  };

  return (
    <footer className="relative z-10 mt-16 border-t border-paper-border bg-paper-deep/85 text-ink-body">
      <div className="mx-auto flex max-w-[1536px] flex-col gap-6 px-6 py-8 md:flex-row md:items-center md:justify-between lg:px-[62px]">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <BookIcon size={24} />
            <Link
              to="/"
              className="font-sans text-[24px] font-extrabold tracking-[-0.03em] text-ink"
            >
              Career<span className="text-brand-id">ID</span>
            </Link>
            <span className="font-script text-[20px] font-bold text-ink-forest">
              {t('brand.slogan')}
            </span>
          </div>
          <p className="text-[13.5px] text-ink-muted">
            8 học kỳ → 1 hồ sơ số → nhiều CV · Nhóm dự án CareerID, Khoa CNTT – Trường Đại học Nghệ An.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] font-medium">
          <Link to="/dang-nhap" className="hover:text-brand-orange transition-colors">
            {t('nav.login')}
          </Link>
          <Link to="/mau-cv" className="hover:text-brand-orange transition-colors">
            {t('nav.templates')}
          </Link>
          <Link to="/quy-trinh" className="hover:text-brand-orange transition-colors">
            Hồ sơ số & Mức tin cậy
          </Link>
          <Link to="/cv-so-mau" className="font-bold text-[#C2410C] hover:text-brand-orange transition-colors">
            CV số mẫu
          </Link>
          <Link to="/ho-so-mau" className="hover:text-brand-orange transition-colors">
            Hồ sơ mẫu QR
          </Link>
          <Link to="/tra-cuu" className="hover:text-brand-orange transition-colors">
            Tra cứu chứng nhận
          </Link>
          <Link to="/goi-dich-vu" className="hover:text-brand-orange transition-colors">
            Gói dịch vụ
          </Link>
          <Link to="/chuong-trinh-khoa" className="hover:text-brand-orange transition-colors">
            Chương trình khoa
          </Link>
          <Link to="/huong-dan" className="hover:text-brand-orange transition-colors">
            {t('nav.guides')}
          </Link>
          <Link to="/blog" className="hover:text-brand-orange transition-colors">
            {t('nav.blog')}
          </Link>
          <Link to="/dieu-khoan" className="hover:text-brand-orange transition-colors">
            Pháp lý & Bảo mật
          </Link>
          <Link to="/van-hanh" className="hover:text-brand-orange transition-colors">
            Cổng Đối tác
          </Link>
          <button
            type="button"
            onClick={toggleLang}
            className="rounded-full border border-paper-border bg-paper-card px-3 py-1 text-[13px] font-semibold text-ink hover:border-brand-orange hover:text-brand-orange"
          >
            {i18n.language === 'en' ? 'VI' : 'EN'}
          </button>
          <span className="text-[13px] text-ink-muted">© 2026 CareerID</span>
        </div>
      </div>
    </footer>
  );
};
