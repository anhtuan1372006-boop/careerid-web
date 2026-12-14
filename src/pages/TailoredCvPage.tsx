import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  FileText,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { ScaledCvFrame } from '@/components/cv/ScaledCvFrame';
import { PortfolioShell } from '@/components/layout/PortfolioShell';
import { PageMeta } from '@/components/ui/PageMeta';
import { getDefaultDataForTemplate } from '@/content/sample-cvs';
import { TrustBadge } from '@/cv-templates/CvHelpers';
import { TEMPLATES_META } from '@/cv-templates/themes';
import { generateId } from '@/lib/vietnamese';
import { analyzeJobDescription, type RankedPortfolioEntry } from '@/services/aiAssistant';
import { resolveEntryTrustLevel, splitNormalizedSkills } from '@/services/portfolioSeed';
import { useAuthStore } from '@/store/useAuthStore';
import { useCvStore } from '@/store/useCvStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { ActivityItem, CertificateItem, CvData, ExperienceItem, ProjectItem, TemplateId } from '@/types/cv';
import { useEntitlements } from '@/hooks/useEntitlements';
import { useBillingStore } from '@/store/useBillingStore';

export const TailoredCvPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const profile = usePortfolioStore((s) => s.profile);
  const entries = usePortfolioStore((s) => s.entries);
  const createCv = useCvStore((s) => s.createCv);
  const ent = useEntitlements();
  const consumeJdAnalysis = useBillingStore((s) => s.consumeJdAnalysis);

  const [targetRole, setTargetRole] = useState(profile?.role || '');
  const [company, setCompany] = useState('');
  const [jd, setJd] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('hanh-trinh');
  const [skillsText, setSkillsText] = useState(() =>
    Array.from(
      new Set([
        ...splitNormalizedSkills(profile?.skills),
        ...entries.flatMap((e) => splitNormalizedSkills(e.skills)),
      ]),
    ).join(', '),
  );
  const [ranked, setRanked] = useState<RankedPortfolioEntry[] | null>(null);
  const [matchScore, setMatchScore] = useState<number | null>(null);
  const [matchedSkills, setMatchedSkills] = useState<string[]>([]);
  const [missingSkills, setMissingSkills] = useState<string[]>([]);
  const [missingTips, setMissingTips] = useState<Array<{ skill: string; tip: string }>>([]);

  const activeEntries = useMemo(() => entries.filter((e) => !e.draft), [entries]);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRole.trim()) {
      toast.error('Vui lòng nhập tên vị trí ứng tuyển.');
      return;
    }
    if (ent.enforced && !ent.isPlus && ent.jdRemaining <= 0) {
      ent.requirePlus('jd');
      return;
    }
    if (ent.enforced) void consumeJdAnalysis().catch(() => {});
    const baseSkills = splitNormalizedSkills(profile?.skills);
    const analysis = analyzeJobDescription(targetRole, jd, entries, baseSkills);
    setRanked(analysis.rankedEntries);
    setMatchScore(analysis.matchScore);
    setMatchedSkills(analysis.matchedSkills);
    setMissingSkills(analysis.missingSkills);
    setMissingTips(analysis.missingSuggestions);
    if (analysis.matchedSkills.length > 0) {
      const merged = Array.from(
        new Set([...analysis.matchedSkills, ...splitNormalizedSkills(skillsText)]),
      );
      setSkillsText(merged.join(', '));
    }
    toast.success('Đã phân tích mô tả công việc và xếp hạng các mục phù hợp nhất!');
  };

  const toggleItem = (id: string) => {
    setRanked((prev) =>
      prev ? prev.map((r) => (r.entry.id === id ? { ...r, selected: !r.selected } : r)) : prev,
    );
  };

  const moveItem = (idx: number, delta: -1 | 1) => {
    setRanked((prev) => {
      if (!prev) return prev;
      const target = idx + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleGenerateCv = () => {
    const chosen = (ranked || []).filter((r) => r.selected).map((r) => r.entry);
    if (chosen.length === 0) {
      toast.error('Hãy chọn ít nhất 1 mục trải nghiệm để đưa vào CV.');
      return;
    }
    if (!ent.canCreateCv) {
      ent.requirePlus('cv_versions');
      return;
    }
    if (!ent.canUseTemplate(selectedTemplate)) {
      ent.requirePlus('template');
      return;
    }
    if (profile?.language === 'English' && !ent.canUseEnglish) {
      ent.requirePlus('english');
      return;
    }

    const experiences: ExperienceItem[] = [];
    const projects: ProjectItem[] = [];
    const activities: ActivityItem[] = [];
    const certificates: CertificateItem[] = [];

    for (const item of chosen) {
      const trust = resolveEntryTrustLevel(item);
      const startYear = item.start ? item.start.slice(0, 4) : '';
      const endYear = item.ongoing ? null : item.end ? item.end.slice(0, 4) : '';

      if (item.type === 'Dự án' || item.type === 'Sản phẩm cá nhân' || item.type === 'Nghiên cứu') {
        projects.push({
          id: generateId('prj'),
          name: item.title,
          role: item.role,
          description: item.work,
          result: item.result,
          year: startYear,
          trustLevel: trust,
          sourceEntryId: item.id,
        });
      } else if (item.type === 'Chứng chỉ' || item.type === 'Khóa học' || item.type === 'Ngoại ngữ') {
        certificates.push({
          id: generateId('cert'),
          name: item.title,
          issuer: item.org || item.place || 'CareerID',
          year: startYear,
          trustLevel: trust,
        });
      } else if (item.type === 'CLB – Đoàn – Hội' || item.type === 'Tình nguyện') {
        activities.push({
          id: generateId('act'),
          title: item.title,
          organization: item.org,
          period: [startYear, item.ongoing ? 'Hiện tại' : endYear].filter(Boolean).join(' – '),
          description: [item.work, item.result].filter(Boolean).join(' '),
          trustLevel: trust,
          sourceEntryId: item.id,
        });
      } else {
        const bullets = [
          ...(item.work || '').split(/\r?\n/),
          ...(item.result ? [item.result] : []),
        ]
          .map((s) => s.replace(/^[•\-–]\s*/, '').trim())
          .filter(Boolean);

        experiences.push({
          id: generateId('exp'),
          position: item.role || item.title,
          company: item.org || item.title,
          startYear,
          endYear,
          current: item.ongoing,
          bullets: bullets.length ? bullets : [item.title],
          trustLevel: trust,
          verifierSummary: item.verifierSummary,
          sourceEntryId: item.id,
          sourceRevision: item.at,
        });
      }
    }

    // If user only picked projects/activities, promote top project to experience so CV looks balanced
    if (experiences.length === 0 && projects.length > 0) {
      const first = chosen[0];
      experiences.push({
        id: generateId('exp'),
        position: first.role || first.title,
        company: first.org || first.title,
        startYear: first.start?.slice(0, 4) || '',
        endYear: first.ongoing ? null : first.end?.slice(0, 4) || '',
        current: first.ongoing,
        bullets: [first.work, first.result].filter(Boolean),
        trustLevel: resolveEntryTrustLevel(first),
        verifierSummary: first.verifierSummary,
        sourceEntryId: first.id,
        sourceRevision: first.at,
      });
    }

    const skillItems = splitNormalizedSkills(skillsText).map((name) => ({
      id: generateId('sk'),
      name,
    }));

    const cvData: CvData = {
      personal: {
        fullName: (profile?.name || user?.fullName || '').toUpperCase(),
        jobTitle: targetRole.trim(),
        email: profile?.email || user?.email || '',
        phone: profile?.phone || '',
        website: '',
        location: '',
        summary: `Ứng tuyển vị trí ${targetRole.trim()}${
          company.trim() ? ` tại ${company.trim()}` : ''
        } với ${chosen.length} trải nghiệm thực tế có minh chứng từ Hồ sơ số CareerID.`,
        avatar: profile?.avatar || user?.avatar,
      },
      experiences,
      education: profile?.school || profile?.major
        ? [
            {
              id: generateId('edu'),
              degree: profile.major || 'Sinh viên Đại học',
              school: profile.school || '',
              startYear: profile.start?.slice(0, 4) || '',
              endYear: profile.start
                ? String(Number(profile.start.slice(0, 4)) + Math.round(profile.years || 4))
                : '',
              bullets: [],
            },
          ]
        : [],
      skills: skillItems,
      projects,
      activities,
      certificates,
      awards: [],
      hobbies: [],
      gallery: [],
    };

    const created = createCv({
      ownerId: user?.id ?? null,
      templateId: selectedTemplate,
      colorTheme: 'emerald',
      displayStyle: 'doanh-nghiep',
      language: profile?.language === 'English' ? 'en' : 'vi',
      targetRole: targetRole.trim(),
      title: [targetRole.trim(), company.trim()].filter(Boolean).join(' · '),
      initialData: cvData,
    });

    useCvStore.getState().updateCv(created.id, {
      targetCompany: company.trim(),
      jobDescription: jd.trim(),
      matchScore,
      showTrustBadges: true,
      showQr: true,
      showMonogram: true,
    });

    toast.success('Đã tổng hợp CV theo vị trí thành công! Bạn có thể tinh chỉnh và tải PDF Vector.');
    navigate(`/cv/${created.id}/xem-truoc`);
  };

  return (
    <>
      <PageMeta title="Tự tổng hợp CV theo vị trí (JD) – CareerID" />
      <PortfolioShell
        title="Tự tổng hợp CV theo vị trí ứng tuyển"
        subtitle="Dán mô tả công việc (JD), CareerID tự chấm điểm các trải nghiệm phù hợp nhất từ Hồ sơ số, chỉ ra kỹ năng còn thiếu và tạo ngay CV thiết kế đẹp kèm nhãn tin cậy."
      >
        {activeEntries.length === 0 ? (
          <div className="career-card p-10 text-center space-y-4">
            <FileText className="mx-auto h-12 w-12 text-brand-orange" />
            <h2 className="text-[22px] font-extrabold text-ink-deep">
              Hồ sơ số chưa có trải nghiệm hoàn chỉnh
            </h2>
            <p className="mx-auto max-w-md text-[15px] text-ink-body">
              Hãy thêm ít nhất 1 trải nghiệm (không phải bản nháp) vào dòng thời gian để hệ thống
              tổng hợp CV theo JD, hoặc dùng Lối 1 tạo CV nhanh ngay.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/trai-nghiem" className="btn-primary h-[46px] px-6 text-[15.5px]">
                Thêm trải nghiệm ngay
              </Link>
              <Link to="/tao-cv" className="btn-outline-ink h-[46px] px-5 text-[15px] bg-white">
                Tạo CV nhanh (Lối 1)
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-6 items-start">
            {/* Left: JD Input Form */}
            <form onSubmit={handleAnalyze} className="career-card p-6 space-y-4">
              <h2 className="text-[20px] font-extrabold text-ink-deep">1. Nhập vị trí & JD</h2>
              <div>
                <label className="mb-1.5 block text-[14.5px] font-bold text-ink">
                  Vị trí ứng tuyển <span className="text-brand-orange">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="Ví dụ: Thực tập sinh Frontend React, Chuyên viên Marketing..."
                  className="career-input h-[46px]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[14.5px] font-bold text-ink">
                  Công ty / Đơn vị tuyển dụng (tùy chọn)
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Ví dụ: FPT Software, Viettel, Shopee..."
                  className="career-input h-[46px]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[14.5px] font-bold text-ink">
                  Dán mô tả công việc (JD)
                </label>
                <textarea
                  rows={8}
                  value={jd}
                  onChange={(e) => setJd(e.target.value)}
                  placeholder="Dán yêu cầu kỹ năng, nhiệm vụ công việc từ tin tuyển dụng... CareerID sẽ trích xuất từ khóa và đề xuất những mục phù hợp nhất từ Hồ sơ số của bạn."
                  className="career-input text-[14.5px]"
                />
              </div>

              <button type="submit" className="btn-primary h-[48px] w-full text-[16.5px]">
                <Sparkles className="h-5 w-5" />
                Phân tích JD & Đề xuất trải nghiệm
              </button>
            </form>

            {/* Right: Match Results + Selection + Template Picker */}
            <div className="career-card p-6 space-y-5">
              {!ranked ? (
                <div className="py-12 text-center space-y-3">
                  <Sparkles className="mx-auto h-11 w-11 text-brand-orange" />
                  <h2 className="text-[20px] font-extrabold text-ink-deep">
                    Sẵn sàng chấm độ phù hợp với {activeEntries.length} mục trong Hồ sơ số
                  </h2>
                  <p className="mx-auto max-w-md text-[14.5px] text-ink-body">
                    Nhập vị trí và dán JD ở cột trái, hệ thống sẽ chấm % độ khớp, liệt kê kỹ năng còn
                    thiếu và sắp xếp các trải nghiệm theo mức độ liên quan + độ tin cậy.
                  </p>
                </div>
              ) : (
                <>
                  {/* Match Score Banner */}
                  <div className="rounded-[16px] border border-mint-line bg-[#EFFBF6] p-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="text-[12px] font-extrabold uppercase tracking-wider text-ink-forest">
                        Kết quả đối chiếu JD (Chỉ gợi ý · Bạn duyệt cuối)
                      </span>
                      <h2 className="mt-0.5 text-[24px] font-extrabold text-ink-deep">
                        {matchScore !== null
                          ? `Mức khớp với JD: ${matchScore}%`
                          : 'Đã xếp hạng trải nghiệm theo vị trí'}
                      </h2>
                    </div>
                    {matchedSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {matchedSkills.map((sk) => (
                          <span
                            key={sk}
                            className="inline-flex items-center gap-1 rounded-full bg-ink-forest px-2.5 py-0.5 text-[12px] font-bold text-white"
                          >
                            <CheckCircle2 className="h-3 w-3 text-[#A8F3E3]" /> {sk}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Missing Skills */}
                  {missingSkills.length > 0 && (
                    <div className="rounded-[14px] border border-[#E5C185] bg-[#FFF8EB] p-4 space-y-2">
                      <div className="flex items-center gap-2 text-[14px] font-extrabold text-[#7A4A00]">
                        <AlertCircle className="h-4 w-4 text-[#B26A00]" />
                        Kỹ năng JD yêu cầu nhưng hồ sơ chưa có minh chứng ({missingSkills.length}):
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {missingSkills.map((sk) => (
                          <span
                            key={sk}
                            className="rounded-full bg-white border border-[#E5C185] px-2.5 py-0.5 text-[12.5px] font-bold text-[#7A4A00]"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                      {missingTips[0] && (
                        <p className="text-[13px] text-[#7A4A00]">{missingTips[0].tip}</p>
                      )}
                    </div>
                  )}

                  {/* Ranked Entries Selector */}
                  <div>
                    <h3 className="text-[16px] font-extrabold text-ink-deep">
                      2. Duyệt & sắp xếp mục đưa vào CV ({ranked.filter((r) => r.selected).length}/
                      {ranked.length})
                    </h3>
                    <div className="mt-3 space-y-2.5">
                      {ranked.map((row, idx) => (
                        <div
                          key={row.entry.id}
                          className={`flex items-start justify-between gap-3 rounded-[14px] border p-3.5 transition-colors ${
                            row.selected
                              ? 'border-ink-forest/40 bg-[#F6FCF9]'
                              : 'border-paper-border bg-paper-input opacity-75'
                          }`}
                        >
                          <label className="flex items-start gap-3 flex-1 min-w-0 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={row.selected}
                              onChange={() => toggleItem(row.entry.id)}
                              className="mt-1 h-4 w-4 accent-brand-orange shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-[15px] text-ink">
                                  {row.entry.title}
                                </span>
                                <TrustBadge level={resolveEntryTrustLevel(row.entry)} />
                              </div>
                              <div className="text-[12.5px] text-ink-muted">
                                {[row.entry.type, row.entry.org, row.entry.role]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </div>
                              {row.matchedKeywords.length > 0 && (
                                <div className="mt-1 text-[12px] font-semibold text-ink-forest">
                                  Khớp từ khóa: {row.matchedKeywords.join(', ')}
                                </div>
                              )}
                            </div>
                          </label>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveItem(idx, -1)}
                              aria-label="Đưa lên"
                              className="rounded-lg border border-paper-border bg-white p-1.5 text-ink hover:border-brand-orange disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === ranked.length - 1}
                              onClick={() => moveItem(idx, 1)}
                              aria-label="Đưa xuống"
                              className="rounded-lg border border-paper-border bg-white p-1.5 text-ink hover:border-brand-orange disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Skills to include */}
                  <div>
                    <label className="mb-1.5 block text-[14.5px] font-bold text-ink">
                      Kỹ năng hiển thị trên CV
                    </label>
                    <input
                      type="text"
                      value={skillsText}
                      onChange={(e) => setSkillsText(e.target.value)}
                      className="career-input h-[44px] text-[14.5px]"
                    />
                  </div>

                  {/* Choose Rich Visual Template */}
                  <div>
                    <h3 className="text-[16px] font-extrabold text-ink-deep mb-2.5">
                      3. Chọn mẫu thiết kế CV
                    </h3>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                      {TEMPLATES_META.map((tpl) => {
                        const active = selectedTemplate === tpl.id;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => setSelectedTemplate(tpl.id)}
                            className={`flex flex-col items-center rounded-[12px] border p-1.5 transition-all ${
                              active
                                ? 'border-brand-orange bg-brand-peachSoft ring-2 ring-brand-orange/30'
                                : 'border-paper-border bg-white hover:border-brand-orange/60'
                            }`}
                          >
                            <div className="w-full overflow-hidden rounded-[7px] border border-paper-border/60 bg-white">
                              <ScaledCvFrame
                                templateId={tpl.id}
                                colorTheme={tpl.defaultTheme}
                                language="vi"
                                data={getDefaultDataForTemplate(tpl.id)}
                                baseWidth={794}
                                baseHeight={1060}
                              />
                            </div>
                            <span className="mt-1.5 text-[11.5px] font-bold text-ink truncate w-full text-center">
                              {tpl.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleGenerateCv}
                    className="btn-primary h-[52px] w-full text-[17.5px]"
                  >
                    <span>Tạo bản CV hoàn chỉnh & Chỉnh sửa</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </PortfolioShell>
    </>
  );
};
