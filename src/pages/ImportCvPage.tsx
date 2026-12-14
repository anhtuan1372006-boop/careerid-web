import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FileText, Sparkles, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import { HeroBand } from '@/components/layout/HeroBand';
import { PageMeta } from '@/components/ui/PageMeta';
import { getDefaultDataForTemplate } from '@/content/sample-cvs';
import { COLOR_THEMES, STUDIO_THEME_IDS } from '@/cv-templates/themes';
import { generateId } from '@/lib/vietnamese';
import { extractTextFromFile, parseRawCvText, type ParsedCvDraft } from '@/services/cvImport';
import { useAuthStore } from '@/store/useAuthStore';
import { useCvStore } from '@/store/useCvStore';
import type { ColorTheme, CvData, DisplayStyle } from '@/types/cv';
import { useEntitlements } from '@/hooks/useEntitlements';

const EMPTY_DRAFT: ParsedCvDraft = {
  fullName: '',
  jobTitle: '',
  email: '',
  phone: '',
  location: '',
  summary: '',
  experienceText: '',
  educationText: '',
  projectsText: '',
  skillsText: '',
  activitiesText: '',
  certificatesText: '',
  awardsText: '',
  hobbiesText: '',
};

export const ImportCvPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const createCv = useCvStore((s) => s.createCv);
  const ent = useEntitlements();

  const [rawText, setRawText] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [draft, setDraft] = useState<ParsedCvDraft>(EMPTY_DRAFT);
  const [displayStyle, setDisplayStyle] = useState<DisplayStyle>('doanh-nghiep');
  const [colorTheme, setColorTheme] = useState<ColorTheme>('emerald');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setExtracting(true);
    try {
      const text = await extractTextFromFile(file);
      setRawText(text);
      const parsed = parseRawCvText(text);
      setDraft(parsed);
      toast.success('Đã tách nội dung từ tệp CV ngay trên thiết bị! Hãy kiểm tra và chỉnh sửa bên phải.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể đọc tệp CV.');
    } finally {
      setExtracting(false);
    }
  };

  const handleParseText = () => {
    if (!rawText.trim()) {
      toast.error('Hãy chọn tệp PDF/DOCX hoặc dán nội dung CV vào khung.');
      return;
    }
    setDraft(parseRawCvText(rawText));
    toast.success('Đã tách các mục CV! Bạn kiểm tra lại rồi bấm Tạo CV đẹp.');
  };

  const handleCreateCv = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.fullName.trim() && !draft.experienceText.trim()) {
      toast.error('Vui lòng nhập ít nhất Họ tên hoặc Kinh nghiệm trước khi tạo CV.');
      return;
    }

    const expLines = draft.experienceText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const eduLines = draft.educationText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const prjLines = draft.projectsText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const actLines = draft.activitiesText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const certLines = draft.certificatesText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const awardLines = draft.awardsText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);

    // Smartly parse header line (company + year range) and optional role line
    let parsedCompany = expLines[0] || '';
    let parsedStartYear = '';
    let parsedEndYear = '';
    let parsedCurrent = false;
    const yearRangeMatch = parsedCompany.match(
      /(?:[·|,–-]\s*)?((?:19|20)\d{2})\s*[–-]\s*((?:19|20)\d{2}|hiện\s*tại|present|nay)\b/i,
    );
    if (yearRangeMatch) {
      parsedStartYear = yearRangeMatch[1];
      if (/hiện|present|nay/i.test(yearRangeMatch[2])) {
        parsedCurrent = true;
      } else {
        parsedEndYear = yearRangeMatch[2];
      }
      parsedCompany = parsedCompany.replace(yearRangeMatch[0], '').replace(/[·|,\s–-]+$/, '').trim() || parsedCompany;
    }

    let parsedPosition = draft.jobTitle.trim() || '';
    let bulletSource = expLines.slice(1);
    if (bulletSource.length > 1 && !/^[•\-–*]/.test(bulletSource[0]) && bulletSource[0].length <= 50) {
      parsedPosition = bulletSource[0];
      bulletSource = bulletSource.slice(1);
    }
    const cleanedBullets = bulletSource.map((l) => l.replace(/^[•\-–*]\s*/, '').trim()).filter(Boolean);

    const cvData: CvData = {
      personal: {
        fullName: draft.fullName.trim(),
        jobTitle: draft.jobTitle.trim(),
        email: draft.email.trim(),
        phone: draft.phone.trim(),
        location: draft.location.trim(),
        website: '',
        summary: draft.summary.trim(),
      },
      experiences: expLines.length
        ? [
            {
              id: generateId('exp'),
              company: parsedCompany,
              position: parsedPosition,
              startYear: parsedStartYear,
              endYear: parsedEndYear,
              current: parsedCurrent,
              bullets: cleanedBullets.length ? cleanedBullets : [parsedCompany],
            },
          ]
        : [],
      education: eduLines.map((line) => ({
        id: generateId('edu'),
        degree: line,
        school: '',
        startYear: '',
        endYear: '',
        bullets: [],
      })),
      skills: draft.skillsText
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ id: generateId('sk'), name })),
      projects: prjLines.length
        ? [{ id: generateId('prj'), name: prjLines[0], description: prjLines.slice(1).join(' ') }]
        : [],
      activities: actLines.map((line) => ({ id: generateId('act'), title: line })),
      certificates: certLines.map((line) => ({ id: generateId('cert'), name: line, issuer: '', year: '' })),
      awards: awardLines.map((line) => ({ id: generateId('aw'), title: line })),
      hobbies: draft.hobbiesText
        .split(/[,;\n]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ id: generateId('hob'), name, icon: 'sprout' })),
      gallery: [],
    };

    if (!ent.canCreateCv) {
      ent.requirePlus('cv_versions');
      return;
    }
    const created = createCv({
      ownerId: user?.id ?? null,
      templateId: 'hanh-trinh',
      colorTheme,
      displayStyle,
      language: 'vi',
      targetRole: draft.jobTitle.trim(),
      title: draft.jobTitle.trim() ? `CV ${draft.jobTitle.trim()}` : `CV ${draft.fullName.trim() || 'CareerID'}`,
      initialData: cvData,
    });
    useCvStore.getState().updateCv(created.id, {
      showQr: true,
      showMonogram: true,
      fontPairing: displayStyle === 'sang-tao' ? 'editorial' : displayStyle === 'quoc-te' ? 'classic' : 'modern',
    });

    toast.success('Đã dựng bản CV đẳng cấp cao! Bạn có thể đổi màu, bấm AI nâng cấp hoặc tải PDF Vector ngay.');
    navigate(`/cv/${created.id}/xem-truoc`);
  };

  return (
    <>
      <PageMeta title="Nhập từ CV có sẵn (PDF / DOCX) – CareerID" />
      <div className="relative min-h-[calc(100vh-60px)] pb-16">
        <HeroBand variant="thin" />

        <div className="relative z-10 mx-auto max-w-[1320px] px-4 pt-8 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                to="/tao-cv"
                className="inline-flex items-center gap-1.5 text-[14.5px] font-bold text-[#C2410C] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" /> Quay lại Bắt đầu tạo CV
              </Link>
              <h1 className="mt-2 text-[32px] sm:text-[42px] font-extrabold text-ink-deep">
                Nhập từ CV có sẵn (PDF / DOCX)
              </h1>
              <p className="mt-1 text-[15.5px] text-ink-body">
                Đọc văn bản 100% trực tiếp trên thiết bị của bạn — bạn duyệt lại từng mục trước khi biến thành CV thiết kế đẹp trên CareerID.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-6 items-start">
            {/* Left: Upload & Raw Text */}
            <div className="career-card p-6 space-y-5">
              <h2 className="text-[20px] font-extrabold text-ink-deep">1. Chọn tệp hoặc dán văn bản</h2>

              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[18px] border-2 border-dashed border-mint-line bg-[#F4FCF9] p-6 text-center hover:bg-mint-active/40 transition-colors">
                <Upload className="h-8 w-8 text-ink-forest" />
                <span className="text-[15.5px] font-bold text-ink-forest">
                  {extracting ? 'Đang tách văn bản từ tệp…' : 'Chọn tệp PDF hoặc DOCX từ máy tính'}
                </span>
                <span className="text-[12.5px] text-ink-muted">
                  Xử lý cục bộ trên trình duyệt · Tối đa 12 MB
                </span>
                <input
                  type="file"
                  accept=".pdf,.docx"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>

              <div>
                <label className="mb-1.5 block text-[14.5px] font-bold text-ink">
                  Hoặc dán nội dung CV tại đây
                </label>
                <textarea
                  rows={12}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Dán nội dung từ Word, Google Docs hoặc CV cũ..."
                  className="career-input text-[14px]"
                />
              </div>

              <button
                type="button"
                onClick={handleParseText}
                className="btn-primary h-[46px] w-full text-[16px]"
              >
                <Sparkles className="h-4 w-4" />
                Tách thành các mục nháp
              </button>
            </div>

            {/* Right: Review Form & Template Selection */}
            <form onSubmit={handleCreateCv} className="career-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-brand-orange" />
                <h2 className="text-[20px] font-extrabold text-ink-deep">
                  2. Duyệt lại nội dung & chọn mẫu đẹp
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="mb-1 block text-[13.5px] font-bold text-ink">Họ và tên</label>
                  <input
                    type="text"
                    value={draft.fullName}
                    onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                    className="career-input h-[42px] text-[14.5px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13.5px] font-bold text-ink">Vị trí ứng tuyển</label>
                  <input
                    type="text"
                    value={draft.jobTitle}
                    onChange={(e) => setDraft({ ...draft, jobTitle: e.target.value })}
                    className="career-input h-[42px] text-[14.5px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13.5px] font-bold text-ink">Email</label>
                  <input
                    type="email"
                    value={draft.email}
                    onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                    className="career-input h-[42px] text-[14.5px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13.5px] font-bold text-ink">Số điện thoại</label>
                  <input
                    type="tel"
                    value={draft.phone}
                    onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                    className="career-input h-[42px] text-[14.5px]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[13.5px] font-bold text-ink">Giới thiệu</label>
                <textarea
                  rows={2}
                  value={draft.summary}
                  onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  className="career-input text-[14px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="mb-1 block text-[13.5px] font-bold text-ink">Kinh nghiệm</label>
                  <textarea
                    rows={4}
                    value={draft.experienceText}
                    onChange={(e) => setDraft({ ...draft, experienceText: e.target.value })}
                    className="career-input text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13.5px] font-bold text-ink">Học vấn</label>
                  <textarea
                    rows={4}
                    value={draft.educationText}
                    onChange={(e) => setDraft({ ...draft, educationText: e.target.value })}
                    className="career-input text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13.5px] font-bold text-ink">Kỹ năng (dấu phẩy)</label>
                  <textarea
                    rows={2}
                    value={draft.skillsText}
                    onChange={(e) => setDraft({ ...draft, skillsText: e.target.value })}
                    className="career-input text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13.5px] font-bold text-ink">Dự án</label>
                  <textarea
                    rows={2}
                    value={draft.projectsText}
                    onChange={(e) => setDraft({ ...draft, projectsText: e.target.value })}
                    className="career-input text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13.5px] font-bold text-ink">Hoạt động & CLB</label>
                  <textarea
                    rows={2}
                    value={draft.activitiesText}
                    onChange={(e) => setDraft({ ...draft, activitiesText: e.target.value })}
                    className="career-input text-[13.5px]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[13.5px] font-bold text-ink">Chứng chỉ & Giải thưởng</label>
                  <textarea
                    rows={2}
                    value={draft.certificatesText}
                    onChange={(e) => setDraft({ ...draft, certificatesText: e.target.value })}
                    className="career-input text-[13.5px]"
                  />
                </div>
              </div>

              <div>
                <span className="mb-2 block text-[14.5px] font-bold text-ink">
                  Chọn phong cách CV cao cấp & bảng màu
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'doanh-nghiep', name: 'Doanh nghiệp', sub: 'Thanh bên đậm sang trọng' },
                      { id: 'sang-tao', name: 'Sáng tạo', sub: 'Tạp chí Portfolio' },
                      { id: 'quoc-te', name: 'Quốc tế ATS', sub: 'Chuẩn Harvard · Tech' },
                    ] as Array<{ id: DisplayStyle; name: string; sub: string }>
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setDisplayStyle(st.id)}
                      className={`rounded-[12px] border p-1.5 transition-all ${
                        displayStyle === st.id
                          ? 'border-brand-orange bg-brand-peachSoft ring-2 ring-brand-orange/30'
                          : 'border-paper-border bg-white'
                      }`}
                    >
                      <div className="overflow-hidden rounded-[7px] border border-black/5">
                        <ScaledCvFrame
                          templateId="hanh-trinh"
                          colorTheme={colorTheme}
                          displayStyle={st.id}
                          language="vi"
                          data={getDefaultDataForTemplate('hanh-trinh')}
                          baseWidth={794}
                          baseHeight={1040}
                        />
                      </div>
                      <span className="mt-1.5 block text-center text-[12px] font-extrabold text-ink">
                        {st.name}
                      </span>
                      <span className="block text-center text-[10.5px] text-ink-muted">{st.sub}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {STUDIO_THEME_IDS.map((th) => {
                    const pal = COLOR_THEMES[th];
                    const active = colorTheme === th;
                    return (
                      <button
                        key={th}
                        type="button"
                        onClick={() => setColorTheme(th)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[12px] font-bold ${
                          active
                            ? 'border-brand-orange bg-brand-peachSoft text-[#C2410C]'
                            : 'border-paper-border bg-white text-ink'
                        }`}
                      >
                        <span className="flex h-4 w-4 overflow-hidden rounded-full border border-black/15">
                          <span className="h-full w-1/2" style={{ backgroundColor: pal.sidebarBg }} />
                          <span className="h-full w-1/2" style={{ backgroundColor: pal.secondary }} />
                        </span>
                        {pal.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button type="submit" className="btn-primary h-[50px] w-full text-[17px]">
                <span>Tạo CV đẹp từ nội dung đã duyệt</span>
                <ArrowRight className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};
