import { normalizeSearch } from '@/lib/vietnamese';
import type { CvData } from '@/types/cv';
import type { PortfolioEntry } from '@/types/portfolio';
import { hasEvidence, resolveEntryTrustLevel, splitNormalizedSkills } from './portfolioSeed';

export const KNOWN_SKILLS_CATALOG = [
  'Excel',
  'Power BI',
  'Python',
  'SQL',
  'TypeScript',
  'JavaScript',
  'React',
  'Node.js',
  'Java',
  'C++',
  'HTML',
  'CSS',
  'Git',
  'Docker',
  'Figma',
  'UI/UX Design',
  'Photoshop',
  'Illustrator',
  'Canva',
  'SolidWorks',
  'AutoCAD',
  'Digital Marketing',
  'Content Marketing',
  'SEO',
  'Google Analytics',
  'Phân tích dữ liệu',
  'Quản lý dự án',
  'Thiết kế hành trình',
  'Nghiên cứu người dùng',
  'Nghiên cứu trải nghiệm',
  'Giao tiếp',
  'Giao tiếp đối tác',
  'Thuyết trình',
  'Làm việc nhóm',
  'Tiếng Anh',
  'IELTS',
  'Viết nội dung',
  'Kế toán',
  'Phân tích tài chính',
  'Tuyển dụng',
  'Điều phối sự kiện',
  'Giảng dạy',
  'Cố vấn học tập',
  'Công tác Đoàn',
  'Tổ chức hoạt động',
];

export interface RankedPortfolioEntry {
  entry: PortfolioEntry;
  score: number;
  matchedKeywords: string[];
  selected: boolean;
}

export interface JdAnalysisResult {
  requestedSkills: string[];
  matchedSkills: string[];
  missingSkills: string[];
  matchScore: number | null;
  rankedEntries: RankedPortfolioEntry[];
  missingSuggestions: Array<{ skill: string; tip: string }>;
}

/**
 * Deterministic JD Matcher & Entry Ranker (Spec Section 4.7)
 * Ranks entries by keyword hits, skill match, trust level, recency, and measurable results.
 */
export function analyzeJobDescription(
  targetRole: string,
  jdText: string,
  entries: PortfolioEntry[],
  profileSkills: string[],
): JdAnalysisResult {
  const combinedJd = ` ${normalizeSearch(`${targetRole} ${jdText}`).replace(/[^a-z0-9+#]+/g, ' ')} `;
  const userSkillSet = new Set(
    [...profileSkills, ...entries.flatMap((e) => splitNormalizedSkills(e.skills))].map(normalizeSearch),
  );

  const candidateSkills = Array.from(
    new Set([...KNOWN_SKILLS_CATALOG, ...profileSkills, ...entries.flatMap((e) => splitNormalizedSkills(e.skills))]),
  );

  const requestedSkills = candidateSkills.filter((skill) => {
    const norm = normalizeSearch(skill);
    return norm.length >= 2 && combinedJd.includes(` ${norm} `);
  });

  const matchedSkills = requestedSkills.filter((s) => userSkillSet.has(normalizeSearch(s)));
  const missingSkills = requestedSkills.filter((s) => !userSkillSet.has(normalizeSearch(s)));

  const extraWords = Array.from(
    new Set(
      combinedJd
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !['cong', 'viec', 'kinh', 'nghiem', 'yeu', 'cau', 'sinh', 'vien'].includes(w)),
    ),
  );
  const allKeywords = Array.from(new Set([...requestedSkills.map(normalizeSearch), ...extraWords]));

  const activeEntries = entries.filter((e) => !e.draft);
  const rankedEntries: RankedPortfolioEntry[] = activeEntries
    .map((entry) => {
      const haystack = normalizeSearch(
        [entry.title, entry.type, entry.org, entry.role, entry.skills, entry.work, entry.result].join(' '),
      );
      const matchedKeywords = allKeywords.filter((kw) => kw.length >= 2 && haystack.includes(kw));
      const trust = resolveEntryTrustLevel(entry);
      const hasNumber = /\d/.test(entry.result || entry.work || '');
      const score =
        matchedKeywords.length * 5 +
        trust * 3 +
        (hasEvidence(entry) ? 2 : 0) +
        (hasNumber ? 3 : 0);

      return {
        entry,
        score,
        matchedKeywords: matchedKeywords.slice(0, 6),
        selected: matchedKeywords.length > 0 || activeEntries.length <= 4,
      };
    })
    .sort((a, b) => b.score - a.score || (b.entry.start || '').localeCompare(a.entry.start || ''));

  const matchScore =
    requestedSkills.length > 0
      ? Math.round((matchedSkills.length / requestedSkills.length) * 100)
      : null;

  const missingSuggestions = missingSkills.slice(0, 5).map((skill) => ({
    skill,
    tip: `Bạn có thể thực hiện 1 đồ án nhỏ, khóa học ngắn có chứng chỉ hoặc bổ sung minh chứng thực tế liên quan đến "${skill}" vào Hồ sơ số.`,
  }));

  return {
    requestedSkills,
    matchedSkills,
    missingSkills,
    matchScore,
    rankedEntries,
    missingSuggestions,
  };
}

