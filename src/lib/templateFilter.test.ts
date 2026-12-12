import { describe, expect, it } from 'vitest';
import { TEMPLATES_META } from '@/cv-templates/themes';
import { filterTemplates } from './templateFilter';

describe('template library search & filtering', () => {
  it('finds Vietnamese templates when typing without diacritics', () => {
    const res = filterTemplates(TEMPLATES_META, 'toi gian', 'tat-ca');
    expect(res.map((r) => r.id)).toContain('toi-gian');
  });

  it('matches by job role and keywords', () => {
    const res = filterTemplates(TEMPLATES_META, 'power bi', 'tat-ca');
    expect(res.map((r) => r.id)).toEqual(['phan-tich']);
  });

  it('filters correctly by category groups per spec', () => {
    expect(filterTemplates(TEMPLATES_META, '', 'sinh-vien').map((r) => r.id)).toEqual([
      'toi-gian',
      'nghien-cuu',
    ]);
    expect(filterTemplates(TEMPLATES_META, '', 'chuyen-nghiep').map((r) => r.id)).toEqual([
      'toi-gian',
      'phan-tich',
      'ky-thuat',
    ]);
    expect(filterTemplates(TEMPLATES_META, '', 'sang-tao').map((r) => r.id)).toEqual([
      'hanh-trinh',
      'sang-tao',
    ]);
  });

  it('returns empty array when no match found', () => {
    expect(filterTemplates(TEMPLATES_META, 'xyz-khong-ton-tai', 'tat-ca')).toHaveLength(0);
  });
});
