import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, FileText, LogOut, User as UserIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ASSETS } from '@/assets';
import type { PublicUser } from '@/types/auth';

export type NavKey = 'home' | 'templates' | 'guides' | 'blog' | 'none';

function resolveActiveNav(pathname: string): NavKey {
  if (pathname === '/' || pathname === '') return 'home';
  if (
    pathname === '/cv-cua-toi' ||
    pathname === '/dang-nhap' ||
    pathname === '/dang-ky' ||
    pathname === '/quen-mat-khau' ||
    pathname === '/dat-lai-mat-khau'
  ) {
    return 'home';
  }
  if (
    pathname.startsWith('/mau-cv') ||
    /^\/cv\/[^/]+\/xem-truoc/.test(pathname)
  ) {
    return 'templates';
  }
  if (pathname.startsWith('/huong-dan')) return 'guides';
  if (pathname.startsWith('/blog')) return 'blog';
  // /tao-cv, /cv/:id/chinh-sua, /tai-khoan => no underline per design spec section 9
  return 'none';
}

interface HeaderProps {
  user?: PublicUser | null;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const activeKey = resolveActiveNav(location.pathname);

  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const navItems: Array<{ key: NavKey; label: string; to: string }> = [
    { key: 'home', label: t('nav.home'), to: '/' },
    { key: 'templates', label: t('nav.templates'), to: '/mau-cv' },
    { key: 'guides', label: t('nav.guides'), to: '/huong-dan' },
    { key: 'blog', label: t('nav.blog'), to: '/blog' },
  ];

  const handleLogout = () => {
    setMenuOpen(false);
    onLogout?.();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-paper-header/95 backdrop-blur-sm border-b border-paper-border/40">
      <div className="relative mx-auto flex h-[56px] max-w-[1536px] items-center justify-between px-2.5 sm:px-6 lg:px-[44px] pc:px-[58px]">
        {/* Brand Logo */}
        <Link
          to="/"
          className="relative z-10 shrink-0 font-sans text-[19px] sm:text-[28px] lg:text-[32px] pc:text-[34px] font-extrabold leading-none tracking-[-0.03em] text-ink"
          aria-label="CareerID Trang chủ"
        >
          Career<span className="text-brand-id">ID</span>
        </Link>

        {/* Center Navigation (4 links, centered on desktop matching PC 01-15, full-fit on 430px mobile & 1024px laptop) */}
        <nav
          aria-label="Điều hướng chính"
          className="no-scrollbar mx-1.5 flex items-center gap-2.5 sm:gap-6 lg:gap-7 xl:absolute xl:left-1/2 xl:mx-0 xl:-translate-x-1/2 xl:gap-[52px] pc:gap-[68px] overflow-x-auto py-1"
        >
          {navItems.map((item) => {
            const isActive = activeKey === item.key;
            return (
              <Link
                key={item.key}
                to={item.to}
                className={`relative shrink-0 whitespace-nowrap text-[12.5px] sm:text-[15.5px] lg:text-[17px] xl:text-[19px] font-medium transition-colors ${
                  isActive ? 'text-ink font-semibold' : 'text-ink/90 hover:text-brand-orange'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute -bottom-[8px] lg:-bottom-[12px] -left-1 -right-1 lg:-left-2 lg:-right-2 h-[3px] rounded-full bg-brand-orange"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="relative z-10 flex shrink-0 items-center gap-2 sm:gap-5 lg:gap-6 xl:gap-7">
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-1.5 text-ink hover:bg-paper-deep/70 transition-colors"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <img
                  src={user.avatar || ASSETS.ngaHoAvatar}
                  alt={user.fullName}
                  className="h-7 w-7 sm:h-8 sm:w-8 lg:h-9 lg:w-9 rounded-full object-cover ring-2 ring-paper-border"
                />
                <span className="hidden md:inline text-[17px] lg:text-[19px] font-medium text-ink">
                  {user.fullName}
                </span>
                <ChevronDown className="hidden md:inline h-4 w-4 text-ink-body" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 rounded-[16px] border border-paper-border bg-paper-card p-1.5 shadow-card-lg"
                >
                  <div className="border-b border-paper-border/70 px-3 py-2 md:hidden">
                    <p className="text-[14px] font-bold text-ink truncate">{user.fullName}</p>
                    <p className="text-[12px] text-ink-muted truncate">{user.email}</p>
                  </div>
                  <Link
                    role="menuitem"
                    to="/cv-cua-toi"
                    className="flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[15px] font-medium text-ink hover:bg-brand-peachSoft hover:text-brand-orange"
                  >
                    <FileText className="h-4 w-4" />
                    {t('nav.myCvs')}
                  </Link>
                  <Link
                    role="menuitem"
                    to="/tai-khoan"
                    className="flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[15px] font-medium text-ink hover:bg-brand-peachSoft hover:text-brand-orange"
                  >
                    <UserIcon className="h-4 w-4" />
                    {t('nav.account')}
                  </Link>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-left text-[15px] font-medium text-feedback-badText hover:bg-feedback-badBg"
                  >
                    <LogOut className="h-4 w-4" />
                    {t('nav.logout')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/dang-nhap"
              className="hidden md:inline-block whitespace-nowrap text-[17px] lg:text-[19px] font-medium text-ink hover:text-brand-orange transition-colors"
            >
              {t('nav.login')}
            </Link>
          )}

          <Link
            to="/tao-cv"
            className="btn-primary h-[30px] sm:h-[36px] lg:h-[40px] px-2.5 sm:px-5 lg:w-[132px] rounded-[8px] lg:rounded-[10px] text-[12.5px] sm:text-[16px] lg:text-[20px] font-semibold whitespace-nowrap"
          >
            {t('nav.createCv')}
          </Link>
        </div>
      </div>
    </header>
  );
};
