import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Cloud, Eye, EyeOff, HardDrive, Lock, Mail, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { ASSETS } from '@/assets';
import { PageMeta } from '@/components/ui/PageMeta';
import { authService, DEMO_ACCOUNT } from '@/services/auth';
import { supabaseService } from '@/services/supabase';
import { useAuthStore } from '@/store/useAuthStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { AuthMode } from '@/types/auth';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Vui lòng nhập email.').email('Email không đúng định dạng.'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const login = useAuthStore((s) => s.login);

  const initialMode: AuthMode =
    searchParams.get('mode') === 'local'
      ? 'local'
      : supabaseService.isConfigured
        ? 'cloud'
        : 'local';

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);
  const [lockSeconds, setLockSeconds] = useState<number>(() =>
    Math.ceil(authService.getLockoutRemainingMs() / 1000),
  );

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = window.setInterval(() => {
      const rem = Math.ceil(authService.getLockoutRemainingMs() / 1000);
      setLockSeconds(rem);
      if (rem <= 0) setAuthError(null);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockSeconds]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const redirectAfterLogin = () => {
    const nextUrl = searchParams.get('next');
    if (nextUrl && nextUrl.startsWith('/')) {
      navigate(nextUrl, { replace: true });
      return;
    }
    const profile = usePortfolioStore.getState().profile;
    navigate(profile?.onboardingDone ? '/ho-so' : '/thiet-lap', { replace: true });
  };

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    try {
      await login(values.email, values.password, mode);
      toast.success(
        mode === 'cloud'
          ? 'Đăng nhập trực tuyến Supabase thành công!'
          : 'Đăng nhập trên thiết bị thành công!',
      );
      redirectAfterLogin();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Đăng nhập thất bại.';
      setAuthError(msg);
      if (mode === 'local') {
        const rem = Math.ceil(authService.getLockoutRemainingMs() / 1000);
        if (rem > 0) setLockSeconds(rem);
      }
      toast.error(msg);
    }
  };

  const handleQuickDemo = async () => {
    setAuthError(null);
    setDemoLoading(true);
    try {
      await login(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password, 'local');
      toast.success('Đã mở tài khoản mẫu Nga Ho (đủ 8 học kỳ, minh chứng và 4 CV mẫu)!');
      navigate('/ho-so', { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể mở tài khoản mẫu.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <>
      <PageMeta
        title="Đăng nhập – CareerID"
        description="Đăng nhập tài khoản CareerID để quản lý hồ sơ số 8 học kỳ, minh chứng và tạo CV PDF kèm mã QR."
      />

      <div className="relative min-h-[calc(100vh-60px)] lg:min-h-[920px] overflow-hidden bg-paper">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[250px] bg-gradient-to-r from-[#A6F3E3] via-[#BEF5E9] to-[#D1F7EC]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none hidden lg:block absolute right-0 top-[44px] h-[140px] w-[260px] rounded-full bg-lilac-blob/85"
          style={{ transform: 'rotate(-18deg)' }}
          aria-hidden="true"
        />

        <div className="relative mx-auto flex max-w-[1536px] flex-col lg:flex-row items-center lg:items-stretch min-h-[calc(100vh-60px)] lg:min-h-[920px]">
          <div className="hidden lg:block relative lg:w-[50%] xl:w-[58%] pc:w-[62%] shrink-0 overflow-hidden">
            <img
              src={ASSETS.loginCollage}
              alt="Minh họa mẫu CV CareerID"
              className="h-full w-full object-cover object-left-top"
            />
          </div>

          <div className="relative z-10 flex w-full flex-1 items-start justify-center px-4 py-10 lg:px-6 lg:pt-[86px] lg:pb-[60px]">
            <div className="w-full max-w-[500px] rounded-[24px] border border-paper-border bg-paper-card p-7 sm:p-9 shadow-card-lg">
              <h1 className="text-[36px] sm:text-[46px] font-extrabold leading-tight tracking-tight text-ink-deep">
                {t('auth.loginTitle')}
              </h1>

              {/* Cloud vs Local Mode Switcher */}
              {supabaseService.isConfigured && (
                <div className="mt-5 grid grid-cols-2 gap-2 rounded-[14px] bg-paper-deep p-1.5 border border-paper-border">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('cloud');
                      setAuthError(null);
                    }}
                    className={`flex items-center justify-center gap-2 rounded-[10px] py-2.5 text-[14.5px] font-bold transition-all ${
                      mode === 'cloud'
                        ? 'bg-white text-ink-forest shadow-sm ring-1 ring-mint-line'
                        : 'text-ink-body hover:text-ink'
                    }`}
                  >
                    <Cloud className="h-4 w-4 text-[#08362A]" />
                    <span>Trực tuyến (Supabase)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('local');
                      setAuthError(null);
                    }}
                    className={`flex items-center justify-center gap-2 rounded-[10px] py-2.5 text-[14.5px] font-bold transition-all ${
                      mode === 'local'
                        ? 'bg-white text-brand-orange shadow-sm ring-1 ring-brand-border/50'
                        : 'text-ink-body hover:text-ink'
                    }`}
                  >
                    <HardDrive className="h-4 w-4" />
                    <span>Trên thiết bị</span>
                  </button>
                </div>
              )}

              <p className="mt-3 text-[13.5px] leading-snug text-ink-body">
                {mode === 'cloud'
                  ? 'Đồng bộ hồ sơ lên Supabase (Singapore), tạo link chia sẻ / QR công khai, mời giảng viên xác nhận và nhận chứng nhận đối tác.'
                  : 'Lưu ngay trong trình duyệt của thiết bị này, không cần xác minh email. Phù hợp để trải nghiệm nhanh hoặc dùng ngoại tuyến.'}
              </p>

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
                <div>
                  <label htmlFor="login-email" className="mb-1.5 block text-[17px] font-bold text-ink">
                    {t('auth.email')}
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      placeholder={t('auth.emailPlaceholder')}
                      {...register('email')}
                      className={`career-input h-[54px] pl-12 text-[16.5px] ${
                        errors.email ? 'border-feedback-badText' : ''
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-[13.5px] text-feedback-badText">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="login-password" className="mb-1.5 block text-[17px] font-bold text-ink">
                    {t('auth.password')}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink" />
                    <input
                      id="login-password"
                      type={showPass ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder={t('auth.passwordPlaceholder')}
                      {...register('password')}
                      className={`career-input h-[54px] pl-12 pr-12 text-[16.5px] ${
                        errors.password ? 'border-feedback-badText' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                    >
                      {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-[13.5px] text-feedback-badText">{errors.password.message}</p>
                  )}
                </div>

                <div className="flex justify-end">
                  <Link
                    to="/quen-mat-khau"
                    className="text-[15.5px] font-medium text-cobalt-link hover:underline"
                  >
                    {t('auth.forgotLink')}
                  </Link>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="rounded-[12px] bg-feedback-badBg px-4 py-3 text-[14px] font-medium text-feedback-badText"
                  >
                    {mode === 'local' && lockSeconds > 0
                      ? `Tài khoản tạm khóa do nhập sai nhiều lần. Vui lòng thử lại sau ${lockSeconds} giây.`
                      : authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting || (mode === 'local' && lockSeconds > 0)}
                  className="btn-primary h-[56px] w-full rounded-[12px] text-[21px] font-bold disabled:opacity-55"
                >
                  {isSubmitting ? 'Đang đăng nhập…' : t('auth.loginTitle')}
                </button>

                <Link
                  to={`/dang-ky?mode=${mode}`}
                  className="btn-outline-ink flex h-[52px] w-full rounded-[12px] text-[18px] font-bold"
                >
                  {t('auth.createAccountBtn')}
                </Link>
              </form>

              {/* 1-click Demo Sandbox Button */}
              <div className="mt-5 border-t border-paper-border pt-4">
                <button
                  type="button"
                  disabled={demoLoading}
                  onClick={handleQuickDemo}
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-mint-line bg-mint-active/70 px-4 py-3 text-[15px] font-bold text-ink-forest hover:bg-mint-active transition-colors"
                >
                  <Sparkles className="h-4 w-4 text-brand-orange" />
                  <span>
                    {demoLoading
                      ? 'Đang mở hồ sơ mẫu…'
                      : 'Trải nghiệm nhanh hồ sơ mẫu 8 học kỳ (Nga Ho)'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
