import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { ASSETS } from '@/assets';
import { CameraProp, LeavesTopLeft, MapFoldedProp } from '@/components/decorations/Decorations';
import { HeroBand } from '@/components/layout/HeroBand';
import { BookIcon } from '@/components/ui/BookIcon';
import { PageMeta } from '@/components/ui/PageMeta';
import { useAuthStore } from '@/store/useAuthStore';

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Vui lòng nhập họ và tên (ít nhất 2 ký tự).'),
  email: z.string().trim().email('Email không đúng định dạng.'),
  password: z.string().min(8, 'Mật khẩu cần ít nhất 8 ký tự.'),
});

type RegisterValues = z.infer<typeof registerSchema>;

function passwordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: 'bg-paper-border' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { score: 1, label: 'Yếu', color: 'bg-feedback-badText' };
  if (score === 2) return { score: 2, label: 'Trung bình', color: 'bg-[#E59D2C]' };
  if (score === 3) return { score: 3, label: 'Khá mạnh', color: 'bg-mint-line' };
  return { score: 4, label: 'Mạnh', color: 'bg-feedback-goodText' };
}

export const RegisterPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const registerAccount = useAuthStore((s) => s.register);
  const [showPass, setShowPass] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const pwValue = watch('password') || '';
  const strength = passwordStrength(pwValue);

  const onSubmit = async (values: RegisterValues) => {
    setServerError(null);
    try {
      await registerAccount(values);
      toast.success('Tạo tài khoản thành công! Chào mừng bạn đến với CareerID.');
      navigate('/cv-cua-toi', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể tạo tài khoản.';
      setServerError(msg);
      toast.error(msg);
    }
  };

  return (
    <>
      <PageMeta
        title="Tạo tài khoản – CareerID"
        description="Đăng ký miễn phí tài khoản CareerID để lưu trữ và chỉnh sửa nhiều phiên bản CV."
      />

      <div className="relative min-h-[calc(100vh-56px)] lg:min-h-[968px] overflow-hidden bg-paper">
        <HeroBand variant="thin" />

        <div className="relative mx-auto flex max-w-[1536px] flex-col lg:flex-row items-stretch min-h-[calc(100vh-56px)] lg:min-h-[968px]">
          <LeavesTopLeft className="hidden md:block absolute left-0 top-0 z-20 w-[135px]" />
          <CameraProp className="hidden xl:block absolute left-[46px] bottom-[8px] z-20 w-[185px] drop-shadow-lg" />
          <MapFoldedProp className="hidden xl:block absolute left-[185px] bottom-0 z-10 w-[170px]" />

          {/* Left Form Column matching PC/09 */}
          <div className="relative z-10 flex w-full lg:w-[468px] shrink-0 flex-col justify-start px-5 pt-10 pb-12 sm:px-10 lg:pl-[46px] lg:pr-5 lg:pt-[118px]">
            <div className="flex items-center gap-3.5 pl-2">
              <BookIcon size={50} />
              <h1 className="text-[36px] sm:text-[46px] font-extrabold leading-none text-ink-deep">
                {t('auth.registerTitle')}
              </h1>
            </div>
            <p className="mt-3 pl-2 text-[18px] leading-snug text-ink-body">
              {t('auth.registerSubtitle')}
            </p>

            <div className="career-card mt-6 p-6 sm:p-7">
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                <div>
                  <label htmlFor="reg-name" className="mb-1.5 block text-[17px] font-bold text-ink">
                    {t('auth.fullName')} <span className="text-brand-orange">*</span>
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    placeholder="Nguyễn Hoàng Anh"
                    {...register('fullName')}
                    className={`career-input h-[48px] text-[17px] ${
                      errors.fullName ? 'border-feedback-badText' : ''
                    }`}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-[13.5px] text-feedback-badText">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-email" className="mb-1.5 block text-[17px] font-bold text-ink">
                    {t('auth.email')} <span className="text-brand-orange">*</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="nga.ho@example.com"
                    {...register('email')}
                    className={`career-input h-[48px] text-[17px] ${
                      errors.email ? 'border-feedback-badText' : ''
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-[13.5px] text-feedback-badText">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-password" className="mb-1.5 block text-[17px] font-bold text-ink">
                    {t('auth.password')} <span className="text-brand-orange">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showPass ? 'text' : 'password'}
                      placeholder="••••••••••"
                      {...register('password')}
                      className={`career-input h-[48px] pr-11 text-[17px] ${
                        errors.password ? 'border-feedback-badText' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                    >
                      {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>

                  {/* Subtle password strength bar */}
                  {pwValue.length > 0 && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex flex-1 gap-1">
                        {[1, 2, 3, 4].map((lvl) => (
                          <div
                            key={lvl}
                            className={`h-1.5 flex-1 rounded-full transition-colors ${
                              lvl <= strength.score ? strength.color : 'bg-paper-border'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[12px] font-semibold text-ink-muted">
                        {strength.label}
                      </span>
                    </div>
                  )}

                  {errors.password && (
                    <p className="mt-1 text-[13.5px] text-feedback-badText">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                {serverError && (
                  <div
                    role="alert"
                    className="rounded-[10px] bg-feedback-badBg px-3.5 py-2.5 text-[14px] text-feedback-badText"
                  >
                    {serverError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary mt-2 h-[54px] w-full rounded-[12px] text-[21px] font-bold"
                >
                  {isSubmitting ? 'Đang tạo tài khoản…' : t('auth.createAccountBtn')}
                </button>

                <p className="pt-2 text-center text-[16.5px] text-ink-body">
                  {t('auth.alreadyHaveAccount')}{' '}
                  <Link
                    to="/dang-nhap"
                    className="font-bold text-brand-orange underline underline-offset-4 hover:brightness-90"
                  >
                    {t('auth.loginTitle')}
                  </Link>
                </p>
              </form>
            </div>
          </div>

          {/* Right Wavy Collage matching PC/09 */}
          <div className="hidden lg:block relative flex-1 overflow-hidden">
            <img
              src={ASSETS.registerCollage}
              alt="Minh họa tạo CV cùng CareerID"
              className="h-full w-full object-cover object-left"
            />
          </div>
        </div>
      </div>
    </>
  );
};