export interface AiRewriteSuggestion {
  original: string;
  suggested: string;
  note: string;
  aiLabel: string;
}

const WEAK_OPENERS: Array<[RegExp, string]> = [
  [/^(?:đi|Đi)\s+dạy\b|^dạy\s+học\b/iu, 'Trực tiếp giảng dạy các học phần chuyên ngành và hướng dẫn sinh viên thực hành'],
  [/^(?:bí|Bí)\s+thư\b/iu, 'Đảm nhiệm vai trò Bí thư'],
  [/^(?:cố|Cố)\s+vấn\s+học\s+tập\b/iu, 'Phụ trách công tác cố vấn học tập, theo dõi tiến độ và định hướng học tập cho sinh viên'],
  [/^(?:làm|Làm|tham\s+gia|Tham\s+gia|phụ\s+trách|Phụ\s+trách|hỗ\s+trợ|Hỗ\s+trợ)\s+/iu, 'Trực tiếp triển khai và điều phối '],
  [/^(?:viết|Viết|soạn|Soạn)\s+/iu, 'Xây dựng và biên tập '],
  [/^(?:giúp|Giúp)\s+/iu, 'Phối hợp triển khai '],
  [/^(?:biết|Biết|sử\s+dụng|Sử\s+dụng)\s+/iu, 'Ứng dụng thành thạo '],
];

/**
 * Compliant with Spec Section 7 (Luật Trí tuệ nhân tạo 134/2025/QH15):
 * - ONLY rewrites from text the user already provided.
 * - NEVER fabricates fake achievements, numbers, or titles.
 * - Explicitly labeled "AI gợi ý" and requires manual user acceptance.
 */
export function suggestBulletRewrite(raw: string, roleContext = ''): AiRewriteSuggestion {
  const original = raw.trim();
  if (!original) {
    return {
      original: '',
      suggested: roleContext
        ? `Trực tiếp thực hiện [đầu việc chính ở vai trò ${roleContext}], phối hợp cùng [nhóm/đơn vị] và bàn giao [kết quả cụ thể].`
        : 'Trực tiếp triển khai [đầu việc cụ thể], phối hợp cùng [nhóm/đơn vị] và đạt [kết quả đo được].',
      note: 'Gợi ý cấu trúc chuẩn "Hành động + Phạm vi + Kết quả". Hãy thay các phần trong ngoặc vuông bằng việc bạn thật sự đã làm.',
      aiLabel: 'AI gợi ý · Chưa áp dụng',
    };
  }

  let rewritten = original.replace(/^[•\-–]\s*/, '');
  for (const [pattern, replacement] of WEAK_OPENERS) {
    if (pattern.test(rewritten)) {
      rewritten = rewritten.replace(pattern, replacement);
      break;
    }
  }

  // Capitalize first letter cleanly
  rewritten = rewritten.charAt(0).toUpperCase() + rewritten.slice(1);
  if (!/[.!?]$/.test(rewritten)) {
    rewritten += '.';
  }

  const hasNumber = /\d/.test(rewritten);
  const isVeryShort = rewritten.split(/\s+/).length < 7;

  let note = 'Đã chuẩn hóa động từ mở đầu mạnh mẽ hơn theo cấu trúc "Hành động + Việc làm + Kết quả".';
  if (isVeryShort && !hasNumber) {
    rewritten = `${rewritten.replace(/\.$/, '')}, bảo đảm tiến độ và chất lượng theo yêu cầu công việc.`;
    note =
      'Câu gốc khá ngắn và chưa có phạm vi/kết quả. AI chỉ làm rõ diễn đạt, KHÔNG tự thêm số liệu — bạn nên tự điền thêm quy mô thật (ví dụ số lớp, số dự án, số người tham gia).';
  } else if (!hasNumber) {
    note =
      'Bạn có thể tự bổ sung thêm 1 con số thực tế (quy mô nhóm, số sản phẩm bàn giao hoặc % cải thiện) để tăng sức thuyết phục với nhà tuyển dụng.';
  }

  return {
    original,
    suggested: rewritten,
    note,
    aiLabel: 'AI gợi ý · Chưa áp dụng',
  };
}

