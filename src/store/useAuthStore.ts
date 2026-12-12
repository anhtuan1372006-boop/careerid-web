import { create } from 'zustand';
import { setUiLanguage } from '@/i18n';
import { authService } from '@/services/auth';
import { cvService } from '@/services/cv';
import type { PublicUser, UiLanguage } from '@/types/auth';

interface AuthStoreState {
  user: PublicUser | null;
  initialized: boolean;
  loading: boolean;
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<PublicUser>;
  register: (input: { fullName: string; email: string; password: string }) => Promise<PublicUser>;
  logout: () => Promise<void>;
  updateProfile: (patch: {
    fullName?: string;
    email?: string;
    uiLanguage?: UiLanguage;
    avatar?: string;
  }) => Promise<PublicUser>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  user: null,
  initialized: false,
  loading: false,

  init: async () => {
    if (get().initialized) return;
    set({ loading: true });
    try {
      await authService.ensureSeeded();
      cvService.ensureSeeded();
      const user = await authService.getCurrentUser();
      if (user?.uiLanguage) {
        setUiLanguage(user.uiLanguage);
      }
      set({ user, initialized: true, loading: false });
    } catch {
      set({ user: null, initialized: true, loading: false });
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const user = await authService.login(email, password);
      cvService.transferGuestCvsToUser(user.id);
      if (user.uiLanguage) setUiLanguage(user.uiLanguage);
      set({ user, loading: false });
      return user;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  register: async (input) => {
    set({ loading: true });
    try {
      const user = await authService.register(input);
      cvService.transferGuestCvsToUser(user.id);
      set({ user, loading: false });
      return user;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  logout: async () => {
    await authService.logout();
    set({ user: null });
  },

  updateProfile: async (patch) => {
    const current = get().user;
    if (!current) throw new Error('Chưa đăng nhập.');
    const updated = await authService.updateProfile(current.id, patch);
    if (patch.uiLanguage) setUiLanguage(patch.uiLanguage);
    set({ user: updated });
    return updated;
  },

  changePassword: async (currentPassword, newPassword) => {
    const current = get().user;
    if (!current) throw new Error('Chưa đăng nhập.');
    await authService.changePassword(current.id, currentPassword, newPassword);
  },

  deleteAccount: async () => {
    const current = get().user;
    if (!current) return;
    cvService.removeAllForOwner(current.id);
    await authService.deleteAccount(current.id);
    set({ user: null });
  },
}));
