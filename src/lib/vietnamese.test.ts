import { describe, expect, it } from 'vitest';
import {
  normalizeSearch,
  removeVietnameseTones,
  safeFilename,
  slugify,
} from './vietnamese';

describe('vietnamese utilities', () => {
  it('removes Vietnamese diacritics including đ and Đ', () => {
    expect(removeVietnameseTones('Hành trình đổi mới Đắk Lắk')).toBe('Hanh trinh doi moi Dak Lak');
    expect(removeVietnameseTones('Tối giản – Đưa dự án vào CV')).toBe('Toi gian – Dua du an vao CV');
  });

  it('normalizes search queries case-insensitively without tones', () => {
    expect(normalizeSearch('  Tối   Giản ')).toBe('toi gian');
    expect(normalizeSearch('Đà Nẵng')).toBe('da nang');
  });

  it('builds URL slugs cleanly', () => {
    expect(slugify('Cách viết phần kinh nghiệm')).toBe('cach-viet-phan-kinh-nghiem');
  });

  it('produces clean PDF export filenames without accents', () => {
    expect(safeFilename('Nga Ho – CV Hành trình')).toBe('Nga-Ho-CV-Hanh-trinh');
    expect(safeFilename('   ')).toBe('CareerID-CV');
  });
});
