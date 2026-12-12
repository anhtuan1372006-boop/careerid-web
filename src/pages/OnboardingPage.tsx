import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarRange,
  Check,
  FileText,
  GraduationCap,
  Sparkles,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { computeSemesters } from '@/services/portfolioSeed';
import { useAuthStore } from '@/store/useAuthStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { CareerStage } from '@/types/portfolio';

const UNIVERSITY_SUGGESTIONS = [
  'Trường Đại học Nghệ An',
  'Trường Đại học Vinh',
  'Đại học Khoa học Xã hội và Nhân văn',
  'Đại học Bách khoa Hà Nội',
  'Đại học Bách khoa TP. Hồ Chí Minh',
  'Đại học Kinh tế Quốc dân',
  'Đại học Kinh tế TP. Hồ Chí Minh',
  'Đại học FPT',
  'Học viện Công nghệ Bưu chính Viễn thông',
  'Đại học Quốc gia Hà Nội',
];

const YEAR_PRESETS = [3.5, 4, 4.5, 5, 6];

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const profile = usePortfolioStore((s) => s.profile);
  const updateProfile = usePortfolioStore((s) => s.updateProfile);

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState(profile?.name || user?.fullName || '');
  const [stage, setStage] = useState<CareerStage>(profile?.stage || 'Sinh viên');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [secondaryEmail, setSecondaryEmail] = useState(profile?.secondaryEmail || '');

  const [school, setSchool] = useState(profile?.school || 'Trường Đại học Nghệ An');
  const [major, setMajor] = useState(profile?.major || '');
  const [cohort, setCohort] = useState(profile?.cohort || 'K2024');
  const [start, setStart] = useState(profile?.start || '2024-09');
  const [years, setYears] = useState<number>(profile?.years || 4);
  const [terms, setTerms] = useState<number>(profile?.terms || 2);
  const [studentCode, setStudentCode] = useState(profile?.studentCode || '');

  const [industry, setIndustry] = useState(profile?.industry || '');
  const [role, setRole] = useState(profile?.role || '');
  const [skills, setSkills] = useState(profile?.skills || '');
  const [chosenPath, setChosenPath] = useState<'portfolio' | 'quick-cv'>('portfolio');

  const previewTerms = computeSemesters({ start, years, terms, extra: 0 });

  const stepsMeta = [
    { title: 'Bạn là ai?', icon: User, desc: 'Thông tin cơ bản để mở đầu hồ sơ số.' },
    { title: 'Quá trình học tập', icon: GraduationCap, desc: 'Tự động tạo dòng thời gian đúng số học kỳ ngành học của bạn.' },
    { title: 'Mục tiêu & kỹ năng', icon: Sparkles, desc: 'Giúp CareerID gợi ý kỹ năng và chấm mức khớp JD chính xác hơn.' },
    { title: 'Chọn lối đi của bạn', icon: BookOpen, desc: 'Bạn luôn có thể dùng cả hai lối đi bất cứ lúc nào.' },
  ];

  const handleFinish = async () => {
    if (!name.trim()) {
      toast.error('Vui lòng nhập họ và tên.');
      setStep(0);
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        stage,
        phone: phone.trim(),
        secondaryEmail: secondaryEmail.trim(),
        school: school.trim(),
        major: major.trim(),
        cohort: cohort.trim(),
        start,
        years,
        terms,
        studentCode: studentCode.trim(),
        industry: industry.trim(),
        role: role.trim(),
        skills: skills.trim(),
        onboardingDone: true,
      });
      toast.success(`Đã khởi tạo hồ sơ với ${previewTerms.length} học kỳ!`);
      navigate(chosenPath === 'quick-cv' ? '/tao-cv' : '/ho-so', { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Chưa thể lưu thiết lập.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageMeta title="Thiết lập hồ sơ nền – CareerID" />
      <div className="relative min-h-[calc(100vh-60px)] pb-16">
        <HeroBand variant="thin" />

        <div className="relative z-10 mx-auto max-w-[980px] px-4 pt-8 sm:px-6">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-active px-4 py-1 text-[13.5px] font-bold text-ink-forest">
              Bước {step + 1} / 4 · Thiết lập hồ sơ nền (≤ 3 phút)
            </span>
            <h1 className="mt-3 text-[32px] sm:text-[44px] font-extrabold tracking-tight text-ink-deep">
              {stepsMeta[step].title}
            </h1>
            <p className="mt-2 text-[16px] text-ink-body">{stepsMeta[step].desc}</p>
          </div>

          {/* Stepper Bar */}
          <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-3">
            {stepsMeta.map((st, idx) => {
              const Icon = st.icon;
              const active = idx === step;
              const done = idx < step;
              return (
                <button
                  key={st.title}
                  type="button"
                  onClick={() => idx <= step && setStep(idx)}
                  className={`flex items-center justify-center gap-2 rounded-[14px] border px-3 py-2.5 text-[13.5px] font-bold transition-all ${
                    active
                      ? 'border-brand-border bg-brand-peachSoft text-brand-orange shadow-sm'
                      : done
                        ? 'border-mint-line bg-mint-active/60 text-ink-forest'
                        : 'border-paper-border bg-white/70 text-ink-muted'
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  <span className="hidden sm:inline truncate">{st.title}</span>
                </button>
              );
            })}
          </div>

          {/* Step Card */}
          <div className="career-card mt-6 p-6 sm:p-9">
            {step === 0 && (
              <div className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-[16px] font-bold text-ink">
                    Họ và tên <span className="text-brand-orange">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Thị Ngọc Ẩn"
                    className="career-input h-[50px]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[16px] font-bold text-ink">
                    Giai đoạn hiện tại của bạn
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(['Sinh viên', 'Đã tốt nghiệp', 'Đang đi làm'] as CareerStage[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStage(st)}
                        className={`rounded-[14px] border-2 px-4 py-3.5 text-left font-bold transition-all ${
                          stage === st
                            ? 'border-brand-orange bg-brand-peachSoft text-brand-orange'
                            : 'border-paper-border bg-paper-input text-ink hover:border-ink-inputBorder'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[15px] font-bold text-ink">
                      Số điện thoại (tùy chọn)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="09xx xxx xxx"
                      className="career-input h-[48px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[15px] font-bold text-ink">
                      Email cá nhân dự phòng (tùy chọn)
                    </label>
                    <input
                      type="email"
                      value={secondaryEmail}
                      onChange={(e) => setSecondaryEmail(e.target.value)}
                      placeholder="Tránh mất tài khoản khi khóa email .edu.vn"
                      className="career-input h-[48px]"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[15.5px] font-bold text-ink">
                      Trường Đại học / Cao đẳng
                    </label>
                    <input
                      type="text"
                      list="vn-schools"
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      placeholder="Nhập tên trường của bạn"
                      className="career-input h-[48px]"
                    />
                    <datalist id="vn-schools">
                      {UNIVERSITY_SUGGESTIONS.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[15.5px] font-bold text-ink">
                      Ngành học
                    </label>
                    <input
                      type="text"
                      value={major}
                      onChange={(e) => setMajor(e.target.value)}
                      placeholder="Ví dụ: Công nghệ thông tin"
                      className="career-input h-[48px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[15px] font-bold text-ink">Khóa</label>
                    <input
                      type="text"
                      value={cohort}
                      onChange={(e) => setCohort(e.target.value)}
                      placeholder="K2024"
                      className="career-input h-[48px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[15px] font-bold text-ink">
                      Tháng bắt đầu HK1
                    </label>
                    <input
                      type="month"
                      value={start}
                      onChange={(e) => setStart(e.target.value)}
                      className="career-input h-[48px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[15px] font-bold text-ink">
                      Mã sinh viên (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={studentCode}
                      onChange={(e) => setStudentCode(e.target.value)}
                      placeholder="Dùng nhận chứng nhận khoa"
                      className="career-input h-[48px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-2 block text-[15px] font-bold text-ink">
                      Số năm đào tạo (hỗ trợ ngành 3,5 – 6 năm)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {YEAR_PRESETS.map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setYears(yr)}
                          className={`rounded-full px-4 py-1.5 text-[14.5px] font-bold border transition-colors ${
                            years === yr
                              ? 'border-brand-orange bg-brand-orange text-white'
                              : 'border-paper-border bg-white text-ink hover:border-brand-orange'
                          }`}
                        >
                          {yr} năm
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-[15px] font-bold text-ink">
                      Số học kỳ mỗi năm
                    </label>
                    <div className="flex gap-2.5">
                      {[2, 3].map((tm) => (
                        <button
                          key={tm}
                          type="button"
                          onClick={() => setTerms(tm)}
                          className={`flex-1 rounded-[12px] border py-2.5 text-[14.5px] font-bold transition-colors ${
                            terms === tm
                              ? 'border-ink-forest bg-mint-active text-ink-forest'
                              : 'border-paper-border bg-white text-ink'
                          }`}
                        >
                          {tm} học kỳ/năm {tm === 3 ? '(có kỳ hè)' : ''}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live Semester Generation Preview */}
                <div className="rounded-[16px] border border-mint-line bg-mint-active/45 p-4 flex items-center gap-3">
                  <CalendarRange className="h-6 w-6 text-ink-forest shrink-0" />
                  <p className="text-[14.5px] text-ink-forest">
                    Hệ thống sẽ tự sinh <strong>{previewTerms.length} trang học kỳ</strong> từ{' '}
                    <strong>{previewTerms[0]?.academicYear}</strong> đến{' '}
                    <strong>{previewTerms[previewTerms.length - 1]?.academicYear}</strong>. Bạn luôn
                    có thể thêm học kỳ hoặc tiếp tục dùng sau khi tốt nghiệp.
                  </p>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-[15.5px] font-bold text-ink">
                      Lĩnh vực quan tâm
                    </label>
                    <input
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      placeholder="Ví dụ: Công nghệ phần mềm, Marketing, Giáo dục..."
                      className="career-input h-[48px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[15.5px] font-bold text-ink">
                      Vị trí mong muốn (có thể để trống)
                    </label>
                    <input
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="Ví dụ: Lập trình viên Frontend, Data Analyst..."
                      className="career-input h-[48px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[15.5px] font-bold text-ink">
                    Kỹ năng hiện có (ngăn cách bằng dấu phẩy)
                  </label>
                  <textarea
                    rows={3}
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="Ví dụ: TypeScript, React, Excel, Thuyết trình, Tiếng Anh, Quản lý dự án"
                    className="career-input"
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setChosenPath('portfolio')}
                  className={`flex flex-col items-start gap-3 rounded-[20px] border-2 p-6 text-left transition-all ${
                    chosenPath === 'portfolio'
                      ? 'border-ink-forest bg-mint-active/60 shadow-card-sm'
                      : 'border-paper-border bg-white hover:border-mint-line'
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-ink-forest text-white">
                    <CalendarRange className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-[12px] font-extrabold uppercase tracking-wider text-ink-forest">
                      Lối 2 · Khuyên dùng cho sinh viên
                    </span>
                    <h3 className="mt-1 text-[21px] font-extrabold text-ink-deep">
                      Xây hồ sơ số dài hạn
                    </h3>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-body">
                      Ghi trải nghiệm theo học kỳ kèm minh chứng, mời giảng viên/CLB xác nhận, rồi
                      tự tổng hợp nhiều CV theo từng vị trí có mã QR.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setChosenPath('quick-cv')}
                  className={`flex flex-col items-start gap-3 rounded-[20px] border-2 p-6 text-left transition-all ${
                    chosenPath === 'quick-cv'
                      ? 'border-brand-orange bg-brand-peachSoft shadow-card-sm'
                      : 'border-paper-border bg-white hover:border-brand-border'
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-brand-orange text-white">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#C2410C]">
                      Lối 1 · 10–20 phút
                    </span>
                    <h3 className="mt-1 text-[21px] font-extrabold text-ink-deep">
                      Tôi cần tạo CV ngay
                    </h3>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-body">
                      Chọn mẫu đẹp, điền thông tin đang có và tải PDF sắc nét ngay lập tức. Sau đó
                      chỉ cần 1 chạm để lưu các mục về Hồ sơ số.
                    </p>
                  </div>
                </button>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="mt-8 flex items-center justify-between gap-4 border-t border-paper-border pt-6">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="btn-outline-ink h-[48px] px-5 text-[16px]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Quay lại
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/ho-so')}
                  className="text-[15px] font-semibold text-ink-muted hover:text-ink underline"
                >
                  Bỏ qua thiết lập
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="btn-primary h-[48px] px-7 text-[17px]"
                >
                  <span>Tiếp tục</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleFinish}
                  className="btn-primary h-[50px] px-8 text-[18px]"
                >
                  <span>{saving ? 'Đang khởi tạo…' : 'Hoàn tất & Bắt đầu'}</span>
                  <Check className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
