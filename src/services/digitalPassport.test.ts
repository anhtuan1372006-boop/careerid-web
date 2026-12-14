import { describe, expect, it } from 'vitest';
import {
  assignSemester,
  buildDigitalPassport,
  buildSkillIndex,
  parseDigitalPassport,
  PassportPasswordRequiredError,
} from './digitalPassport';
import { createDemoPortfolioEntries, createDemoPortfolioProfile } from './portfolioSeed';
import type { PortfolioEntry } from '@/types/portfolio';

const tinyPng =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

function sampleEntries(): PortfolioEntry[] {
  const entries = createDemoPortfolioEntries().slice(0, 3);
  entries[0] = {
    ...entries[0],
    files: [
      {
        id: 'f1',
        name: 'minh-chung.png',
        type: 'image/png',
        size: 70,
        hash: 'demo',
        data: tinyPng,
        exifStripped: true,
        riskScore: 0,
        riskFlags: [],
        createdAt: new Date().toISOString(),
      },
    ],
  };
  return entries;
}

describe('Tệp Hồ sơ số', () => {
  it('places entries into the right semester', () => {
    const semesters = [
      { index: 1, name: 'HK1', academicYear: '2022-2023', start: '2022-09-01', end: '2023-01-31' },
      { index: 2, name: 'HK2', academicYear: '2022-2023', start: '2023-02-01', end: '2023-06-30' },
    ];
    expect(assignSemester('2022-10-05', semesters)).toBe(1);
    expect(assignSemester('2023-03', semesters)).toBe(2);
    expect(assignSemester('2024-01-01', semesters)).toBeNull();
    expect(assignSemester('', semesters)).toBeNull();
  });

  it('merges skills case-insensitively and sorts by frequency', () => {
    const index = buildSkillIndex([
      { id: 'a', skills: ['SQL', 'Figma'] },
      { id: 'b', skills: ['sql'] },
    ]);
    expect(index[0]).toMatchObject({ name: 'SQL', count: 2, entryIds: ['a', 'b'] });
    expect(index[1].name).toBe('Figma');
  });

  it('round-trips: the file can be re-imported and every evidence hash matches', async () => {
    const built = await buildDigitalPassport({
      profile: createDemoPortfolioProfile(),
      entries: sampleEntries(),
      cvs: [],
      pdfCvIds: [],
      includeEvidence: true,
      includeDrafts: false,
      plan: 'plus',
      accent: 'forest',
      stamp: true,
    });
    expect(built.html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(built.html).toContain('careerid-fingerprint');
    expect(built.fingerprint).toMatch(/^[0-9a-f]{64}$/);

    const parsed = await parseDigitalPassport(built.html);
    expect(parsed.fingerprintOk).toBe(true);
    expect(parsed.filesChecked).toBe(1);
    expect(parsed.filesMismatched).toBe(0);
    expect(parsed.payload.entries.length).toBeGreaterThan(0);

    const tampered = built.html.replace(/"title":"([^"]+)"/, '"title":"$1 (đã sửa)"');
    const parsedTampered = await parseDigitalPassport(tampered);
    expect(parsedTampered.fingerprintOk).toBe(false);
  });

  it('seals the file with a password (AES-GCM) and refuses a wrong one', async () => {
    const built = await buildDigitalPassport({
      profile: createDemoPortfolioProfile(),
      entries: sampleEntries(),
      cvs: [],
      pdfCvIds: [],
      includeEvidence: false,
      includeDrafts: false,
      plan: 'plus',
      accent: 'forest',
      stamp: true,
      password: 'MatKhau#2026',
      passwordHint: 'năm tốt nghiệp',
    });
    expect(built.html).toContain('id="cid-sealed"');
    expect(built.html).not.toContain('"entries"');
    await expect(parseDigitalPassport(built.html)).rejects.toBeInstanceOf(PassportPasswordRequiredError);
    await expect(parseDigitalPassport(built.html, 'sai')).rejects.toThrow(/Mật khẩu/);
    const ok = await parseDigitalPassport(built.html, 'MatKhau#2026');
    expect(ok.fingerprintOk).toBe(true);
  }, 30_000);
});
