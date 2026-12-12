import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Cloud, Eye, EyeOff, HardDrive } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { ASSETS } from '@/assets';
import { CameraProp, LeavesTopLeft, MapFoldedProp } from '@/components/decorations/Decorations';
import { HeroBand } from '@/components/layout/HeroBand';
import { BookIcon } from '@/components/ui/BookIcon';
import { PageMeta } from '@/components/ui/PageMeta';
import { supabaseService } from '@/services/supabase';
import { useAuthStore } from '@/store/useAuthStore';
import type { AuthMode } from '@/types/auth';

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Vui lòng nhập họ và tên (ít nhất 2 ký tự).'),
  email: z.string().trim().email('Email không đúng định dạng.'),
  password: z
    .string()
    .min(8, 'Mật khẩu cần ít nhất 8 ký tự.')
    .refine((v) => /[a-zA-Z]/.test(v) && /\d/.test(v), 'Mật khẩu nên có cả chữ và số.'),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: 'Bạn cần đồng ý Điều khoản sử dụng.' }),
  }),
  acceptPrivacy: z.literal(true, {
    errorMap: () => ({ message: 'Bạn cần đồng ý xử lý dữ liệu cá nhân để tạo hồ sơ.' }),
  }),
  confirmAge16: z.literal(true, {
    errorMap: () => ({ message: 'CareerID yêu cầu người dùng từ 16 tuổi trở lên.' }),
  }),
  acceptNews: z.boolean().optional(),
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
  const [searchParams] = useSearchParams();
  const registerAccount = useAuthStore((s) => s.register);

  const initialMode: AuthMode =
    searchParams.get('mode') === 'local'
      ? 'local'
      : supabaseService.isConfigured
        ? 'cloud'
        : 'local';

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPass, setShowPass] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [verifySentEmail, setVerifySentEmail] = useState<string | null>(null);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      acceptNews: false,
    },
  });

  const pwValue = watch('password') || '';
  const strength = passwordStrength(pwValue);

  const onSubmit = async (values: RegisterValues) => {
    setServerError(null);
    try {
      const res = await registerAccount({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        mode,
        consents: {
          terms: true,
          privacy: true,
          age16: true,
          news: Boolean(values.acceptNews),
          aiAssist: false,
          searchIndex: false,
        },
      });
      if (res.requiresEmailVerification) {
        setVerifySentEmail(values.email);
        toast.success('Đã gửi email xác minh tài khoản!');
        return;
      }
      toast.success('Tạo tài khoản thành công! Hãy thiết lập hồ sơ nền trong 1 phút.');
      navigate('/thiet-lap', { replace: true });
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
        description="Đăng ký miễn phí tài khoản CareerID để xây dựng hồ sơ số 8 học kỳ và xuất CV PDF chuyên nghiệp."
      />

      <div className="relative min-h-[calc(100vh-60px)] lg:min-h-[968px] overflow-hidden bg-paper">
        <HeroBand variant="thin" />

        <div className="relative mx-auto flex max-w-[1536px] flex-col lg:flex-row items-stretch min-h-[calc(100vh-60px)] lg:min-h-[968px]">
          <LeavesTopLeft className="hidden md:block absolute left-0 top-0 z-20 w-[135px]" />
          <CameraProp className="hidden xl:block absolute left-[46px] bottom-[8px] z-20 w-[185px] drop-shadow-lg" />
          <MapFoldedProp className="hidden xl:block absolute left-[185px] bottom-0 z-10 w-[170px]" />

          {/* Left Form Column */}
          <div className="relative z-10 flex w-full lg:w-[510px] shrink-0 flex-col justify-start px-5 pt-8 pb-12 sm:px-10 lg:pl-[46px] lg:pr-5 lg:pt-[56px]">
            <div className="flex items-center gap-3.5 pl-1">
              <BookIcon size={44} />
              <h1 className="text-[32px] sm:text-[42px] font-extrabold leading-none text-ink-deep">
                {t('auth.registerTitle')}
              </h1>
            </div>
            <p className="mt-2.5 pl-1 text-[16.5px] leading-snug text-ink-body">
              Bắt đầu hồ sơ nghề nghiệp số miễn phí — không thu CCCD, bạn toàn quyền kiểm soát dữ liệu.
            </p>

            <div className="career-card mt-5 p-6 sm:p-7">
              {verifySentEmail ? (
                <div className="space-y-4 text-center py-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-mint-active text-ink-forest">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h2 className="text-[22px] font-extrabold text-ink-deep">Kiểm tra hộp thư xác minh</h2>
                  <p className="text-[15px] leading-relaxed text-ink-body">
                    CareerID đã gửi liên kết xác minh tới <strong>{verifySentEmail}</strong>. Hãy mở
                    thư và bấm xác nhận trong cùng trình duyệt, sau đó đăng nhập để bắt đầu.
                  </p>
                  <div className="flex flex-col gap-2.5 pt-2">
                    <Link to="/dang-nhap?mode=cloud" className="btn-primary h-[48px] text-[17px]">
                      Đi tới trang Đăng nhập
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setVerifySentEmail(null);
                        setMode('local');
                      }}
                      className="btn-outline-ink h-[46px] text-[15px]"
                    >
                      Hoặc đăng ký ngay ở chế độ Trên thiết bị
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {supabaseService.isConfigured && (
                    <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-[12px] bg-paper-deep p-1 border border-paper-border">
                      <button
                        type="button"
                        onClick={() => {
                          setMode('cloud');
                          setServerError(null);
                        }}
                        className={`flex items-center justify-center gap-1.5 rounded-[9px] py-2 text-[13.5px] font-bold transition-all ${
                          mode === 'cloud'
                            ? 'bg-white text-ink-forest shadow-sm ring-1 ring-mint-line'
                            : 'text-ink-body'
                        }`}
                      >
                        <Cloud className="h-4 w-4" />
                        <span>Trực tuyến</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('local');
                          setServerError(null);
                        }}
                        className={`flex items-center justify-center gap-1.5 rounded-[9px] py-2 text-[13.5px] font-bold transition-all ${
                          mode === 'local'
                            ? 'bg-white text-brand-orange shadow-sm ring-1 ring-brand-border/50'
                            : 'text-ink-body'
                        }`}
                      >
                        <HardDrive className="h-4 w-4" />
                        <span>Trên thiết bị</span>
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
                    <div>
                      <label htmlFor="reg-name" className="mb-1 block text-[15.5px] font-bold text-ink">
                        {t('auth.fullName')} <span className="text-brand-orange">*</span>
                      </label>
                      <input
                        id="reg-name"
                        type="text"
                        placeholder="Nguyễn Thị Ngọc Ẩn"
                        {...register('fullName')}
                        className={`career-input h-[46px] text-[16px] ${
                          errors.fullName ? 'border-feedback-badText' : ''
                        }`}
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-[13px] text-feedback-badText">
                          {errors.fullName.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="reg-email" className="mb-1 block text-[15.5px] font-bold text-ink">
                        {t('auth.email')} <span className="text-brand-orange">*</span>
                      </label>
                      <input
                        id="reg-email"
                        type="email"
                        placeholder="sinhvien@gmail.com"
                        {...register('email')}
                        className={`career-input h-[46px] text-[16px] ${
                          errors.email ? 'border-feedback-badText' : ''
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1 text-[13px] text-feedback-badText">{errors.email.message}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="reg-password" className="mb-1 block text-[15.5px] font-bold text-ink">
                        {t('auth.password')} <span className="text-brand-orange">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="reg-password"
                          type={showPass ? 'text' : 'password'}
                          placeholder="Tối thiểu 8 ký tự gồm chữ và số"
                          {...register('password')}
                          className={`career-input h-[46px] pr-11 text-[16px] ${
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

                      {pwValue.length > 0 && (
                        <div className="mt-1.5 flex items-center gap-2">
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
                        <p className="mt-1 text-[13px] text-feedback-badText">
                          {errors.password.message}
                        </p>
                      )}
                    </div>

                    {/* Separate unchecked consents per Spec Section 4.2 & 8.2 (Luật 91/2025/QH15) */}
                    <div className="space-y-2 rounded-[14px] border border-paper-border bg-paper-input p-3.5 text-[13.5px] text-ink-body">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          {...register('acceptTerms')}
                          className="mt-0.5 h-4 w-4 accent-brand-orange shrink-0"
                        />
                        <span>
                          Tôi đồng ý với{' '}
                          <Link
                            to="/dieu-khoan"
                            target="_blank"
                            className="font-semibold text-[#C2410C] underline"
                          >
                            Điều khoản sử dụng
                          </Link>
                          . <span className="text-brand-orange">*</span>
                        </span>
                      </label>
                      {errors.acceptTerms && (
                        <p className="pl-6 text-[12.5px] text-feedback-badText">
                          {errors.acceptTerms.message}
                        </p>
                      )}

                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          {...register('acceptPrivacy')}
                          className="mt-0.5 h-4 w-4 accent-brand-orange shrink-0"
                        />
                        <span>
                          Tôi đồng ý xử lý dữ liệu cá nhân cho mục đích tạo hồ sơ số và CV theo Luật
                          Bảo vệ dữ liệu cá nhân 91/2025/QH15. <span className="text-brand-orange">*</span>
                        </span>
                      </label>
                      {errors.acceptPrivacy && (
                        <p className="pl-6 text-[12.5px] text-feedback-badText">
                          {errors.acceptPrivacy.message}
                        </p>
                      )}

                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          {...register('confirmAge16')}
                          className="mt-0.5 h-4 w-4 accent-brand-orange shrink-0"
                        />
                        <span>
                          Tôi xác nhận đã đủ 16 tuổi trở lên. <span className="text-brand-orange">*</span>
                        </span>
                      </label>
                      {errors.confirmAge16 && (
                        <p className="pl-6 text-[12.5px] text-feedback-badText">
                          {errors.confirmAge16.message}
                        </p>
                      )}

                      <label className="flex items-start gap-2.5 cursor-pointer pt-1 border-t border-paper-border/60">
                        <input
                          type="checkbox"
                          {...register('acceptNews')}
                          className="mt-0.5 h-4 w-4 accent-brand-orange shrink-0"
                        />
                        <span className="text-ink-muted">
                          (Tùy chọn) Nhận nhắc cập nhật học kỳ và hướng dẫn viết CV qua email.
                        </span>
                      </label>
                    </div>

                    {serverError && (
                      <div
                        role="alert"
                        className="rounded-[10px] bg-feedback-badBg px-3.5 py-2.5 text-[13.5px] text-feedback-badText"
                      >
                        {serverError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-primary mt-1 h-[52px] w-full rounded-[12px] text-[19px] font-bold"
                    >
                      {isSubmitting ? 'Đang tạo tài khoản…' : t('auth.createAccountBtn')}
                    </button>

                    <p className="pt-1 text-center text-[15.5px] text-ink-body">
                      {t('auth.alreadyHaveAccount')}{' '}
                      <Link
                        to={`/dang-nhap?mode=${mode}`}
                        className="font-bold text-[#C2410C] underline underline-offset-4 hover:brightness-90"
                      >
                        {t('auth.loginTitle')}
                      </Link>
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>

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
