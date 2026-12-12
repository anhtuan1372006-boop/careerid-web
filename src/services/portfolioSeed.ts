import { normalizeSearch } from '@/lib/vietnamese';
import type { PortfolioEntry, PortfolioProfile, SemesterPeriod } from '@/types/portfolio';
import type { TrustLevel } from '@/types/cv';

/**
 * Generates dynamic semesters from program length (3.5 / 4 / 4.5 / 5 / 6 years)
 * and terms per year (2 or 3), plus extra semesters if added.
 */
export function computeSemesters(profile: Pick<PortfolioProfile, 'start' | 'years' | 'terms' | 'extra'>): SemesterPeriod[] {
  const [rawYear, rawMonth] = (profile.start || `${new Date().getFullYear()}-09`).split('-').map(Number);
  const year = Number.isFinite(rawYear) && rawYear > 1990 ? rawYear : new Date().getFullYear();
  const month = Number.isFinite(rawMonth) && rawMonth >= 1 && rawMonth <= 12 ? rawMonth : 9;
  const perYear = Math.max(2, Math.min(3, Number(profile.terms) || 2));
  const years = Math.max(1, Math.min(10, Number(profile.years) || 4));
  const count = Math.ceil(years * perYear) + Math.max(0, Number(profile.extra) || 0);
  const monthsPerTerm = Math.round(12 / perYear);

  return Array.from({ length: count }, (_, idx) => {
    const startDt = new Date(Date.UTC(year, month - 1 + idx * monthsPerTerm, 1));
    const endDt = new Date(Date.UTC(year, month - 1 + (idx + 1) * monthsPerTerm, 1));
    const acadStart = startDt.getUTCMonth() >= 7 ? startDt.getUTCFullYear() : startDt.getUTCFullYear() - 1;
    const termInYear = (idx % perYear) + 1;
    return {
      index: idx + 1,
      name: `Học kỳ ${idx + 1}`,
      academicYear: `HK${termInYear} · ${acadStart}–${acadStart + 1}`,
      start: startDt.toISOString().slice(0, 10),
      end: endDt.toISOString().slice(0, 10),
    };
  });
}

const SKILL_ALIASES: Record<string, string> = {
  'microsoft excel': 'Excel',
  'ms excel': 'Excel',
  'microsoft word': 'Word',
  'ms powerpoint': 'PowerPoint',
  'power bi': 'Power BI',
  'ui/ux': 'UI/UX Design',
  'ux/ui': 'UI/UX Design',
  'reactjs': 'React',
  'react.js': 'React',
  'nodejs': 'Node.js',
  'typescript': 'TypeScript',
  'javascript': 'JavaScript',
};

export function normalizeSkillName(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const alias = SKILL_ALIASES[trimmed.toLowerCase()];
  return alias || trimmed;
}

export function splitNormalizedSkills(raw?: string): string[] {
  if (!raw) return [];
  const seen = new Map<string, string>();
  for (const token of raw.split(/[,;\n]/)) {
    const clean = normalizeSkillName(token);
    if (!clean) continue;
    const key = normalizeSearch(clean);
    if (!seen.has(key)) seen.set(key, clean);
  }
  return Array.from(seen.values());
}

