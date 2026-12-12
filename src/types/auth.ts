export type UiLanguage = 'vi' | 'en';

export interface User {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  uiLanguage: UiLanguage;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export type PublicUser = Omit<User, 'passwordHash' | 'passwordSalt'>;

export interface AuthSession {
  userId: string;
  token: string;
  expiresAt: string;
}

export interface ResetPasswordToken {
  token: string;
  email: string;
  expiresAt: string;
  used: boolean;
}
