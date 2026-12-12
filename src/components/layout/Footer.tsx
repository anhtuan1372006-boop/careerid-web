import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { setUiLanguage } from '@/i18n';
import { Modal } from '@/components/ui/Modal';

export const Footer: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);

  const toggleLang = () => {
    const next = i18n.language === 'en' ? 'vi' : 'en';
    setUiLanguage(next);
  };

  return (
    <>
      <footer className="relative z-10 mt-16 border-t border-paper-border bg-paper-deep/85 text-ink-body">
        <div className="mx-auto flex max-w-[1536px] flex-col gap-6 px-6 py-8 md:flex-row md:items-center md:justify-between lg:px-[62px]">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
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
            <p className="text-[13.5px] text-ink-muted">{t('footer.note')}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[14.5px] font-medium">
            <Link to="/mau-cv" className="hover:text-brand-orange transition-colors">
              {t('nav.templates')}
            </Link>
            <Link to="/huong-dan" className="hover:text-brand-orange transition-colors">
              {t('nav.guides')}
            </Link>
            <Link to="/blog" className="hover:text-brand-orange transition-colors">
              {t('nav.blog')}
            </Link>
            <Link to="/dang-nhap" className="hover:text-brand-orange transition-colors md:hidden">
              {t('nav.login')}
            </Link>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-brand-orange transition-colors"
            >
              {t('footer.terms')}
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-brand-orange transition-colors"
            >
              {t('footer.privacy')}
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="rounded-full border border-paper-border bg-paper-card px-3 py-1 text-[13px] font-semibold text-ink hover:border-brand-orange hover:text-brand-orange"
            >
              {i18n.language === 'en' ? 'VI' : 'EN'}
            </button>
            <span className="text-[13.5px] text-ink-muted">{t('brand.copyright')}</span>
          </div>
        </div>
      </footer>

      <Modal
        open={legalModal !== null}
        onClose={() => setLegalModal(null)}
        title={legalModal === 'terms' ? 'Điều khoản sử dụng' : 'Chính sách bảo mật'}
      >
        {legalModal === 'terms' ? (
          <div className="space-y-3 text-[15px] leading-relaxed text-ink-body">
            <p>
              CareerID cung cấp công cụ tạo, chỉnh sửa và xuất CV miễn phí phục vụ mục đích tìm việc và phát triển nghề nghiệp cá nhân.
            </p>
            <p>
              Người dùng chịu trách nhiệm về tính chính xác của thông tin cá nhân, kinh nghiệm làm việc, học vấn và hình ảnh tải lên CV của mình.
            </p>
            <p>
              Bạn được toàn quyền sử dụng, in ấn và chia sẻ các tệp PDF/PNG xuất từ CareerID cho nhà tuyển dụng.
            </p>
          </div>
        ) : (
          <div className="space-y-3 text-[15px] leading-relaxed text-ink-body">
            <p>
              Ở chế độ mặc định, toàn bộ dữ liệu CV và ảnh đại diện của bạn được lưu trực tiếp trên trình duyệt (localStorage & IndexedDB) và không gửi lên máy chủ bên thứ ba.
            </p>
            <p>
              Mật khẩu tài khoản được băm an toàn bằng thuật toán PBKDF2 kèm salt ngẫu nhiên thông qua Web Crypto API; CareerID không bao giờ lưu mật khẩu dạng văn bản thuần.
            </p>
            <p>
              Bạn có thể chỉnh sửa, tải xuống hoặc xóa hoàn toàn tài khoản và CV bất cứ lúc nào trong trang Tài khoản.
            </p>
          </div>
        )}
      </Modal>
    </>
  );
};