export function hasEvidence(entry: Pick<PortfolioEntry, 'url' | 'files'>): boolean {
  return Boolean((entry.url && /^https:\/\//i.test(entry.url.trim())) || (entry.files && entry.files.length > 0));
}

export function resolveEntryTrustLevel(entry: PortfolioEntry): TrustLevel {
  if (entry.lockedByPartner || entry.trustLevel === 3) return 3;
  if (entry.trustLevel === 2) return 2;
  if (hasEvidence(entry)) {
    const maxRisk = (entry.files || []).reduce((m, f) => Math.max(m, f.riskScore || 0), 0);
    if (maxRisk >= 70) return 0; // High risk stays "Tự khai" pending review (Section 6.3)
    return 1;
  }
  return 0;
}

export function createDemoPortfolioProfile(): PortfolioProfile {
  return {
    name: 'Nga Ho',
    email: 'nga.ho@example.com',
    secondaryEmail: 'ngaho.personal@gmail.com',
    phone: '0908 123 456',
    stage: 'Sinh viên',
    school: 'Đại học Khoa học Xã hội và Nhân văn',
    major: 'Quản trị Du lịch và Lữ hành',
    cohort: 'K2022',
    start: '2022-09',
    years: 4,
    terms: 2,
    extra: 0,
    studentCode: '2256140089',
    industry: 'Du lịch & Trải nghiệm đô thị',
    role: 'Travel Experience Designer',
    skills: 'Thiết kế hành trình, Nghiên cứu người dùng, Quản lý dự án, Viết nội dung, Figma, Tiếng Anh',
    language: 'Tiếng Việt',
    reminders: true,
    onboardingDone: true,
  };
}

export function createDemoPortfolioEntries(): PortfolioEntry[] {
  const now = Date.now();
  return [
    {
      id: 'entry-demo-1',
      title: 'Khảo sát thực địa tuyến đi bộ Phố Cổ',
      type: 'CLB – Đoàn – Hội',
      org: 'CLB Du lịch Trẻ USSH',
      place: 'TP. Hồ Chí Minh',
      start: '2022-10-15',
      end: '2023-01-10',
      ongoing: false,
      team: true,
      role: 'Thành viên Ban Nội dung',
      skills: 'Phỏng vấn, Nghiên cứu trải nghiệm, Viết nội dung',
      work: 'Trực tiếp phỏng vấn 15 chủ quán lâu đời tại Quận 5 và biên tập bộ câu chuyện di sản cho bản đồ sinh viên.',
      result: 'Hoàn thành bộ tư liệu 12 điểm dừng chân, thu hút 180 lượt sinh viên tham gia buổi đi bộ trải nghiệm.',
      url: 'https://careerid.vn/demo/khao-sat-pho-co',
      files: [],
      history: [],
      at: now - 1000 * 60 * 60 * 24 * 60,
      draft: false,
      trustLevel: 1,
      source: 'self',
    },
    {
      id: 'entry-demo-2',
      title: 'Giải Nhất Cuộc thi Ý tưởng Du lịch Bền vững',
      type: 'Cuộc thi',
      org: 'Khoa Du lịch · ĐH KHXH&NV',
      place: 'TP. Hồ Chí Minh',
      start: '2023-04-12',
      end: '2023-05-28',
      ongoing: false,
      team: true,
      role: 'Trưởng nhóm thiết kế lộ trình',
      skills: 'Thiết kế hành trình, Thuyết trình, Quản lý dự án',
      work: 'Xây dựng khung trải nghiệm không rác thải nhựa, lập bảng dự toán và trình bày trước hội đồng doanh nghiệp.',
      result: 'Đạt Giải Nhất trên 42 đội thi toàn trường và nhận học bổng doanh nghiệp trị giá 10 triệu đồng.',
      url: 'https://careerid.vn/demo/giai-nhat-du-lich',
      files: [],
      history: [],
      at: now - 1000 * 60 * 60 * 24 * 45,
      draft: false,
      trustLevel: 3,
      lockedByPartner: true,
      verifierSummary: 'Khoa Du lịch · ĐH KHXH&NV (Đối tác xác minh)',
      source: 'partner',
    },
    {
      id: 'entry-demo-3',
      title: 'Thiết kế bản đồ gấp City Walk Chợ Lớn',
      type: 'Dự án',
      org: 'Dự án cộng đồng Sài Gòn Bước Chân',
      place: 'TP. Hồ Chí Minh',
      start: '2023-10-05',
      end: '2024-02-20',
      ongoing: false,
      team: true,
      role: 'Thiết kế trải nghiệm & biên tập',
      skills: 'Thiết kế hành trình, Figma, Nghiên cứu người dùng, Giao tiếp đối tác',
      work: 'Thiết kế 9 tuyến đi bộ tự túc, thử nghiệm thực địa 4 đợt cùng nhóm sinh viên và điều chỉnh thời lượng trạm dừng.',
      result: 'In 500 bản đồ gấp phát tại 6 không gian văn hóa, điểm hài lòng trung bình đạt 4,8/5 từ 120 phản hồi.',
      url: 'https://careerid.vn/demo/city-walk-cho-lon',
      files: [],
      history: [],
      at: now - 1000 * 60 * 60 * 24 * 30,
      draft: false,
      trustLevel: 2,
      verifierSummary: 'Trần Minh Quân · Điều phối viên Dự án (minhquan@harboratlas.vn)',
      source: 'self',
    },
    {
      id: 'entry-demo-4',
      title: 'Thực tập Thiết kế Trải nghiệm Du lịch',
      type: 'Thực tập',
      org: 'Harbor Atlas',
      place: 'TP. Hồ Chí Minh',
      start: '2024-09-02',
      end: '2025-05-30',
      ongoing: false,
      team: true,
      role: 'Travel Experience Designer Intern',
      skills: 'Thiết kế hành trình, Quản lý dự án, Giao tiếp đối tác, Tiếng Anh',
      work: 'Phối hợp cùng 14 đối tác địa phương phát triển 9 tuyến tham quan tự túc, chuẩn hóa tài liệu hướng dẫn song ngữ Việt – Anh.',
      result: 'Tăng tỷ lệ hoàn tất lộ trình thêm 28% và nâng đánh giá trung bình của du khách quốc tế từ 4,4 lên 4,9 sao.',
      url: 'https://careerid.vn/demo/harbor-atlas-intern',
      files: [],
      history: [],
      at: now - 1000 * 60 * 60 * 24 * 12,
      draft: false,
      trustLevel: 2,
      verifierSummary: 'Lê Hoàng Nam · Quản lý Sản phẩm Harbor Atlas (nam.le@harboratlas.vn)',
      source: 'self',
    },
    {
      id: 'entry-demo-5',
      title: 'Chứng chỉ Thiết kế Trải nghiệm Du lịch (Coursera)',
      type: 'Chứng chỉ',
      org: 'Coursera · University of Queensland',
      place: 'Trực tuyến',
      start: '2025-03-10',
      end: '2025-04-22',
      ongoing: false,
      team: false,
      role: 'Học viên',
      skills: 'Nghiên cứu trải nghiệm, Tiếng Anh',
      work: 'Hoàn thành 5 học phần về nghiên cứu hành trình khách du lịch và đo lường trải nghiệm điểm đến.',
      result: 'Đạt điểm tổng kết 96/100 với bài dự án đánh giá tuyến du lịch sông Sài Gòn.',
      url: 'https://coursera.org/verify/demo-careerid',
      files: [],
      history: [],
      at: now - 1000 * 60 * 60 * 24 * 5,
      draft: false,
      trustLevel: 1,
      source: 'self',
    },
    {
      id: 'entry-demo-6',
      title: 'Đồ án tốt nghiệp: Tuyến tham quan văn hóa nội đô',
      type: 'Học tập',
      org: 'Đại học Khoa học Xã hội và Nhân văn',
      place: 'TP. Hồ Chí Minh',
      start: '2026-01-15',
      end: '2026-05-20',
      ongoing: true,
      team: false,
      role: 'Sinh viên thực hiện',
      skills: 'Nghiên cứu người dùng, Thiết kế hành trình, Phân tích dữ liệu',
      work: 'Thu thập dữ liệu khảo sát 240 du khách tự túc và xây dựng mô hình bản đồ số hóa gắn mã QR tại 10 di tích.',
      result: 'Đang hoàn thiện bản bảo vệ hội đồng; đã có nguyên mẫu thử nghiệm thực tế.',
      url: '',
      files: [],
      history: [],
      at: now - 1000 * 60 * 60 * 24 * 2,
      draft: false,
      trustLevel: 0,
      source: 'self',
    },
  ];
}
