import { normalizeSearch } from '@/lib/vietnamese';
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
  [/^(đi\s+dạy|dạy\s+học)\b/i, 'Trực tiếp giảng dạy và hướng dẫn sinh viên'],
  [/^(làm|tham\s+gia|phụ\s+trách|hỗ\s+trợ)\s+/i, 'Trực tiếp triển khai và điều phối '],
  [/^(viết|soạn)\s+/i, 'Xây dựng và biên tập '],
  [/^(giúp|hỗ\s+trợ\s+nhóm)\s+/i, 'Phối hợp triển khai '],
  [/^(biết|sử\s+dụng)\s+/i, 'Ứng dụng thành thạo '],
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