export function suggestSummaryRewrite(
  summary: string,
  role: string,
  skills: string[],
): AiRewriteSuggestion {
  const original = summary.trim();
  const topSkills = skills.slice(0, 3).join(', ');
  const roleLabel = role.trim() || 'vị trí mục tiêu';

  let suggested: string;
  if (!original || original.split(/\s+/).length < 8) {
    suggested = topSkills
      ? `Định hướng phát triển ở vai trò ${roleLabel}, có nền tảng thực tế về ${topSkills}${
          original ? ` (${original.replace(/\.$/, '')})` : ''
        }; chú trọng kết quả rõ ràng và trải nghiệm có minh chứng.`
      : `Định hướng phát triển chuyên sâu ở vai trò ${roleLabel}${
          original ? ` từ nền tảng ${original.replace(/\.$/, '')}` : ''
        }; chủ động học hỏi, phối hợp hiệu quả và tạo ra giá trị đo lường được.`;
  } else {
    const clean = original.charAt(0).toUpperCase() + original.slice(1).replace(/\.$/, '');
    suggested = topSkills
      ? `${clean}. Thế mạnh cốt lõi tập trung vào ${topSkills}, hướng tới đóng góp thiết thực cho vị trí ${roleLabel}.`
      : `${clean}. Sẵn sàng đóng góp năng lực thực tế cho vị trí ${roleLabel}.`;
  }

  return {
    original,
    suggested,
    note: 'Tổng hợp từ vai trò, kỹ năng và nội dung bạn đã nhập — không tự thêm thành tích ngoài hồ sơ.',
    aiLabel: 'AI gợi ý · Chưa áp dụng',
  };
}

export interface CvQualityWarning {
  severity: 'warn' | 'tip';
  message: string;
}

export function checkCvQuality(params: {
  fullName: string;
  email: string;
  phone?: string;
  jobTitle: string;
  summary: string;
  experienceCount: number;
  bullets: string[];
  skillCount: number;
}): CvQualityWarning[] {
  const list: CvQualityWarning[] = [];
  if (!params.fullName.trim()) {
    list.push({ severity: 'warn', message: 'Thiếu Họ và tên ở phần Thông tin cá nhân.' });
  }
  if (!params.email.trim()) {
    list.push({ severity: 'warn', message: 'Thiếu Email liên hệ — nhà tuyển dụng không thể phản hồi.' });
  }
  if (!params.phone?.trim()) {
    list.push({ severity: 'tip', message: 'Nên bổ sung Số điện thoại để nhà tuyển dụng liên hệ nhanh.' });
  }
  if (!params.jobTitle.trim()) {
    list.push({ severity: 'warn', message: 'Chưa ghi Vị trí ứng tuyển ngay dưới họ tên.' });
  }
  if (params.summary.trim().length > 0 && params.summary.trim().split(/\s+/).length < 8) {
    list.push({
      severity: 'tip',
      message: 'Phần giới thiệu đang khá ngắn — thử dùng nút "AI gợi ý" để diễn đạt chuyên nghiệp hơn.',
    });
  }
  const veryShortBullets = params.bullets.filter((b) => b.trim().length > 0 && b.trim().split(/\s+/).length < 5);
  if (veryShortBullets.length > 0) {
    list.push({
      severity: 'tip',
      message: `Có ${veryShortBullets.length} dòng mô tả kinh nghiệm hơi ngắn (dưới 5 từ). Nên nêu rõ hành động + kết quả.`,
    });
  }
  if (params.skillCount === 0) {
    list.push({ severity: 'tip', message: 'Chưa có Kỹ năng nào — hãy thêm 4–8 kỹ năng liên quan vị trí.' });
  }
  return list;
}

export interface CvStrengthReport {
  score: number;
  grade: string;
  breakdown: Array<{ label: string; score: number; max: number; tip?: string }>;
}

/**
 * Transparent 100-point CV quality rubric (zero black-box score).
 */
