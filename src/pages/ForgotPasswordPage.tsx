import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ExternalLink, Mail, MailCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { RibbonSlogan } from '@/components/decorations/Decorations';
import { refImg } from '@/assets/ref';
import { Modal } from '@/components/ui/Modal';
import { PageMeta } from '@/components/ui/PageMeta';
import { getAppBaseUrl } from '@/config/env';
import { authService } from '@/services/auth';
import { supabaseService, translateSupabaseError } from '@/services/supabase';

const forgotSchema = z.object({
  email: z.string().trim().min(1, 'Vui lòng nhập email.').email('Email không đúng định dạng.'),
});

type ForgotValues = z.infer<typeof forgotSchema>;

export const ForgotPasswordPage: React.FC = () => {
  const { t } = useTranslation();
  const [demoInbox, setDemoInbox] = useState<{
    email: string;
    token: string;
    expiresAt: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (values: ForgotValues) => {
    setErrorMsg(null);
    try {
      // First attempt local account reset (demo inbox); if not found locally and Supabase is configured, send cloud reset email
      try {
        const res = await authService.requestPasswordReset(values.email);
        toast.success('Đã tạo liên kết đặt lại mật khẩu cho tài khoản trên thiết bị!');
        setDemoInbox(res);
        return;
      } catch {
        const sb = supabaseService.getClient();
        if (!sb) throw new Error('Không tìm thấy tài khoản với email này.');
        const { error } = await sb.auth.resetPasswordForEmail(values.email.trim().toLowerCase(), {
          redirectTo: `${getAppBaseUrl()}?reset=1`,
        });
        if (error) throw new Error(translateSupabaseError(error));
        toast.success('Đã gửi email đặt lại mật khẩu trực tuyến! Hãy kiểm tra hộp thư của bạn.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể gửi liên kết.';
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  return (
    <>
      <PageMeta
        title="Quên mật khẩu – CareerID"
        description="Nhập email của bạn để nhận liên kết đặt lại mật khẩu CareerID."
      />

      <div className="relative min-h-[calc(100vh-56px)] lg:min-h-[968px] overflow-hidden bg-paper">
        {/* Top mint band matching PC/10 */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[280px] bg-gradient-to-r from-paper via-[#C3F6EA] to-[#B0F3E4]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none hidden lg:block absolute -left-16 bottom-0 h-[160px] w-[390px] rounded-tr-[180px] bg-lilac-blob/65"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex max-w-[1536px] flex-col lg:flex-row items-stretch min-h-[calc(100vh-56px)] lg:min-h-[968px]">
          <RibbonSlogan className="hidden md:block absolute left-0 top-[24px] z-20 w-[410px] pc:w-[465px]" />

          {/* Left Form Column matching PC/10 */}
          <div className="relative z-20 flex w-full lg:w-[590px] shrink-0 flex-col justify-start px-5 pt-16 pb-12 sm:px-10 lg:pl-[60px] lg:pr-4 lg:pt-[250px]">
            <h1 className="text-[40px] font-extrabold leading-tight tracking-[-1.2px] text-ink-deep sm:text-[58px]">
              {t('auth.forgotTitle')}
            </h1>
            <p className="mt-[14px] text-[19px] text-ink-body sm:text-[21.5px]">
              {t('auth.forgotSubtitle')}
            </p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-[34px] max-w-[498px] space-y-[46px]">
              <div>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-[22px] top-1/2 h-[30px] w-[30px] -translate-y-1/2 text-ink" strokeWidth={1.6} />
                  <input
                    id="forgot-email"
                    type="email"
                    placeholder={t('auth.emailPlaceholder')}
                    aria-label="Email"
                    {...register('email')}
                    className={`career-input h-[64px] rounded-[9px] !border-[1.5px] !border-[#8C95A6] pl-[72px] text-[21.5px] placeholder:text-[#6B7486] ${
                      errors.email ? 'border-feedback-badText' : ''
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-[14px] text-feedback-badText">{errors.email.message}</p>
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
                className="btn-primary h-[68px] w-full rounded-[10px] text-[30px] font-semibold"
              >
                {isSubmitting ? 'Đang gửi…' : t('auth.sendLinkBtn')}
              </button>

              <div className="!mt-[40px]">
                <Link
                  to="/dang-nhap"
                  className="text-[23px] text-cobalt-link underline underline-offset-4 hover:brightness-90"
                >
                  {t('auth.backToLogin')}
                </Link>
              </div>
            </form>
          </div>

          {/* Right Collage (CVs + Wax-sealed envelope + Chợ Lớn postcard + pen) */}
          <div className="hidden lg:block relative flex-1 overflow-visible">
            <img
              src={refImg('forgot-scene')}
              alt="Minh họa khôi phục mật khẩu CareerID"
              className="pointer-events-none absolute -left-[210px] top-0 h-[968px] w-[1156px] max-w-none"
            />
          </div>
        </div>
      </div>

      {/* Demo Inbox Modal (since default browser mode has no email server) */}
      <Modal
        open={demoInbox !== null}
        onClose={() => setDemoInbox(null)}
        title="Hộp thư demo — Đặt lại mật khẩu"
        maxWidthClass="max-w-lg"
      >
        {demoInbox && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-[14px] bg-mint-active/65 p-4 text-ink-forest">
              <MailCheck className="mt-0.5 h-6 w-6 shrink-0" />
              <div className="text-[14.5px] leading-relaxed">
                <strong>Chế độ trình duyệt (Demo):</strong> CareerID đã tạo liên kết đặt lại mật khẩu
                hợp lệ trong <strong>30 phút</strong> cho email <strong>{demoInbox.email}</strong>.
              </div>
            </div>

            <div className="rounded-[14px] border border-paper-border bg-white p-4 space-y-2.5 text-[14.5px]">
              <div className="text-ink-muted">
                <strong>Từ:</strong> CareerID &lt;no-reply@careerid.vn&gt;
              </div>
              <div className="text-ink-muted">
                <strong>Tiêu đề:</strong> [CareerID] Yêu cầu đặt lại mật khẩu của bạn
              </div>
              <hr className="border-paper-border" />
              <p className="text-ink-body">
                Xin chào, bấm vào nút bên dưới để tạo mật khẩu mới cho tài khoản CareerID của bạn:
              </p>
              <Link
                to={`/dat-lai-mat-khau?token=${encodeURIComponent(demoInbox.token)}`}
                onClick={() => setDemoInbox(null)}
                className="btn-primary mt-2 inline-flex h-[46px] w-full rounded-[11px] text-[16px]"
              >
                <span>Mở liên kết đặt lại mật khẩu</span>
                <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};
