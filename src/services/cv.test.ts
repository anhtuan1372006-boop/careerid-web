import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_ACCOUNT } from './auth';
import { cvService } from './cv';

describe('CvService CRUD & guest CV transfer', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('seeds 4 demo CVs for demo account', () => {
    const list = cvService.listForOwner(DEMO_ACCOUNT.id);
    expect(list).toHaveLength(4);
    expect(list.map((c) => c.title)).toContain('Nga Ho – Hành trình');
    expect(list.some((c) => c.status === 'draft')).toBe(true);
  });

  it('supports create, update, duplicate, and delete', () => {
    const created = cvService.create({
      ownerId: 'user_test',
      templateId: 'toi-gian',
      title: 'CV Product Designer',
      targetRole: 'Product Designer',
    });
    expect(created.templateId).toBe('toi-gian');

    const updated = cvService.update(created.id, { title: 'CV Đã Đổi Tên', status: 'draft' });
    expect(updated?.title).toBe('CV Đã Đổi Tên');
    expect(updated?.status).toBe('draft');

    const dup = cvService.duplicate(created.id);
    expect(dup?.title).toContain('(Bản sao)');
    expect(cvService.listForOwner('user_test')).toHaveLength(2);

    cvService.remove(created.id);
    expect(cvService.listForOwner('user_test')).toHaveLength(1);
  });

  it('transfers guest CVs into user account upon login/register', () => {
    const guestCv = cvService.create({
      ownerId: null,
      templateId: 'hanh-trinh',
      title: 'CV Khách tạo',
    });
    expect(cvService.listForOwner(null)).toHaveLength(1);

    const moved = cvService.transferGuestCvsToUser('user_new_123');
    expect(moved).toBe(1);
    expect(cvService.listForOwner(null)).toHaveLength(0);
    expect(cvService.getById(guestCv.id)?.ownerId).toBe('user_new_123');
  });
});
