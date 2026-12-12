import { describe, expect, it } from 'vitest';
import {
  analyzeJobDescription,
  buildWholeCvPolishPlan,
  checkCvQuality,
  evaluateCvStrength,
  suggestBulletRewrite,
  suggestSummaryRewrite,
} from './aiAssistant';
import { parseRawCvText } from './cvImport';
import {
  computeSemesters,
  createDemoPortfolioEntries,
  resolveEntryTrustLevel,
  splitNormalizedSkills,
} from './portfolioSeed';
import type { PortfolioEntry } from '@/types/portfolio';

describe('Portfolio semesters, skills, and trust levels (Spec 4 & 6)', () => {
  it('computes dynamic semesters for 4-year, 5-year, 3.5-year, and 3-term programs', () => {
    expect(computeSemesters({ start: '2022-09', years: 4, terms: 2, extra: 0 })).toHaveLength(8);
    expect(computeSemesters({ start: '2022-09', years: 5, terms: 2, extra: 0 })).toHaveLength(10);
    expect(computeSemesters({ start: '2022-09', years: 3.5, terms: 2, extra: 1 })).toHaveLength(8);
    expect(computeSemesters({ start: '2022-09', years: 4, terms: 3, extra: 0 })).toHaveLength(12);
  });

  it('normalizes and deduplicates skill aliases', () => {
    const skills = splitNormalizedSkills('MS Excel, microsoft excel, reactjs, ui/ux, Python; python');
    expect(skills).toEqual(['Excel', 'React', 'UI/UX Design', 'Python']);
  });

  it('enforces 4 trust levels and holds high-risk evidence at level 0', () => {
    const base: PortfolioEntry = {
      id: 'e1',
      title: 'Test',
      type: 'Dự án',
      org: 'Org',
      place: '',
      start: '2025-01-01',
      end: '',
      ongoing: false,
      team: false,
      role: 'Member',
      skills: '',
      work: 'Work',
      result: '',
      url: '',
      files: [],
      history: [],
      at: Date.now(),
      draft: false,
      trustLevel: 0,
    };

    expect(resolveEntryTrustLevel(base)).toBe(0);
    expect(resolveEntryTrustLevel({ ...base, url: 'https://example.com/proof' })).toBe(1);
    expect(
      resolveEntryTrustLevel({
        ...base,
        files: [
          {
            id: 'f1',
            name: 'cert.png',
            type: 'image/png',
            data: 'data:image/png;base64,AA==',
            hash: 'abc',
            size: 1000,
            exifStripped: true,
            riskScore: 75,
            riskFlags: ['Ảnh trùng lặp'],
            createdAt: new Date().toISOString(),
          },
        ],
      }),
    ).toBe(0);
    expect(resolveEntryTrustLevel({ ...base, trustLevel: 2 })).toBe(2);
    expect(resolveEntryTrustLevel({ ...base, lockedByPartner: true })).toBe(3);
  });
});

describe('AI Assistant compliance & JD matching (Spec 4.7 & 7)', () => {
  it('ranks entries against JD and surfaces missing skills', () => {
    const entries = createDemoPortfolioEntries();
    const res = analyzeJobDescription(
      'Travel Experience Designer',
      'Yêu cầu Thiết kế hành trình, Figma, Nghiên cứu người dùng, Power BI, SQL.',
      entries,
      ['Thiết kế hành trình', 'Figma'],
    );
    expect(res.matchedSkills).toContain('Thiết kế hành trình');
    expect(res.matchedSkills).toContain('Figma');
    expect(res.missingSkills).toContain('Power BI');
    expect(res.missingSkills).toContain('SQL');
    expect(res.matchScore).toBeGreaterThan(0);
    expect(res.rankedEntries.length).toBe(entries.length);
  });

  it('rewrites weak bullets without fabricating fake metrics and labels output as AI gợi ý', () => {
    const res = suggestBulletRewrite('Đi dạy', 'Giảng viên');
    expect(res.aiLabel).toContain('AI gợi ý');
    expect(res.suggested).not.toMatch(/\d/);
    expect(res.suggested.length).toBeGreaterThan(15);

    const sum = suggestSummaryRewrite('Tôi là giáo viên', 'Giảng viên CNTT', ['Giảng dạy', 'Cố vấn học tập']);
    expect(sum.aiLabel).toContain('AI gợi ý');
    expect(sum.suggested).toContain('Giảng viên CNTT');
    expect(sum.suggested).not.toMatch(/\d/);
  });

  it('flags missing phone and short bullets in CV quality check', () => {
    const warnings = checkCvQuality({
      fullName: 'Nguyễn Thị Ngọc Ẩn',
      email: 'an@example.com',
      phone: '',
      jobTitle: 'Trưởng ban Đối ngoại',
      summary: 'Tôi là sinh viên',
      experienceCount: 1,
      bullets: ['Đi dạy'],
      skillCount: 0,
    });
    expect(warnings.length).toBeGreaterThanOrEqual(4);
  });
});

