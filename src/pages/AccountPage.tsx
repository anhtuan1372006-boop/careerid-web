import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Camera,
  ChevronDown,
  ChevronRight,
  Database,
  Download,
  Lock,
  LogOut,
  Trash2,
  User as UserIcon,
  Crown,
  FileArchive,
} from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { ASSETS } from '@/assets';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import { BottomMapStripProp, RibbonSlogan } from '@/components/decorations/Decorations';
import { HeroBand } from '@/components/layout/HeroBand';
import { AvatarCropModal } from '@/components/ui/AvatarCropModal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { PageMeta } from '@/components/ui/PageMeta';
import { NGA_HO_PREVIEW_DATA } from '@/content/sample-cvs';
import { exportFullPortfolioZip } from '@/services/archive';
import { useAuthStore } from '@/store/useAuthStore';
import { useCvStore } from '@/store/useCvStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { UiLanguage } from '@/types/auth';

type AccountTab = 'ho-so' | 'bao-mat' | 'du-lieu';

export const AccountPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const changePassword = useAuthStore((s) => s.changePassword);
  const logout = useAuthStore((s) => s.logout);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);

  const cvs = useCvStore((s) => s.cvs);
  const refresh = useCvStore((s) => s.refresh);
  const authMode = useAuthStore((s) => s.authMode);
  const portfolioProfile = usePortfolioStore((s) => s.profile);
  const portfolioEntries = usePortfolioStore((s) => s.entries);
  const consents = usePortfolioStore((s) => s.consents);
  const updatePortfolioProfile = usePortfolioStore((s) => s.updateProfile);
  const updateConsents = usePortfolioStore((s) => s.updateConsents);

  const tabParam = searchParams.get('tab');
  const activeTab: AccountTab =
    tabParam === 'bao-mat' ? 'bao-mat' : tabParam === 'du-lieu' ? 'du-lieu' : 'ho-so';

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [secondaryEmail, setSecondaryEmail] = useState(portfolioProfile?.secondaryEmail || '');
  const [uiLang, setUiLang] = useState<UiLanguage>(user?.uiLanguage || 'vi');
  const [savingProfile, setSavingProfile] = useState(false);

  // Security tab state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPass, setSavingPass] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);

  useEffect(() => {
    refresh(user?.id ?? null);
  }, [user?.id, refresh]);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setEmail(user.email);
      setUiLang(user.uiLanguage);
    }
  }, [user]);

  const setTab = (tab: AccountTab) => {
    setSearchParams(tab === 'ho-so' ? {} : { tab }, { replace: true });
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error('Vui lòng nhập họ và tên.');
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        uiLanguage: uiLang,
      });
      await updatePortfolioProfile({
        name: fullName.trim(),
        secondaryEmail: secondaryEmail.trim(),
      });
      toast.success('Đã lưu thay đổi');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể cập nhật hồ sơ.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLanguageImmediate = async (nextLang: UiLanguage) => {
    setUiLang(nextLang);
    try {
      await updateProfile({ uiLanguage: nextLang });
    } catch {
      // handled silently if form submits later
    }
  };

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ảnh đại diện tối đa 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCropSrc(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleAvatarCropped = async (dataUrl: string) => {
    await updateProfile({ avatar: dataUrl });
    toast.success('Đã cập nhật ảnh đại diện');
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('Mật khẩu mới phải có ít nhất 8 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu nhập lại không khớp.');
      return;
    }
    setSavingPass(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Đã đổi mật khẩu thành công');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Đổi mật khẩu thất bại.');
    } finally {
      setSavingPass(false);
    }
  };

  const handleDeleteAccount = async () => {
    await deleteAccount();
    setDeleteModalOpen(false);
    toast.success('Tài khoản đã được xóa.');
    navigate('/', { replace: true });
  };

  const demoMinimal = cvs.find((c) => c.id === 'demo-cv-minimal');
  const recentCvs =
    cvs.length >= 2 && demoMinimal && cvs[0].id !== demoMinimal.id
      ? [cvs[0], demoMinimal]
      : cvs.slice(0, 2);

  return (
    <>
      <PageMeta title="Tài khoản – CareerID" />

      <div className="relative min-h-[968px] pb-14">
        <HeroBand variant="tall" />

        <div className="relative mx-auto max-w-[1536px] px-4 sm:px-6 lg:px-[24px]">
          <RibbonSlogan className="hidden md:block absolute left-0 top-0 z-10 w-[355px] pc:w-[410px]" />

          {/* Header & Sub-tabs matching PC/11 */}
          <div className="relative z-10 pt-[10px] text-center">
            <h1 className="text-[40px] sm:text-[54px] pc:text-[62px] font-extrabold leading-tight tracking-[-1px] text-ink-deep">
              {t('account.title')}
            </h1>

            <div className="mt-2 flex items-center justify-center gap-12 text-[22px] sm:text-[24px]">
              <Link
                to="/cv-cua-toi"
                className="pb-2 font-medium text-ink hover:text-brand-orange transition-colors"
              >
                {t('nav.myCvs')}
              </Link>
              <span className="relative pb-2 font-bold text-brand-orange">
                {t('nav.account')}
                <span className="absolute inset-x-[-20px] bottom-0 h-[3.5px] rounded-full bg-brand-orange" />
              </span>
            </div>
          </div>

          {/* 3-Column Account Workspace matching PC/11 */}
          <div className="relative z-10 mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[260px_minmax(0,468px)_1fr] pc:mt-[56px] pc:grid-cols-[262px_458px_minmax(0,1fr)] pc:gap-x-[20px]">
            {/* Left Sidebar Card */}
            <aside className="career-card space-y-2 p-3.5 lg:min-h-[690px] lg:pt-[28px]">
              <button
                type="button"
                onClick={() => setTab('ho-so')}
                className={`flex w-full items-center gap-[18px] whitespace-nowrap rounded-[10px] px-[18px] py-[12px] text-[21px] transition-all text-left ${
                  activeTab === 'ho-so'
                    ? 'border-[1.5px] border-brand-border bg-brand-peachSoft font-medium text-brand-orange shadow-sm'
                    : 'font-medium text-ink hover:bg-paper-deep/70'
                }`}
              >
                <UserIcon className="h-[28px] w-[28px]" strokeWidth={1.7} />
                <span>{t('account.profileTab')}</span>
              </button>

              <button
                type="button"
                onClick={() => setTab('bao-mat')}
                className={`flex w-full items-center gap-[18px] whitespace-nowrap rounded-[10px] px-[18px] py-[12px] text-[21px] transition-all text-left ${
                  activeTab === 'bao-mat'
                    ? 'border-[1.5px] border-brand-border bg-brand-peachSoft font-medium text-brand-orange shadow-sm'
                    : 'font-medium text-ink hover:bg-paper-deep/70'
                }`}
              >
                <Lock className="h-[28px] w-[28px]" strokeWidth={1.7} />
                <span>{t('account.securityTab')}</span>
              </button>

              <button
                type="button"
                onClick={() => setTab('du-lieu')}
                className={`flex w-full items-center gap-[18px] whitespace-nowrap rounded-[10px] px-[18px] py-[12px] text-[21px] transition-all text-left ${
                  activeTab === 'du-lieu'
                    ? 'border-[1.5px] border-brand-border bg-brand-peachSoft font-medium text-brand-orange shadow-sm'
                    : 'font-medium text-ink hover:bg-paper-deep/70'
                }`}
              >
                <Database className="h-[26px] w-[26px]" strokeWidth={1.7} />
                <span className="text-[19px]">Dữ liệu & ZIP</span>
              </button>

              <Link
                to="/goi-cua-toi"
                className="flex w-full items-center gap-[18px] whitespace-nowrap rounded-[10px] px-[18px] py-[12px] text-left text-[19px] font-medium text-ink transition-all hover:bg-paper-deep/70"
              >
                <Crown className="h-[26px] w-[26px]" strokeWidth={1.7} />
                <span>Gói & thanh toán</span>
              </Link>
              <Link
                to="/ho-so-so"
                className="flex w-full items-center gap-[18px] whitespace-nowrap rounded-[10px] px-[18px] py-[12px] text-left text-[19px] font-medium text-ink transition-all hover:bg-paper-deep/70"
              >
                <FileArchive className="h-[26px] w-[26px]" strokeWidth={1.7} />
                <span>Tệp Hồ sơ số</span>
              </Link>
            </aside>

            {/* Center Profile / Security Form Card */}
            <section className="career-card p-6 sm:p-8">
              {activeTab === 'ho-so' ? (
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-[32px] sm:text-[38px] font-extrabold leading-tight text-ink-deep">
                        {t('account.profileTab')}
                      </h2>
                      <p className="mt-1.5 text-[16.5px] text-ink-body">{t('account.profileDesc')}</p>
                    </div>
                    <label
                      title="Đổi ảnh đại diện"
                      className="group relative cursor-pointer shrink-0"
                    >
                      <img
                        src={user?.avatar || ASSETS.ngaHoAvatar}
                        alt={user?.fullName || 'Avatar'}
                        className="h-14 w-14 rounded-full object-cover ring-2 ring-paper-border group-hover:ring-brand-orange"
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-brand-orange text-white shadow">
                        <Camera className="h-3.5 w-3.5" />
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarFile}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <form onSubmit={handleProfileSave} className="mt-[34px] space-y-[22px]">
                    <div>
                      <label htmlFor="acc-name" className="mb-[12px] block text-[20.5px] font-semibold text-ink">
                        {t('auth.fullName')}
                      </label>
                      <input
                        id="acc-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="career-input h-[54px] rounded-[8px] !border-[1.5px] !border-[#9AA1AE] text-[20px]"
                      />
                    </div>

                    <div>
                      <label htmlFor="acc-email" className="mb-[12px] block text-[20.5px] font-semibold text-ink">
                        {t('auth.email')}
                      </label>
                      <input
                        id="acc-email"
                        type="email"
                        value={email}
                        disabled={authMode === 'cloud'}
                        onChange={(e) => setEmail(e.target.value)}
                        className="career-input h-[54px] rounded-[8px] !border-[1.5px] !border-[#9AA1AE] text-[20px] disabled:opacity-70"
                      />
                    </div>

                    <div>
                      <label htmlFor="acc-secondary" className="mb-[10px] block text-[17px] font-semibold text-ink">
                        Email cá nhân dự phòng
                      </label>
                      <input
                        id="acc-secondary"
                        type="email"
                        value={secondaryEmail}
                        onChange={(e) => setSecondaryEmail(e.target.value)}
                        placeholder="Tránh mất hồ sơ khi email .edu.vn hết hạn"
                        className="career-input h-[46px] rounded-[8px] !border-[1.5px] !border-[#9AA1AE] text-[16px]"
                      />
                    </div>

                    <div>
                      <label htmlFor="acc-lang" className="mb-[12px] block text-[20.5px] font-semibold text-ink">
                        {t('account.uiLanguage')}
                      </label>
                      <div className="relative">
                        <select
                          id="acc-lang"
                          value={uiLang}
                          onChange={(e) => handleLanguageImmediate(e.target.value as UiLanguage)}
                          className="career-input h-[52px] rounded-[8px] !border-[1.5px] !border-[#9AA1AE] appearance-none pr-12 text-[20px]"
                        >
                          <option value="vi">Tiếng Việt</option>
                          <option value="en">English</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-body" />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="btn-primary !mt-[44px] h-[57px] w-full rounded-[8px] text-[26px] font-semibold"
                    >
                      {savingProfile ? 'Đang lưu…' : t('account.saveChanges')}
                    </button>
                  </form>
                </div>
              ) : activeTab === 'du-lieu' ? (
                <div className="space-y-5">
                  <div>
                    <h2 className="text-[30px] sm:text-[34px] font-extrabold text-ink-deep">
                      Quyền dữ liệu & Sao lưu
                    </h2>
                    <p className="mt-1 text-[15px] text-ink-body">
                      Bạn làm chủ hoàn toàn dữ liệu cá nhân theo Luật 91/2025/QH15 và Luật AI 134/2025/QH15.
                    </p>
                  </div>

                  <div className="space-y-3 rounded-[16px] border border-paper-border bg-paper-input p-4">
                    <label className="flex items-start justify-between gap-3 cursor-pointer">
                      <div>
                        <div className="font-bold text-[15px] text-ink">Cho phép AI gợi ý viết CV</div>
                        <p className="text-[13px] text-ink-muted">
                          AI chỉ gợi ý từ dữ liệu bạn đã nhập, không tự thêm thành tích và không gửi minh chứng gốc.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={consents.aiAssist}
                        onChange={(e) => {
                          void updateConsents({ aiAssist: e.target.checked });
                          toast.success(
                            e.target.checked ? 'Đã bật AI gợi ý' : 'Đã tắt hoàn toàn AI gợi ý',
                          );
                        }}
                        className="mt-1 h-4 w-4 accent-brand-orange shrink-0"
                      />
                    </label>

                    <label className="flex items-start justify-between gap-3 cursor-pointer border-t border-paper-border/70 pt-3">
                      <div>
                        <div className="font-bold text-[15px] text-ink">Nhắc cập nhật cuối học kỳ & mục nháp</div>
                        <p className="text-[13px] text-ink-muted">
                          Tối đa 3 thông báo/tuần, không gửi trong giờ yên tĩnh 22:00–07:00.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={Boolean(portfolioProfile?.reminders)}
                        onChange={(e) => {
                          void updatePortfolioProfile({ reminders: e.target.checked });
                          toast.success('Đã cập nhật cài đặt nhắc nhở');
                        }}
                        className="mt-1 h-4 w-4 accent-brand-orange shrink-0"
                      />
                    </label>

                    <label className="flex items-start justify-between gap-3 cursor-pointer border-t border-paper-border/70 pt-3">
                      <div>
                        <div className="font-bold text-[15px] text-ink">Cho phép tìm thấy trên Google</div>
                        <p className="text-[13px] text-ink-muted">
                          Mặc định tắt — trang hồ sơ chia sẻ chỉ mở với người có liên kết hoặc QR của bạn.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={consents.searchIndex}
                        onChange={(e) => {
                          void updateConsents({ searchIndex: e.target.checked });
                          toast.success('Đã cập nhật tùy chọn lập chỉ mục');
                        }}
                        className="mt-1 h-4 w-4 accent-brand-orange shrink-0"
                      />
                    </label>
                  </div>

                  <div className="rounded-[16px] border border-mint-line bg-[#EFFBF6] p-4 space-y-3">
                    <div className="font-bold text-[15.5px] text-ink-forest">
                      Xuất toàn bộ dữ liệu miễn phí (ZIP)
                    </div>
                    <p className="text-[13.5px] text-ink-body">
                      Tải gói ZIP chứa tệp JSON chuẩn mở, toàn bộ {portfolioEntries.length} mục trải
                      nghiệm, {cvs.length} bản CV và các tệp minh chứng kèm mã SHA-256.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (!portfolioProfile) return;
                        const file = exportFullPortfolioZip({
                          profile: portfolioProfile,
                          entries: portfolioEntries,
                          cvs,
                          consents,
                        });
                        toast.success(`Đã xuất gói sao lưu ${file}`);
                      }}
                      className="btn-primary h-[44px] w-full text-[15.5px]"
                    >
                      <Download className="h-4 w-4" />
                      Tải toàn bộ hồ sơ (.ZIP)
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-paper-border pt-4">
                    <Link to="/dieu-khoan" className="text-[14.5px] font-bold text-[#C2410C] underline">
                      Xem Chính sách bảo mật & Pháp lý
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteModalOpen(true)}
                      className="inline-flex h-[42px] items-center gap-2 rounded-[11px] border border-feedback-badText/40 bg-feedback-badBg px-4 text-[14.5px] font-semibold text-feedback-badText"
                    >
                      <Trash2 className="h-4 w-4" />
                      Yêu cầu xóa tài khoản
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-[32px] sm:text-[36px] font-extrabold text-ink-deep">
                      {t('account.securityTab')}
                    </h2>
                    <p className="mt-1 text-[16px] text-ink-body">
                      Đổi mật khẩu định kỳ để giữ tài khoản và dữ liệu CV an toàn.
                    </p>
                  </div>

                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div>
                      <label htmlFor="cur-pass" className="mb-1.5 block text-[16px] font-bold text-ink">
                        {t('account.currentPassword')}
                      </label>
                      <input
                        id="cur-pass"
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="career-input h-[48px]"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="new-pass" className="mb-1.5 block text-[16px] font-bold text-ink">
                        {t('auth.newPassword')}
                      </label>
                      <input
                        id="new-pass"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="career-input h-[48px]"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="cf-pass" className="mb-1.5 block text-[16px] font-bold text-ink">
                        {t('auth.confirmPassword')}
                      </label>
                      <input
                        id="cf-pass"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="career-input h-[48px]"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingPass}
                      className="btn-primary h-[50px] w-full rounded-[12px] text-[18px]"
                    >
                      {savingPass ? 'Đang cập nhật…' : t('account.changePassword')}
                    </button>
                  </form>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-paper-border pt-5">
                    <button
                      type="button"
                      onClick={async () => {
                        await logout();
                        toast.success('Đã đăng xuất');
                        navigate('/');
                      }}
                      className="btn-outline-ink h-[44px] px-5 text-[15.5px]"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>{t('nav.logout')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteModalOpen(true)}
                      className="inline-flex h-[44px] items-center gap-2 rounded-[11px] border border-feedback-badText/40 bg-feedback-badBg px-4 text-[15px] font-semibold text-feedback-badText hover:brightness-95"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>{t('account.deleteAccount')}</span>
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Right Recent CVs Card matching PC/11 */}
            <aside className="career-card p-6 sm:p-8">
              <h2 className="text-[32px] sm:text-[38px] font-extrabold leading-tight text-ink-deep">
                {t('account.recentCvs')}
              </h2>
              <p className="mt-1.5 text-[16.5px] text-ink-body">{t('account.recentCvsDesc')}</p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recentCvs.length > 0 ? (
                  recentCvs.map((cv, idx) => (
                    <Link
                      key={cv.id}
                      to={`/cv/${cv.id}/chinh-sua`}
                      className={`block overflow-hidden rounded-[14px] border bg-white shadow-cv transition hover:-translate-y-1 ${
                        idx === 0 ? 'border-mint-line' : 'border-paper-border'
                      }`}
                    >
                      <ScaledCvFrame
                        templateId={idx === 1 && cv.templateId === 'toi-gian' ? 'toi-gian' : cv.templateId}
                        colorTheme={cv.colorTheme}
                        displayStyle={cv.displayStyle}
                        language={cv.language}
                        data={
                          idx === 0 && cv.id === 'demo-cv-hanh-trinh'
                            ? { ...NGA_HO_PREVIEW_DATA, ...cv.data }
                            : cv.data
                        }
                        variant={
                          idx === 0
                            ? 'standard'
                            : cv.templateId === 'toi-gian'
                              ? 'monochrome-minimal'
                              : 'standard'
                        }
                        baseWidth={794}
                        baseHeight={1060}
                      />
                    </Link>
                  ))
                ) : (
                  <p className="col-span-2 py-10 text-center text-ink-muted">
                    Bạn chưa chỉnh sửa CV nào gần đây.
                  </p>
                )}
              </div>

              <Link
                to="/cv-cua-toi"
                className="btn-outline-orange mt-6 h-[56px] w-full rounded-[12px] text-[22px] font-bold"
              >
                <span>{t('account.viewMyCvs')}</span>
                <ChevronRight className="h-6 w-6" />
              </Link>
            </aside>
          </div>

          <BottomMapStripProp className="hidden lg:block -mt-8 ml-4 w-[620px] relative z-0" />
        </div>
      </div>

      <ConfirmModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Xóa tài khoản vĩnh viễn?"
        description="Toàn bộ thông tin tài khoản và các CV đang lưu của bạn sẽ bị xóa vĩnh viễn và không thể khôi phục."
        confirmLabel="Xóa tài khoản"
        requireKeyword="XÓA"
      />

      <AvatarCropModal
        open={cropSrc !== null}
        imageSrc={cropSrc}
        onClose={() => setCropSrc(null)}
        onCropped={handleAvatarCropped}
      />
    </>
  );
};
