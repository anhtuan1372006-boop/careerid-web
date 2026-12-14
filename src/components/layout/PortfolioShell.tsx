import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Award,
  BarChart3,
  CalendarRange,
  Cloud,
  Crown,
  FileArchive,
  MessageSquareText,
  FileText,
  HardDrive,
  LayoutDashboard,
  RefreshCw,
  Share2,
  Shield,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { HeroBand } from '@/components/layout/HeroBand';
import { useAuthStore } from '@/store/useAuthStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';

interface PortfolioShellProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export const PortfolioShell: React.FC<PortfolioShellProps> = ({
  title,
  subtitle,
  actions,
  children,
}) => {
  const location = useLocation();
  const authMode = useAuthStore((s) => s.authMode);
  const syncStatus = usePortfolioStore((s) => s.syncStatus);
  const syncError = usePortfolioStore((s) => s.syncError);

  const navLinks = [
    { to: '/ho-so', label: 'Tổng quan', icon: LayoutDashboard },
    { to: '/hoc-ky', label: 'Dòng thời gian', icon: CalendarRange },
    { to: '/ky-nang', label: 'Bản đồ kỹ năng', icon: BarChart3 },
    { to: '/theo-vi-tri', label: 'CV theo vị trí', icon: Sparkles },
    { to: '/cv-cua-toi', label: 'CV của tôi', icon: FileText },
    { to: '/chia-se', label: 'Chia sẻ & QR', icon: Share2 },
    { to: '/ho-so-so', label: 'Tệp Hồ sơ số', icon: FileArchive },
    { to: '/chung-nhan', label: 'Chứng nhận', icon: Award },
    { to: '/ho-tro-cv', label: 'Hỗ trợ CV', icon: MessageSquareText },
    { to: '/goi-cua-toi', label: 'Gói', icon: Crown },
    ...(authMode === 'cloud' ? [{ to: '/van-hanh', label: 'Vận hành', icon: Shield }] : []),
    { to: '/tai-khoan', label: 'Tài khoản', icon: UserIcon },
  ];

  return (
    <div className="relative min-h-[calc(100vh-60px)] pb-16">
      <HeroBand variant="thin" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-10">
        {/* Top Workspace Navigation Tabs */}
        <div className="flex items-center justify-between gap-2 rounded-[18px] border border-paper-border bg-white/95 p-2 shadow-card-sm">
          <nav aria-label="Điều hướng Hồ sơ số" className="no-scrollbar flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active =
                location.pathname === item.to ||
                (item.to === '/hoc-ky' &&
                  (location.pathname.startsWith('/trai-nghiem') ||
                    location.pathname.startsWith('/chi-tiet')));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-[12px] px-3 py-2 text-[13.5px] font-bold transition-all ${
                    active
                      ? 'bg-ink-forest text-white shadow-sm'
                      : 'text-ink-body hover:bg-mint-active/60 hover:text-ink-forest'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Sync Status Pill */}
          <div className="hidden shrink-0 items-center gap-2 px-1 sm:flex">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-bold ${
                syncStatus === 'error'
                  ? 'bg-feedback-badBg text-feedback-badText'
                  : authMode === 'cloud'
                    ? 'bg-mint-active text-ink-forest'
                    : 'bg-paper-deep text-ink-body'
              }`}
              title={syncError || undefined}
            >
              {syncStatus === 'syncing' ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : authMode === 'cloud' ? (
                <Cloud className="h-3.5 w-3.5" />
              ) : (
                <HardDrive className="h-3.5 w-3.5" />
              )}
              <span>
                {syncStatus === 'syncing'
                  ? 'Đang đồng bộ…'
                  : syncStatus === 'error'
                    ? 'Lỗi đồng bộ'
                    : authMode === 'cloud'
                      ? 'Supabase Cloud'
                      : 'Trên thiết bị'}
              </span>
            </span>
          </div>
        </div>

        {/* Page Header */}
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[30px] sm:text-[40px] font-extrabold leading-tight tracking-tight text-ink-deep">
              {title}
            </h1>
            {subtitle && <p className="mt-1 text-[15.5px] text-ink-body">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
        </div>

        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
};