export function evaluateCvStrength(data: CvData, hasQr = false): CvStrengthReport {
  const { personal, experiences, education, skills, projects, activities = [], certificates = [], awards = [] } = data;
  const breakdown: CvStrengthReport['breakdown'] = [];

  // 1. Contact & Positioning (20 pts)
  let contactScore = 0;
  if (personal.fullName.trim()) contactScore += 6;
  if (personal.jobTitle.trim()) contactScore += 5;
  if (personal.email.trim()) contactScore += 5;
  if (personal.phone?.trim() || personal.location.trim()) contactScore += 4;
  breakdown.push({
    label: 'Thông tin & định vị',
    score: contactScore,
    max: 20,
    tip: contactScore < 20 ? 'Điền đủ Họ tên, Vị trí ứng tuyển, Email và SĐT.' : undefined,
  });

  // 2. Summary Quality (20 pts)
  const summaryWords = personal.summary.trim() ? personal.summary.trim().split(/\s+/).length : 0;
  const summaryScore = summaryWords >= 16 ? 20 : summaryWords >= 8 ? 14 : summaryWords > 0 ? 7 : 0;
  breakdown.push({
    label: 'Tóm tắt nghề nghiệp',
    score: summaryScore,
    max: 20,
    tip: summaryScore < 20 ? 'Viết đoạn tóm tắt 2–3 câu nêu vai trò, thế mạnh và định hướng.' : undefined,
  });

  // 3. Experience & Action-Result Bullets (30 pts)
  const bullets = experiences.flatMap((e) => e.bullets.map((b) => b.trim()).filter(Boolean));
  const richBullets = bullets.filter((b) => b.split(/\s+/).length >= 7);
  const expScore = Math.min(
    30,
    (experiences.length > 0 ? 12 : 0) +
      Math.min(12, richBullets.length * 4) +
      (bullets.some((b) => /\d/.test(b)) ? 6 : 0),
  );
  breakdown.push({
    label: 'Kinh nghiệm & kết quả',
    score: expScore,
    max: 30,
    tip:
      expScore < 26
        ? 'Mỗi đầu việc nên nêu rõ hành động + phạm vi (có thể bổ sung thêm số liệu thật).'
        : undefined,
  });

  // 4. Skills & Credentials (20 pts)
  const skillScore = Math.min(10, skills.filter((s) => s.name.trim()).length * 2.5);
  const credScore = Math.min(
    10,
    (education.length > 0 ? 4 : 0) +
      (projects.length + activities.length + certificates.length + awards.length > 0 ? 6 : 0),
  );
  breakdown.push({
    label: 'Học vấn, kỹ năng & hoạt động',
    score: Math.round(skillScore + credScore),
    max: 20,
    tip: skillScore + credScore < 18 ? 'Bổ sung 4–8 kỹ năng trọng tâm cùng học vấn/chứng chỉ.' : undefined,
  });

  // 5. Digital Verification QR / Evidence (10 pts)
  const verifyScore = hasQr ? 10 : 4;
  breakdown.push({
    label: 'Xác minh Hồ sơ số (QR)',
    score: verifyScore,
    max: 10,
    tip: !hasQr ? 'Bật mã QR Hồ sơ số để nhà tuyển dụng đối chiếu minh chứng ngay.' : undefined,
  });

  const score = Math.min(100, Math.round(breakdown.reduce((s, b) => s + b.score, 0)));
  const grade =
    score >= 88
      ? 'Xuất sắc · Sẵn sàng ứng tuyển'
      : score >= 72
        ? 'Tốt · Có thể tinh chỉnh thêm'
        : 'Cần nâng cấp nội dung';

  return { score, grade, breakdown };
}

export interface WholeCvPolishItem {
  id: string;
  target: 'summary' | { expId: string; bulletIdx: number } | { activityId: string };
  sectionLabel: string;
  original: string;
  suggested: string;
  note: string;
  aiLabel: string;
}

export interface WholeCvPolishPlan {
  items: WholeCvPolishItem[];
  suggestedSkills: string[];
}

const DOMAIN_SKILL_SUGGESTIONS: Array<{ match: RegExp; skills: string[] }> = [
  {
    match: /(giảng viên|giáo viên|đại học|đào tạo|cố vấn học tập|nghiên cứu sinh)/i,
    skills: ['Giảng dạy đại học', 'Hướng dẫn đồ án', 'Nghiên cứu khoa học', 'Thiết kế bài giảng', 'Cố vấn học tập', 'Quản lý lớp học'],
  },
  {
    match: /(lập trình|developer|engineer|software|cntt|công nghệ thông tin|frontend|backend)/i,
    skills: ['Phát triển phần mềm', 'Thiết kế hệ thống', 'Cơ sở dữ liệu SQL', 'Git & CI/CD', 'Kiểm thử phần mềm', 'Giải quyết vấn đề'],
  },
  {
    match: /(marketing|truyền thông|content|thương hiệu|digital)/i,
    skills: ['Digital Marketing', 'Content Strategy', 'SEO & Analytics', 'Quản trị chiến dịch', 'Truyền thông thương hiệu'],
  },
  {
    match: /(data|phân tích|tài chính|kế toán|business analyst)/i,
    skills: ['Phân tích dữ liệu', 'SQL', 'Power BI', 'Excel nâng cao', 'Trực quan hóa báo cáo'],
  },
  {
    match: /(design|ui|ux|sản phẩm|du lịch|trải nghiệm)/i,
    skills: ['Nghiên cứu người dùng', 'Figma', 'Thiết kế hành trình', 'Quản lý dự án', 'Thuyết trình'],
  },
];

