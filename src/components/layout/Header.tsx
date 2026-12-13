import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  CalendarRange,
  ChevronDown,
  Cloud,
  FileText,
  HardDrive,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Share2,
  Shield,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ASSETS } from '@/assets';
import { BookIcon } from '@/components/ui/BookIcon';
import { useAuthStore } from '@/store/useAuthStore';
import type { PublicUser } from '@/types/auth';

export type NavKey = 'home' | 'templates' | 'portfolio' | 'guides' | 'blog' | 'none';

function resolveActiveNav(pathname: string): NavKey {
  if (pathname === '/' || pathname === '') return 'home';
  if (pathname.startsWith('/mau-cv') || /^\/cv\/[^/]+\/xem-truoc/.test(pathname)) {
    return 'templates';
  }
  if (
    pathname.startsWith('/ho-so') ||
    pathname.startsWith('/hoc-ky') ||
    pathname.startsWith('/trai-nghiem') ||
    pathname.startsWith('/chi-tiet') ||
    pathname.startsWith('/ky-nang') ||
    pathname.startsWith('/theo-vi-tri') ||
    pathname.startsWith('/chia-se') ||
    pathname.startsWith('/chung-nhan') ||
    pathname.startsWith('/quy-trinh')
  ) {
    return 'portfolio';
  }
  if (pathname.startsWith('/huong-dan')) return 'guides';
  if (pathname.startsWith('/blog')) return 'blog';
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
  const authMode = useAuthStore((s) => s.authMode);
  const activeKey = resolveActiveNav(location.pathname);

  const [menuOpen, setMenuOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setNavOpen(false);
  }, [location.key]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setNavOpen(false);
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNavOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', escape);
    };
  }, []);

  const navItems: Array<{ key: NavKey; label: string; to: string }> = [
    { key: 'home', label: t('nav.home'), to: '/' },
    { key: 'templates', label: t('nav.templates'), to: '/mau-cv' },
    { key: 'portfolio', label: 'Hồ sơ số', to: user ? '/ho-so' : '/quy-trinh' },
    { key: 'guides', label: t('nav.guides'), to: '/huong-dan' },
    { key: 'blog', label: t('nav.blog'), to: '/blog' },
  ];

  const handleLogout = () => {
    setMenuOpen(false);
    onLogout?.();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-paper-header/95 backdrop-blur-sm border-b border-paper-border/60">
      <div className="relative mx-auto flex h-[60px] max-w-[1536px] items-center justify-between px-2.5 sm:px-6 lg:px-[44px] pc:px-[58px]">
        {/* Brand Logo with open book icon */}
        <Link
          to="/"
          className="relative z-10 inline-flex shrink-0 items-center gap-2 font-sans text-[22px] sm:text-[26px] lg:text-[30px] pc:text-[32px] font-extrabold leading-none tracking-[-0.03em] text-ink"
          aria-label="CareerID Trang chủ"
        >
          <BookIcon size={28} className="hidden sm:block" />
          <span>
            Career<span className="text-brand-id">ID</span>
          </span>
        </Link>

        {/* Center Navigation */}
        <nav
          aria-label="Điều hướng chính"
          className="mx-1.5 hidden lg:flex items-center gap-2.5 lg:gap-4 xl:absolute xl:left-1/2 xl:mx-0 xl:-translate-x-1/2 xl:gap-[36px] pc:gap-[46px] py-1"
        >
          {navItems.map((item) => {
            const isActive = activeKey === item.key;
            return (
              <Link
                key={item.key}
                to={item.to}
                className={`relative shrink-0 whitespace-nowrap text-[12.5px] sm:text-[15px] lg:text-[16.5px] xl:text-[18px] font-medium transition-colors ${
                  isActive ? 'text-ink font-bold' : 'text-ink/85 hover:text-brand-orange'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute -bottom-[9px] lg:-bottom-[13px] -left-1 -right-1 h-[3px] rounded-full bg-brand-orange"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="relative z-10 flex shrink-0 items-center gap-2 sm:gap-4 lg:gap-5">
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 text-ink hover:bg-paper-deep/70 transition-colors"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <img
                  src={user.avatar || ASSETS.ngaHoAvatar}
                  alt={user.fullName}
                  className="h-7 w-7 sm:h-8 sm:w-8 lg:h-9 lg:w-9 rounded-full object-cover ring-2 ring-paper-border"
                />
                <span className="hidden xl:inline max-w-[115px] truncate text-[16px] lg:text-[17.5px] font-semibold text-ink">
                  {user.fullName}
                </span>
                <ChevronDown className="hidden md:inline h-4 w-4 text-ink-body" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute -right-[133px] sm:-right-[150px] lg:right-0 mt-2 w-64 max-h-[80dvh] overflow-y-auto rounded-[18px] border border-paper-border bg-paper-card p-2 shadow-card-lg"
                >
                  <div className="border-b border-paper-border/70 px-3 py-2">
                    <p className="text-[14.5px] font-bold text-ink truncate">{user.fullName}</p>
                    <p className="text-[12px] text-ink-muted truncate">{user.email}</p>
                    <span
                      className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        authMode === 'cloud'
                          ? 'bg-mint-active text-ink-forest'
                          : 'bg-paper-deep text-ink-body'
                      }`}
                    >
                      {authMode === 'cloud' ? (
                        <>
                          <Cloud className="h-3 w-3" /> Trực tuyến · Supabase
                        </>
                      ) : (
                        <>
                          <HardDrive className="h-3 w-3" /> Lưu trên thiết bị
                        </>
                      )}
                    </span>
                  </div>

                  <div className="mt-1 space-y-0.5">
                    <Link
                      role="menuitem"
                      to="/ho-so"
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[14.5px] font-medium text-ink hover:bg-brand-peachSoft hover:text-brand-orange"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Bảng điều khiển hồ sơ số
                    </Link>
                    <Link
                      role="menuitem"
                      to="/hoc-ky"
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[14.5px] font-medium text-ink hover:bg-brand-peachSoft hover:text-brand-orange"
                    >
                      <CalendarRange className="h-4 w-4" />
                      Dòng thời gian 8 học kỳ
                    </Link>
                    <Link
                      role="menuitem"
                      to="/theo-vi-tri"
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[14.5px] font-medium text-ink hover:bg-brand-peachSoft hover:text-brand-orange"
                    >
                      <Sparkles className="h-4 w-4" />
                      Tạo CV theo vị trí (JD)
                    </Link>
                    <Link
                      role="menuitem"
                      to="/cv-cua-toi"
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[14.5px] font-medium text-ink hover:bg-brand-peachSoft hover:text-brand-orange"
                    >
                      <FileText className="h-4 w-4" />
                      {t('nav.myCvs')}
                    </Link>
                    <Link
                      role="menuitem"
                      to="/chia-se"
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[14.5px] font-medium text-ink hover:bg-brand-peachSoft hover:text-brand-orange"
                    >
                      <Share2 className="h-4 w-4" />
                      Chia sẻ Link & QR
                    </Link>
                    <Link
                      role="menuitem"
                      to="/chung-nhan"
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[14.5px] font-medium text-ink hover:bg-brand-peachSoft hover:text-brand-orange"
                    >
                      <Award className="h-4 w-4" />
                      Hộp thư chứng nhận
                    </Link>
                    {authMode === 'cloud' && (
                      <Link
                        role="menuitem"
                        to="/van-hanh"
                        className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[14.5px] font-medium text-ink hover:bg-brand-peachSoft hover:text-brand-orange"
                      >
                        <Shield className="h-4 w-4" />
                        Cổng Đối tác / Kiểm duyệt
                      </Link>
                    )}
                    <Link
                      role="menuitem"
                      to="/tai-khoan"
                      className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[14.5px] font-medium text-ink hover:bg-brand-peachSoft hover:text-brand-orange"
                    >
                      <UserIcon className="h-4 w-4" />
                      {t('nav.account')}
                    </Link>
                  </div>

                  <div className="mt-1 border-t border-paper-border/70 pt-1">
                    <button
                      role="menuitem"
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-[14.5px] font-medium text-feedback-badText hover:bg-feedback-badBg"
                    >
                      <LogOut className="h-4 w-4" />
                      {t('nav.logout')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/dang-nhap"
              className="hidden lg:inline-block whitespace-nowrap text-[16.5px] lg:text-[18px] font-semibold text-ink hover:text-brand-orange transition-colors"
            >
              {t('nav.login')}
            </Link>
          )}

          <Link
            to="/tao-cv"
            className="btn-primary h-[40px] sm:h-[42px] lg:h-[42px] px-3 sm:px-5 rounded-[10px] text-[15px] sm:text-[15.5px] lg:text-[18px] font-bold whitespace-nowrap"
          >
            {t('nav.createCv')}
          </Link>
          <div className="lg:hidden" ref={navRef}>
            <button type="button" className="grid h-11 w-11 place-items-center rounded-xl border border-paper-border bg-white text-ink"
              aria-expanded={navOpen} aria-controls="compact-navigation" aria-label={navOpen ? 'Đóng menu' : 'Mở menu'}
              onClick={() => { setNavOpen(v => !v); setMenuOpen(false); }}>
              {navOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
            <nav id="compact-navigation" aria-label="Điều hướng chính" hidden={!navOpen}
              className="absolute right-0 top-full mt-2 max-h-[78dvh] w-[min(330px,92vw)] overflow-y-auto rounded-2xl border border-paper-border bg-white p-2 shadow-card-lg">
              {navItems.map(item => (
                <Link key={item.key} to={item.to} onClick={() => setNavOpen(false)}
                  aria-current={activeKey === item.key ? 'page' : undefined}
                  className="block rounded-xl px-4 py-3 font-semibold text-ink hover:bg-paper aria-[current=page]:bg-mint-active">
                  {item.label}
                </Link>
              ))}
              {!user && <Link to="/dang-nhap" className="block border-t border-paper-border px-4 py-3 font-bold text-[#b43d09]">{t('nav.login')}</Link>}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};
