import { ASSETS } from '@/assets';
import { generateId } from '@/lib/vietnamese';
import type { AuthSession, PublicUser, ResetPasswordToken, UiLanguage, User } from '@/types/auth';
import { generateRandomToken, generateSalt, hashPassword, verifyPassword } from './crypto';
import { storageService } from './storage';

const USERS_KEY = 'careerid_users_v1';
const SESSION_KEY = 'careerid_session_v1';
const RESET_TOKENS_KEY = 'careerid_reset_tokens_v1';
const LOCKOUT_KEY = 'careerid_login_lockout_v1';
const SEEDED_KEY = 'careerid_auth_seeded_v1';

export const DEMO_ACCOUNT = {
  id: 'user_demo_ngaho',
  fullName: 'Nga Ho',
  email: 'nga.ho@example.com',
  password: 'Demo@123',
};

interface LockoutState {
  failedAttempts: number;
  lockedUntil: number | null;
}

export interface AuthService {
  ensureSeeded(): Promise<void>;
  getCurrentUser(): Promise<PublicUser | null>;
  login(email: string, password: string): Promise<PublicUser>;
  register(input: { fullName: string; email: string; password: string }): Promise<PublicUser>;
  logout(): Promise<void>;
  requestPasswordReset(email: string): Promise<{ token: string; expiresAt: string; email: string }>;
  resetPassword(token: string, newPassword: string): Promise<void>;
  updateProfile(
    userId: string,
    patch: { fullName?: string; email?: string; uiLanguage?: UiLanguage; avatar?: string },
  ): Promise<PublicUser>;
  changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void>;
  deleteAccount(userId: string): Promise<void>;
  getLockoutRemainingMs(): number;
}

function toPublicUser(user: User): PublicUser {
  const { passwordHash: _ph, passwordSalt: _ps, ...pub } = user;
  void _ph;
  void _ps;
  return pub;
}

class LocalAuthService implements AuthService {
  private seedingPromise: Promise<void> | null = null;

  async ensureSeeded(): Promise<void> {
    const existingUsers = storageService.getItem<User[]>(USERS_KEY, []);
    if (
      storageService.getItem<boolean>(SEEDED_KEY, false) &&
      existingUsers.some((u) => u.email.toLowerCase() === DEMO_ACCOUNT.email.toLowerCase())
    ) {
      return;
    }
    if (this.seedingPromise) return this.seedingPromise;
    this.seedingPromise = (async () => {
      try {
        const users = storageService.getItem<User[]>(USERS_KEY, []);
        const hasDemo = users.some(
          (u) => u.email.toLowerCase() === DEMO_ACCOUNT.email.toLowerCase(),
        );
        if (!hasDemo) {
          const salt = generateSalt();
          const passwordHash = await hashPassword(DEMO_ACCOUNT.password, salt);
          const now = new Date().toISOString();
          users.push({
            id: DEMO_ACCOUNT.id,
            fullName: DEMO_ACCOUNT.fullName,
            email: DEMO_ACCOUNT.email,
            passwordHash,
            passwordSalt: salt,
            uiLanguage: 'vi',
            avatar: ASSETS.ngaHoAvatar,
            createdAt: now,
            updatedAt: now,
          });
          storageService.setItem(USERS_KEY, users);
        }
        storageService.setItem(SEEDED_KEY, true);
      } finally {
        this.seedingPromise = null;
      }
    })();
    return this.seedingPromise;
  }

  getLockoutRemainingMs(): number {
    const state = storageService.getItem<LockoutState>(LOCKOUT_KEY, {
      failedAttempts: 0,
      lockedUntil: null,
    });
    if (!state.lockedUntil) return 0;
    const rem = state.lockedUntil - Date.now();
    if (rem <= 0) {
      storageService.setItem<LockoutState>(LOCKOUT_KEY, {
        failedAttempts: 0,
        lockedUntil: null,
      });
      return 0;
    }
    return rem;
  }

