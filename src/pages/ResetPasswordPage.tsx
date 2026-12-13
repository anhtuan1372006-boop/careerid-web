import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { ASSETS } from '@/assets';
import { RibbonSlogan } from '@/components/decorations/Decorations';
import { PageMeta } from '@/components/ui/PageMeta';
import { authService } from '@/services/auth';
import { supabaseService, translateSupabaseError } from '@/services/supabase';

const resetSchema = z
  .object({
    password: z.string().min(8, 'Mật khẩu mới cần ít nhất 8 ký tự.'),
    confirmPassword: z.string().min(1, 'Vui lòng nhập lại mật khẩu mới.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu nhập lại không khớp.',
  });

type ResetValues = z.infer<typeof resetSchema>;

export const ResetPasswordPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const isCloudReset = searchParams.get('cloud') === '1' || searchParams.get('reset') === '1';
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async (values: ResetValues) => {
    setErrorMsg(null);
    try {
      if (isCloudReset || !token) {
        const sb = supabaseService.getClient();
        if (sb) {
          const { error } = await sb.auth.updateUser({ password: values.password });
          if (error) throw new Error(translateSupabaseError(error));
          await sb.auth.signOut({ scope: 'local' });
          toast.success('Đã cập nhật mật khẩu trực tuyến mới! Vui lòng đăng nhập lại.');
          navigate('/dang-nhap', { replace: true });
          return;
        }
      }
      if (!token) {
        setErrorMsg('Thiếu mã xác thực đặt lại mật khẩu. Vui lòng yêu cầu lại liên kết.');
        return;
      }
      await authService.resetPassword(token, values.password);
      toast.success('Đã cập nhật mật khẩu mới! Vui lòng đăng nhập.');
      navigate('/dang-nhap', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể đặt lại mật khẩu.';
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  return (
    <>
      <PageMeta title="Đặt lại mật khẩu – CareerID" />

      <div className="relative min-h-[calc(100vh-56px)] lg:min-h-[968px] overflow-hidden bg-paper">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[280px] bg-gradient-to-r from-paper via-[#C3F6EA] to-[#B0F3E4]"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex max-w-[1536px] flex-col lg:flex-row items-stretch min-h-[calc(100vh-56px)] lg:min-h-[968px]">
          <RibbonSlogan className="hidden md:block absolute left-0 top-[24px] z-20 w-[410px]" />

          <div className="relative z-20 flex w-full lg:w-[590px] shrink-0 flex-col justify-start px-5 pt-16 pb-12 sm:px-10 lg:pl-[58px] lg:pr-4 lg:pt-[235px]">
            <h1 className="text-[38px] sm:text-[52px] font-extrabold leading-tight tracking-[-1px] text-ink-deep">
              {t('auth.resetTitle')}
            </h1>
            <p className="mt-3 text-[19px] text-ink-body">{t('auth.resetSubtitle')}</p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 max-w-[515px] space-y-5">
              <div>
                <label htmlFor="reset-pass" className="mb-1.5 block text-[17px] font-bold text-ink">
                  {t('auth.newPassword')}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink" />
                  <input
                    id="reset-pass"
                    type={showPass ? 'text' : 'password'}
                    placeholder="Ít nhất 8 ký tự"
                    {...register('password')}
                    className={`career-input h-[58px] pl-12 pr-12 text-[18px] ${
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
                  <p className="mt-1 text-[14px] text-feedback-badText">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reset-confirm" className="mb-1.5 block text-[17px] font-bold text-ink">
                  {t('auth.confirmPassword')}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink" />
                  <input
                    id="reset-confirm"
                    type={showPass ? 'text' : 'password'}
                    placeholder="Nhập lại mật khẩu mới"
                    {...register('confirmPassword')}
                    className={`career-input h-[58px] pl-12 text-[18px] ${
                      errors.confirmPassword ? 'border-feedback-badText' : ''
                    }`}
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-[14px] text-feedback-badText">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-[12px] bg-feedback-badBg px-4 py-3 text-[14.5px] text-feedback-badText"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary h-[62px] w-full rounded-[12px] text-[23px] font-bold"
              >
                {isSubmitting ? 'Đang cập nhật…' : t('auth.updatePasswordBtn')}
              </button>

              <div className="pt-2">
                <Link
                  to="/dang-nhap"
                  className="text-[20px] font-medium text-cobalt-link underline underline-offset-4"
                >
                  {t('auth.backToLogin')}
                </Link>
              </div>
            </form>
          </div>

          <div className="hidden lg:block relative flex-1 overflow-visible">
            <img
              src={ASSETS.forgotCollage}
              alt=""
              className="pointer-events-none absolute -left-[185px] top-0 h-[962px] w-[1146px] max-w-none object-contain"
            />
          </div>
        </div>
      </div>
    </>
  );
};