describe('CV raw text parser with Vietnamese diacritics', () => {
  it('parses structured Vietnamese CV accurately', () => {
    const raw = `
NGÔ HÀ CHÂU LOAN
Lập trình viên
ngohachauloan@gmail.com · 0946255364
Tôi là giáo viên
KINH NGHIỆM
Đại học Nghệ An · 2012 – Hiện tại
Giảng viên
• Đi dạy
HỌC VẤN
Đại học
Thạc sĩ
HOẠT ĐỘNG
Công tác Đoàn
CHỨNG CHỈ
Giấy khen tỉnh Đoàn
    `;
    const parsed = parseRawCvText(raw);
    expect(parsed.fullName).toBe('NGÔ HÀ CHÂU LOAN');
    expect(parsed.jobTitle).toBe('Lập trình viên');
    expect(parsed.email).toBe('ngohachauloan@gmail.com');
    expect(parsed.phone).toBe('0946255364');
    expect(parsed.experienceText).toContain('Đại học Nghệ An');
    expect(parsed.educationText).toContain('Thạc sĩ');
    expect(parsed.activitiesText).toContain('Công tác Đoàn');
    expect(parsed.certificatesText).toContain('Giấy khen tỉnh Đoàn');
  });

  it('evaluates CV strength and generates compliant 1-click AI polish plan without fabricating numbers', () => {
    const sparseData = {
      personal: {
        fullName: 'NGÔ HÀ CHÂU LOAN',
        jobTitle: 'Giảng viên CNTT · Lập trình viên',
        email: 'ngohachauloan@gmail.com',
        phone: '0946255364',
        website: '',
        location: '',
        summary: 'Tôi là giáo viên',
      },
      experiences: [
        {
          id: 'e1',
          company: 'Đại học Nghệ An',
          position: 'Giảng viên',
          startYear: '2012',
          endYear: null,
          current: true,
          bullets: ['Đi dạy', 'Bí thư Liên chi đoàn', 'Cố vấn học tập'],
        },
      ],
      education: [{ id: 'ed1', degree: 'Thạc sĩ', school: '', startYear: '', endYear: '', bullets: [] }],
      skills: [{ id: 's1', name: 'Giảng dạy' }],
      projects: [],
      activities: [{ id: 'a1', title: 'Công tác Đoàn' }],
      certificates: [{ id: 'c1', name: 'Giấy khen tỉnh Đoàn', issuer: '', year: '' }],
      awards: [],
      hobbies: [],
      gallery: [] as [string?, string?],
    };

    const strength = evaluateCvStrength(sparseData, true);
    expect(strength.score).toBeGreaterThan(30);
    expect(strength.breakdown).toHaveLength(5);

    const plan = buildWholeCvPolishPlan(sparseData);
    expect(plan.items.length).toBeGreaterThanOrEqual(4);
    for (const item of plan.items) {
      expect(item.aiLabel).toContain('AI gợi ý');
      expect(item.suggested).not.toMatch(/\d/);
    }
    expect(plan.suggestedSkills.length).toBeGreaterThan(0);
  });
});