  private recordFailedAttempt(): number {
    const state = storageService.getItem<LockoutState>(LOCKOUT_KEY, {
      failedAttempts: 0,
      lockedUntil: null,
    });
    const nextAttempts = state.failedAttempts + 1;
    if (nextAttempts >= 5) {
      const lockedUntil = Date.now() + 30_000;
      storageService.setItem<LockoutState>(LOCKOUT_KEY, {
        failedAttempts: 0,
        lockedUntil,
      });
      return 30_000;
    }
    storageService.setItem<LockoutState>(LOCKOUT_KEY, {
      failedAttempts: nextAttempts,
      lockedUntil: null,
    });
    return 0;
  }

  private clearFailedAttempts(): void {
    storageService.setItem<LockoutState>(LOCKOUT_KEY, {
      failedAttempts: 0,
      lockedUntil: null,
    });
  }

  private createSession(userId: string): AuthSession {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const session: AuthSession = {
      userId,
      token: generateRandomToken(24),
      expiresAt,
    };
    storageService.setItem(SESSION_KEY, session);
    return session;
  }

  async getCurrentUser(): Promise<PublicUser | null> {
    await this.ensureSeeded();
    const session = storageService.getItem<AuthSession | null>(SESSION_KEY, null);
    if (!session) return null;
    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      storageService.removeItem(SESSION_KEY);
      return null;
    }
    const users = storageService.getItem<User[]>(USERS_KEY, []);
    const found = users.find((u) => u.id === session.userId);
    return found ? toPublicUser(found) : null;
  }

  async login(email: string, password: string): Promise<PublicUser> {
    await this.ensureSeeded();
    const remaining = this.getLockoutRemainingMs();
    if (remaining > 0) {
      const sec = Math.ceil(remaining / 1000);
      throw new Error(`Bạn đã nhập sai quá 5 lần. Vui lòng thử lại sau ${sec} giây.`);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const users = storageService.getItem<User[]>(USERS_KEY, []);
    const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!user) {
      const lockMs = this.recordFailedAttempt();
      if (lockMs > 0) {
        throw new Error('Bạn đã nhập sai quá 5 lần. Tài khoản tạm khóa trong 30 giây.');
      }
      throw new Error('Email hoặc mật khẩu không chính xác.');
    }

    const valid = await verifyPassword(password, user.passwordSalt, user.passwordHash);
    if (!valid) {
      const lockMs = this.recordFailedAttempt();
      if (lockMs > 0) {
        throw new Error('Bạn đã nhập sai quá 5 lần. Tài khoản tạm khóa trong 30 giây.');
      }
      throw new Error('Email hoặc mật khẩu không chính xác.');
    }

    this.clearFailedAttempts();
    this.createSession(user.id);
    return toPublicUser(user);
  }

  async register(input: {
    fullName: string;
    email: string;
    password: string;
  }): Promise<PublicUser> {
    await this.ensureSeeded();
    const normalizedEmail = input.email.trim().toLowerCase();
    const users = storageService.getItem<User[]>(USERS_KEY, []);
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('Email này đã được đăng ký. Vui lòng đăng nhập hoặc dùng email khác.');
    }
    if (input.password.length < 8) {
      throw new Error('Mật khẩu phải có ít nhất 8 ký tự.');
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(input.password, salt);
    const now = new Date().toISOString();
    const newUser: User = {
      id: generateId('user'),
      fullName: input.fullName.trim(),
      email: normalizedEmail,
      passwordHash,
      passwordSalt: salt,
      uiLanguage: 'vi',
      createdAt: now,
      updatedAt: now,
    };

    users.push(newUser);
    storageService.setItem(USERS_KEY, users);
    this.createSession(newUser.id);
    return toPublicUser(newUser);
  }

  async logout(): Promise<void> {
    storageService.removeItem(SESSION_KEY);
  }

  async requestPasswordReset(
    email: string,
  ): Promise<{ token: string; expiresAt: string; email: string }> {
    await this.ensureSeeded();
    const normalizedEmail = email.trim().toLowerCase();
    const users = storageService.getItem<User[]>(USERS_KEY, []);
    const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user) {
      throw new Error('Không tìm thấy tài khoản với email này.');
    }

    const token = generateRandomToken(16);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    const tokens = storageService.getItem<ResetPasswordToken[]>(RESET_TOKENS_KEY, []);
    tokens.push({ token, email: normalizedEmail, expiresAt, used: false });
    storageService.setItem(RESET_TOKENS_KEY, tokens);
    return { token, expiresAt, email: normalizedEmail };
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await this.ensureSeeded();
    if (newPassword.length < 8) {
      throw new Error('Mật khẩu mới phải có ít nhất 8 ký tự.');
    }
    const tokens = storageService.getItem<ResetPasswordToken[]>(RESET_TOKENS_KEY, []);
    const record = tokens.find((t) => t.token === token);
    if (!record || record.used) {
      throw new Error('Liên kết đặt lại mật khẩu không hợp lệ hoặc đã được sử dụng.');
    }
    if (new Date(record.expiresAt).getTime() <= Date.now()) {
      throw new Error('Liên kết đặt lại mật khẩu đã hết hạn (30 phút).');
    }

    const users = storageService.getItem<User[]>(USERS_KEY, []);
    const userIdx = users.findIndex((u) => u.email.toLowerCase() === record.email.toLowerCase());
    if (userIdx === -1) {
      throw new Error('Tài khoản không còn tồn tại.');
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(newPassword, salt);
    users[userIdx] = {
      ...users[userIdx],
      passwordSalt: salt,
      passwordHash,
      updatedAt: new Date().toISOString(),
    };
    storageService.setItem(USERS_KEY, users);

    record.used = true;
    storageService.setItem(RESET_TOKENS_KEY, tokens);
  }

  async updateProfile(
    userId: string,
    patch: { fullName?: string; email?: string; uiLanguage?: UiLanguage; avatar?: string },
  ): Promise<PublicUser> {
    await this.ensureSeeded();
    const users = storageService.getItem<User[]>(USERS_KEY, []);
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('Không tìm thấy tài khoản.');

    if (patch.email) {
      const normalized = patch.email.trim().toLowerCase();
      const conflict = users.some(
        (u) => u.id !== userId && u.email.toLowerCase() === normalized,
      );
      if (conflict) {
        throw new Error('Email này đã được sử dụng bởi tài khoản khác.');
      }
      patch.email = normalized;
    }

    const updated: User = {
      ...users[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    users[idx] = updated;
    storageService.setItem(USERS_KEY, users);
    return toPublicUser(updated);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    await this.ensureSeeded();
    if (newPassword.length < 8) {
      throw new Error('Mật khẩu mới phải có ít nhất 8 ký tự.');
    }
    const users = storageService.getItem<User[]>(USERS_KEY, []);
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('Không tìm thấy tài khoản.');

    const ok = await verifyPassword(
      currentPassword,
      users[idx].passwordSalt,
      users[idx].passwordHash,
    );
    if (!ok) {
      throw new Error('Mật khẩu hiện tại không chính xác.');
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(newPassword, salt);
    users[idx] = {
      ...users[idx],
      passwordSalt: salt,
      passwordHash,
      updatedAt: new Date().toISOString(),
    };
    storageService.setItem(USERS_KEY, users);
  }

  async deleteAccount(userId: string): Promise<void> {
    const users = storageService.getItem<User[]>(USERS_KEY, []);
    storageService.setItem(
      USERS_KEY,
      users.filter((u) => u.id !== userId),
    );
    storageService.removeItem(SESSION_KEY);
  }
}

export const authService: AuthService = new LocalAuthService();