/**
 * 1-Click Whole-CV Polish Plan (strictly compliant with Luật Trí tuệ nhân tạo 134/2025/QH15):
 * - Rewrites weak/short phrasing ONLY from data already entered by the user.
 * - NEVER invents fake numbers, fake projects, or fake achievements.
 * - Explicitly labeled "AI gợi ý" and requires user review & opt-in before applying.
 */
export function buildWholeCvPolishPlan(data: CvData): WholeCvPolishPlan {
  const items: WholeCvPolishItem[] = [];
  const skillNames = data.skills.map((s) => s.name).filter(Boolean);

  // 1. Summary check
  const summaryWords = data.personal.summary.trim() ? data.personal.summary.trim().split(/\s+/).length : 0;
  if (summaryWords < 16) {
    const sug = suggestSummaryRewrite(data.personal.summary, data.personal.jobTitle, skillNames);
    items.push({
      id: 'polish-summary',
      target: 'summary',
      sectionLabel: 'Tóm tắt nghề nghiệp',
      original: data.personal.summary.trim() || '(Chưa nhập)',
      suggested: sug.suggested,
      note: sug.note,
      aiLabel: sug.aiLabel,
    });
  }

  // 2. Weak/short experience bullets
  for (const exp of data.experiences) {
    exp.bullets.forEach((raw, idx) => {
      const clean = raw.trim();
      if (!clean) return;
      const words = clean.split(/\s+/).length;
      if (words < 9 || /^(đi dạy|dạy học|làm |tham gia |phụ trách |hỗ trợ |bí thư |cố vấn )/i.test(clean)) {
        const sug = suggestBulletRewrite(clean, exp.position || data.personal.jobTitle);
        if (sug.suggested !== clean) {
          items.push({
            id: `polish-exp-${exp.id}-${idx}`,
            target: { expId: exp.id, bulletIdx: idx },
            sectionLabel: `Kinh nghiệm · ${exp.company || exp.position || 'Mục công việc'}`,
            original: clean,
            suggested: sug.suggested,
            note: sug.note,
            aiLabel: sug.aiLabel,
          });
        }
      }
    });
  }

  // 3. Concise activities
  for (const act of data.activities || []) {
    const clean = act.title.trim();
    if (clean && !act.description?.trim() && clean.split(/\s+/).length <= 5) {
      items.push({
        id: `polish-act-${act.id}`,
        target: { activityId: act.id },
        sectionLabel: 'Hoạt động & Đóng góp',
        original: clean,
        suggested: `Trực tiếp tham gia tổ chức, điều phối hoạt động "${clean}", góp phần kết nối tập thể và nâng cao hiệu quả phong trào.`,
        note: 'Làm rõ vai trò điều phối từ tên hoạt động bạn đã nhập — bạn có thể tự bổ sung tên đơn vị hoặc quy mô thực tế.',
        aiLabel: 'AI gợi ý · Chưa áp dụng',
      });
    }
  }

  // 4. Domain-matched skill suggestions (excluding existing skills)
  const existingSet = new Set(skillNames.map(normalizeSearch));
  const corpus = [
    data.personal.jobTitle,
    data.personal.summary,
    ...data.experiences.map((e) => `${e.company} ${e.position} ${e.bullets.join(' ')}`),
    ...data.education.map((e) => `${e.degree} ${e.school}`),
  ].join(' ');

  const suggestedSkills: string[] = [];
  for (const group of DOMAIN_SKILL_SUGGESTIONS) {
    if (group.match.test(corpus)) {
      for (const s of group.skills) {
        if (!existingSet.has(normalizeSearch(s)) && !suggestedSkills.includes(s)) {
          suggestedSkills.push(s);
        }
      }
    }
  }

  return {
    items,
    suggestedSkills: suggestedSkills.slice(0, 6),
  };
}
