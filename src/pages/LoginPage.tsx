import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { ASSETS } from '@/assets';
import { PageMeta } from '@/components/ui/PageMeta';
import { authService } from '@/services/auth';
import { useAuthStore } from '@/store/useAuthStore';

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
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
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

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    try {
      await login(values.email, values.password);
      toast.success('Đăng nhập thành công!');
      const nextUrl = searchParams.get('next');
      navigate(nextUrl && nextUrl.startsWith('/') ? nextUrl : '/cv-cua-toi', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Đăng nhập thất bại.';
      setAuthError(msg);
      const rem = Math.ceil(authService.getLockoutRemainingMs() / 1000);
      if (rem > 0) setLockSeconds(rem);
      toast.error(msg);
    }
  };

  return (
    <>
      <PageMeta
        title="Đăng nhập – CareerID"
        description="Đăng nhập tài khoản CareerID để quản lý, chỉnh sửa và tải xuống các bản CV của bạn."
      />

      <div className="relative min-h-[calc(100vh-56px)] lg:min-h-[968px] overflow-hidden bg-paper">
        {/* Top mint band behind right side */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[250px] bg-gradient-to-r from-[#A6F3E3] via-[#BEF5E9] to-[#D1F7EC]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none hidden lg:block absolute right-0 top-[44px] h-[140px] w-[260px] rounded-full bg-lilac-blob/85"
          style={{ transform: 'rotate(-18deg)' }}
          aria-hidden="true"
        />

        <div className="relative mx-auto flex max-w-[1536px] flex-col lg:flex-row items-center lg:items-stretch min-h-[calc(100vh-56px)] lg:min-h-[968px]">
          {/* Left Full Collage matching PC/08 */}
          <div className="hidden lg:block relative lg:w-[52%] xl:w-[60%] pc:w-[64.8%] shrink-0 overflow-hidden">
            <img
              src={ASSETS.loginCollage}
              alt="Minh họa mẫu CV CareerID"
              className="h-full w-full object-cover object-left-top"
            />
          </div>

          {/* Right Floating Auth Card matching PC/08 (x 1018..1515, y 225..935) */}
          <div className="relative z-10 flex w-full flex-1 items-start justify-center px-4 py-10 lg:px-6 lg:pt-[148px] lg:pb-[60px]">
            <div className="w-full max-w-[497px] rounded-[24px] border border-paper-border bg-paper-card p-7 sm:p-10 shadow-card-lg">
              <h1 className="text-[40px] sm:text-[52px] font-extrabold leading-tight tracking-tight text-ink-deep">
                {t('auth.loginTitle')}
              </h1>

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 space-y-5">
                {/* Email */}
                <div>
                  <label htmlFor="login-email" className="mb-2 block text-[20px] font-bold text-ink">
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
                      className={`career-input h-[60px] pl-12 text-[18px] ${
                        errors.email ? 'border-feedback-badText' : ''
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1.5 text-[14px] text-feedback-badText">{errors.email.message}</p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="login-password" className="mb-2 block text-[20px] font-bold text-ink">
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
                      className={`career-input h-[60px] pl-12 pr-12 text-[18px] ${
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
                    <p className="mt-1.5 text-[14px] text-feedback-badText">{errors.password.message}</p>
                  )}
                </div>

                {/* Forgot password link right aligned */}
                <div className="flex justify-end">
                  <Link
                    to="/quen-mat-khau"
                    className="text-[18px] font-medium text-cobalt-link hover:underline"
                  >
                    {t('auth.forgotLink')}
                  </Link>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="rounded-[12px] bg-feedback-badBg px-4 py-3 text-[14.5px] font-medium text-feedback-badText"
                  >
                    {lockSeconds > 0
                      ? `Tài khoản tạm khóa do nhập sai nhiều lần. Vui lòng thử lại sau ${lockSeconds} giây.`
                      : authError}
                  </div>
                )}

                {/* Primary orange submit */}
                <button
                  type="submit"
                  disabled={isSubmitting || lockSeconds > 0}
                  className="btn-primary h-[68px] w-full rounded-[12px] text-[26px] font-bold disabled:opacity-55"
                >
                  {isSubmitting ? 'Đang đăng nhập…' : t('auth.loginTitle')}
                </button>

                {/* Secondary outline Register link */}
                <Link
                  to="/dang-ky"
                  className="btn-outline-ink flex h-[64px] w-full rounded-[12px] text-[24px] font-bold"
                >
                  {t('auth.createAccountBtn')}
                </Link>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
