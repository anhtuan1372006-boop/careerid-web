import { beforeEach, describe, expect, it } from 'vitest';
import { generateSalt, hashPassword, verifyPassword } from './crypto';
import { authService, DEMO_ACCOUNT } from './auth';

describe('PBKDF2 password hashing & AuthService', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('hashes with salt and verifies correctly without storing plaintext', async () => {
    const salt = generateSalt();
    const hash = await hashPassword('MatKhau@2026', salt);
    expect(hash).not.toContain('MatKhau@2026');
    expect(await verifyPassword('MatKhau@2026', salt, hash)).toBe(true);
    expect(await verifyPassword('SaiMatKhau', salt, hash)).toBe(false);
  });

  it('seeds demo account and logs in successfully', async () => {
    const user = await authService.login(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
    expect(user.email).toBe(DEMO_ACCOUNT.email);
    expect(user.fullName).toBe('Nga Ho');
    const current = await authService.getCurrentUser();
    expect(current?.id).toBe(user.id);
  });

  it('registers, requests reset token, resets password, and logs in with new password', async () => {
    const reg = await authService.register({
      fullName: 'Nguyễn Hoàng Anh',
      email: 'hoanganh@example.com',
      password: 'Password123',
    });
    expect(reg.email).toBe('hoanganh@example.com');
    await authService.logout();

    const { token } = await authService.requestPasswordReset('hoanganh@example.com');
    expect(token.length).toBeGreaterThan(10);

    await authService.resetPassword(token, 'NewPass@999');
    const loggedIn = await authService.login('hoanganh@example.com', 'NewPass@999');
    expect(loggedIn.fullName).toBe('Nguyễn Hoàng Anh');
  });

  it('locks login for 30s after 5 consecutive failed attempts', async () => {
    await authService.ensureSeeded();
    for (let i = 0; i < 5; i++) {
      await expect(authService.login(DEMO_ACCOUNT.email, 'WrongPass')).rejects.toThrow();
    }
    expect(authService.getLockoutRemainingMs()).toBeGreaterThan(0);
    await expect(authService.login(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password)).rejects.toThrow(
      /5 lần/,
    );
  });
});
