import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Cloud,
  Eye,
  EyeOff,
  HardDrive,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { ASSETS } from "@/assets";
import { PageMeta } from "@/components/ui/PageMeta";
import { authService, DEMO_ACCOUNT } from "@/services/auth";
import { supabaseService } from "@/services/supabase";
import { useAuthStore } from "@/store/useAuthStore";
import { usePortfolioStore } from "@/store/usePortfolioStore";
import type { AuthMode } from "@/types/auth";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập email.")
    .email("Email không đúng định dạng."),
  password: z.string().min(1, "Vui lòng nhập mật khẩu."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const login = useAuthStore((s) => s.login);

  const initialMode: AuthMode =
    searchParams.get("mode") === "local"
      ? "local"
      : supabaseService.isConfigured
        ? "cloud"
        : "local";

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
    const nextUrl = searchParams.get("next");
    if (nextUrl && nextUrl.startsWith("/")) {
      navigate(nextUrl, { replace: true });
      return;
    }
    const profile = usePortfolioStore.getState().profile;
    navigate(profile?.onboardingDone ? "/ho-so" : "/thiet-lap", {
      replace: true,
    });
  };

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    try {
      await login(values.email, values.password, mode);
      toast.success(
        mode === "cloud"
          ? "Đăng nhập trực tuyến Supabase thành công!"
          : "Đăng nhập trên thiết bị thành công!",
      );
      redirectAfterLogin();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Đăng nhập thất bại.";
      setAuthError(msg);
      if (mode === "local") {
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
      await login(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password, "local");
      toast.success(
        "Đã mở tài khoản mẫu Nga Ho (đủ 8 học kỳ, minh chứng và 4 CV mẫu)!",
      );
      navigate("/ho-so", { replace: true });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Không thể mở tài khoản mẫu.",
      );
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
          style={{ transform: "rotate(-18deg)" }}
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

          <div className="relative z-10 flex w-full flex-1 flex-col items-center justify-start px-4 py-10 lg:px-6 lg:pt-[150px] lg:pb-[60px] pc:items-start pc:pl-[34px] pc:pt-[166px]">
            <div className="w-full max-w-[500px] rounded-[22px] border border-[#F1E7DA] bg-[#FFFBF6] p-7 shadow-[0_10px_30px_-16px_rgba(60,40,20,0.3)] sm:px-[38px] sm:pb-[72px] sm:pt-[42px]">
              <h1 className="text-[38px] font-extrabold leading-tight tracking-[-1px] text-ink-deep sm:pl-[14px] sm:text-[55px]">
                {t("auth.loginTitle")}
              </h1>

              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="mt-[30px] space-y-[18px]"
              >
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-[12px] block text-[20px] font-semibold text-ink"
                  >
                    {t("auth.email")}
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-[20px] top-1/2 h-[26px] w-[26px] -translate-y-1/2 text-ink"
                      strokeWidth={1.7}
                    />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      placeholder={t("auth.emailPlaceholder")}
                      {...register("email")}
                      className={`career-input h-[60px] rounded-[8px] !border-[1.5px] !border-[#8C95A6] pl-[66px] text-[19.5px] placeholder:text-ink-muted ${
                        errors.email ? "border-feedback-badText" : ""
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-[13.5px] text-feedback-badText">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-[12px] block text-[20px] font-semibold text-ink"
                  >
                    {t("auth.password")}
                  </label>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute left-[20px] top-1/2 h-[26px] w-[26px] -translate-y-1/2 text-ink"
                      strokeWidth={1.7}
                    />
                    <input
                      id="login-password"
                      type={showPass ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder={t("auth.passwordPlaceholder")}
                      {...register("password")}
                      className={`career-input h-[60px] rounded-[8px] !border-[1.5px] !border-[#8C95A6] pl-[66px] text-[19.5px] placeholder:text-ink-muted pr-12 ${
                        errors.password ? "border-feedback-badText" : ""
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                    >
                      {showPass ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye
                          className="h-[26px] w-[26px] text-ink-body"
                          strokeWidth={1.6}
                        />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-[13.5px] text-feedback-badText">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <div className="flex justify-end">
                  <Link
                    to="/quen-mat-khau"
                    className="text-[19.5px] text-cobalt-link hover:underline"
                  >
                    {t("auth.forgotLink")}
                  </Link>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="rounded-[12px] bg-feedback-badBg px-4 py-3 text-[14px] font-medium text-feedback-badText"
                  >
                    {mode === "local" && lockSeconds > 0
                      ? `Tài khoản tạm khóa do nhập sai nhiều lần. Vui lòng thử lại sau ${lockSeconds} giây.`
                      : authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={
                    isSubmitting || (mode === "local" && lockSeconds > 0)
                  }
                  className="btn-primary !mt-[58px] h-[70px] w-full rounded-[10px] text-[28px] font-bold disabled:opacity-55"
                >
                  {isSubmitting ? "Đang đăng nhập…" : t("auth.loginTitle")}
                </button>

                <Link
                  to={`/dang-ky?mode=${mode}`}
                  className="btn-outline-ink !mt-[30px] flex h-[62px] w-full rounded-[10px] !border-[1.5px] !border-[#7D879A] text-[25px] font-semibold"
                >
                  {t("auth.createAccountBtn")}
                </Link>
              </form>
            </div>

            {/* Lựa chọn phụ: chế độ lưu & hồ sơ mẫu (giữ đầy đủ chức năng, đặt gọn dưới thẻ) */}
            <div className="mt-4 w-full max-w-[500px] space-y-2 px-1 text-center text-[14px] text-ink-body">
              {supabaseService.isConfigured && (
                <p>
                  {mode === "cloud" ? (
                    <>
                      <Cloud className="mr-1 inline h-4 w-4 align-[-3px] text-ink-forest" />
                      Đang đăng nhập trực tuyến (đồng bộ Supabase).{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setMode("local");
                          setAuthError(null);
                        }}
                        className="font-semibold text-cobalt-link hover:underline"
                      >
                        Dùng trên thiết bị này
                      </button>
                    </>
                  ) : (
                    <>
                      <HardDrive className="mr-1 inline h-4 w-4 align-[-3px] text-brand-orange" />
                      Đang lưu trên thiết bị này, không cần xác minh email.{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setMode("cloud");
                          setAuthError(null);
                        }}
                        className="font-semibold text-cobalt-link hover:underline"
                      >
                        Chuyển sang trực tuyến
                      </button>
                    </>
                  )}
                </p>
              )}
              <button
                type="button"
                disabled={demoLoading}
                onClick={handleQuickDemo}
                className="inline-flex items-center justify-center gap-1.5 font-semibold text-ink-forest hover:text-brand-orange hover:underline"
              >
                <Sparkles className="h-4 w-4 text-brand-orange" />
                <span>
                  {demoLoading
                    ? "Đang mở hồ sơ mẫu…"
                    : "Trải nghiệm nhanh hồ sơ mẫu 8 học kỳ (Nga Ho)"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
