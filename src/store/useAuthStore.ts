import { create } from 'zustand';
import { getAppBaseUrl } from '@/config/env';
import { setUiLanguage } from '@/i18n';
import { authService } from '@/services/auth';
import { cvService } from '@/services/cv';
import { supabaseService, translateSupabaseError } from '@/services/supabase';
import { useCvStore } from '@/store/useCvStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { AuthMode, PublicUser, UiLanguage } from '@/types/auth';
import type { ConsentRecord } from '@/types/portfolio';

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  mode?: AuthMode;
  consents?: Partial<ConsentRecord>;
}

export interface RegisterResult {
  user: PublicUser | null;
  requiresEmailVerification: boolean;
}

interface AuthStoreState {
  user: PublicUser | null;
  authMode: AuthMode;
  initialized: boolean;
  loading: boolean;
  init: () => Promise<void>;
  login: (email: string, password: string, mode?: AuthMode) => Promise<PublicUser>;
  register: (input: RegisterInput) => Promise<RegisterResult>;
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

function toCloudPublicUser(sbUser: {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
}): PublicUser {
  const email = sbUser.email || '';
  const meta = sbUser.user_metadata || {};
  return {
    id: sbUser.id,
    fullName: String(meta.name || meta.fullName || email.split('@')[0] || 'Người dùng CareerID'),
    email,
    uiLanguage: (meta.uiLanguage === 'en' ? 'en' : 'vi') as UiLanguage,
    avatar: typeof meta.avatar === 'string' ? meta.avatar : undefined,
    authMode: 'cloud',
    createdAt: sbUser.created_at || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  user: null,
  authMode: 'local',
  initialized: false,
  loading: false,

  init: async () => {
    if (get().initialized) return;
    set({ loading: true });
    try {
      await authService.ensureSeeded();
      cvService.ensureSeeded();

      // 1. Check active Supabase Cloud session first
      const sb = supabaseService.getClient();
      if (sb) {
        const { data } = await sb.auth.getSession();
        if (data.session?.user) {
          const cloudUser = toCloudPublicUser(data.session.user);
          await usePortfolioStore.getState().loadForUser({
            userId: cloudUser.id,
            name: cloudUser.fullName,
            email: cloudUser.email,
            authMode: 'cloud',
          });
          const loadedProfile = usePortfolioStore.getState().profile;
          if (loadedProfile?.name) cloudUser.fullName = loadedProfile.name;
          if (loadedProfile?.avatar) cloudUser.avatar = loadedProfile.avatar;
          useCvStore.getState().refresh(cloudUser.id);
          set({ user: cloudUser, authMode: 'cloud', initialized: true, loading: false });
          return;
        }
      }

      // 2. Fallback to Local session
      const localUser = await authService.getCurrentUser();
      if (localUser) {
        const enriched: PublicUser = { ...localUser, authMode: 'local' };
        if (enriched.uiLanguage) setUiLanguage(enriched.uiLanguage);
        await usePortfolioStore.getState().loadForUser({
          userId: enriched.id,
          name: enriched.fullName,
          email: enriched.email,
          authMode: 'local',
        });
        useCvStore.getState().refresh(enriched.id);
        set({ user: enriched, authMode: 'local', initialized: true, loading: false });
        return;
      }

      set({ user: null, authMode: 'local', initialized: true, loading: false });
    } catch {
      set({ user: null, authMode: 'local', initialized: true, loading: false });
    }
  },

  login: async (email, password, mode = 'local') => {
    set({ loading: true });
    try {
      if (mode === 'cloud') {
        const sb = supabaseService.getClient();
        if (!sb) throw new Error('Chưa cấu hình kết nối Supabase.');
        const { data, error } = await sb.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });
        if (error) throw new Error(translateSupabaseError(error));
        if (!data.user) throw new Error('Không thể khởi tạo phiên đăng nhập trực tuyến.');

        const cloudUser = toCloudPublicUser(data.user);
        cvService.transferGuestCvsToUser(cloudUser.id);
        await usePortfolioStore.getState().loadForUser({
          userId: cloudUser.id,
          name: cloudUser.fullName,
          email: cloudUser.email,
          authMode: 'cloud',
        });
        const loadedProfile = usePortfolioStore.getState().profile;
        if (loadedProfile?.name) cloudUser.fullName = loadedProfile.name;
        if (loadedProfile?.avatar) cloudUser.avatar = loadedProfile.avatar;
        useCvStore.getState().refresh(cloudUser.id);
        void usePortfolioStore.getState().syncNow();
        set({ user: cloudUser, authMode: 'cloud', loading: false });
        return cloudUser;
      }

      const localUser = await authService.login(email, password);
      const enriched: PublicUser = { ...localUser, authMode: 'local' };
      cvService.transferGuestCvsToUser(enriched.id);
      if (enriched.uiLanguage) setUiLanguage(enriched.uiLanguage);
      await usePortfolioStore.getState().loadForUser({
        userId: enriched.id,
        name: enriched.fullName,
        email: enriched.email,
        authMode: 'local',
      });
      useCvStore.getState().refresh(enriched.id);
      set({ user: enriched, authMode: 'local', loading: false });
      return enriched;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  register: async (input) => {
    set({ loading: true });
    const mode: AuthMode = input.mode || 'local';
    try {
      if (mode === 'cloud') {
        const sb = supabaseService.getClient();
        if (!sb) throw new Error('Chưa cấu hình kết nối Supabase.');
        const { data, error } = await sb.auth.signUp({
          email: input.email.trim().toLowerCase(),
          password: input.password,
          options: {
            emailRedirectTo: getAppBaseUrl(),
            data: {
              name: input.fullName.trim(),
              consent: {
                terms: true,
                privacy: true,
                age16: true,
                news: Boolean(input.consents?.news),
                at: Date.now(),
              },
            },
          },
        });
        if (error) throw new Error(translateSupabaseError(error));

        if (!data.session || !data.user) {
          set({ loading: false });
          return { user: null, requiresEmailVerification: true };
        }

        const cloudUser = toCloudPublicUser(data.user);
        cloudUser.fullName = input.fullName.trim();
        cvService.transferGuestCvsToUser(cloudUser.id);
        await usePortfolioStore.getState().loadForUser({
          userId: cloudUser.id,
          name: cloudUser.fullName,
          email: cloudUser.email,
          authMode: 'cloud',
          initialConsents: input.consents,
        });
        useCvStore.getState().refresh(cloudUser.id);
        set({ user: cloudUser, authMode: 'cloud', loading: false });
        return { user: cloudUser, requiresEmailVerification: false };
      }

      const localUser = await authService.register({
        fullName: input.fullName,
        email: input.email,
        password: input.password,
      });
      const enriched: PublicUser = { ...localUser, authMode: 'local' };
      cvService.transferGuestCvsToUser(enriched.id);
      await usePortfolioStore.getState().loadForUser({
        userId: enriched.id,
        name: enriched.fullName,
        email: enriched.email,
        authMode: 'local',
        initialConsents: input.consents,
      });
      useCvStore.getState().refresh(enriched.id);
      set({ user: enriched, authMode: 'local', loading: false });
      return { user: enriched, requiresEmailVerification: false };
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  logout: async () => {
    const mode = get().authMode;
    if (mode === 'cloud') {
      const sb = supabaseService.getClient();
      if (sb) {
        await sb.auth.signOut({ scope: 'local' });
      }
    } else {
      await authService.logout();
    }
    usePortfolioStore.getState().clear();
    useCvStore.getState().refresh(null);
    set({ user: null, authMode: 'local' });
  },

  updateProfile: async (patch) => {
    const current = get().user;
    if (!current) throw new Error('Chưa đăng nhập.');
    const mode = get().authMode;

    if (mode === 'cloud') {
      const sb = supabaseService.getClient();
      if (sb) {
        await sb.auth.updateUser({
          data: {
            name: patch.fullName ?? current.fullName,
            uiLanguage: patch.uiLanguage ?? current.uiLanguage,
            avatar: patch.avatar ?? current.avatar,
          },
        });
      }
      await usePortfolioStore.getState().updateProfile({
        ...(patch.fullName ? { name: patch.fullName } : {}),
        ...(patch.avatar !== undefined ? { avatar: patch.avatar } : {}),
      });
      const updated: PublicUser = {
        ...current,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      if (patch.uiLanguage) setUiLanguage(patch.uiLanguage);
      set({ user: updated });
      return updated;
    }

    const updated = await authService.updateProfile(current.id, patch);
    const enriched: PublicUser = { ...updated, authMode: 'local' };
    await usePortfolioStore.getState().updateProfile({
      ...(patch.fullName ? { name: patch.fullName } : {}),
      ...(patch.email ? { email: patch.email } : {}),
      ...(patch.avatar !== undefined ? { avatar: patch.avatar } : {}),
    });
    if (patch.uiLanguage) setUiLanguage(patch.uiLanguage);
    set({ user: enriched });
    return enriched;
  },

  changePassword: async (currentPassword, newPassword) => {
    const current = get().user;
    if (!current) throw new Error('Chưa đăng nhập.');
    if (get().authMode === 'cloud') {
      const sb = supabaseService.getClient();
      if (!sb) throw new Error('Chưa cấu hình Supabase.');
      const { error } = await sb.auth.updateUser({ password: newPassword });
      if (error) throw new Error(translateSupabaseError(error));
      return;
    }
    await authService.changePassword(current.id, currentPassword, newPassword);
  },

  deleteAccount: async () => {
    const current = get().user;
    if (!current) return;
    if (get().authMode === 'cloud') {
      await supabaseService.requestAccountDeletion();
      const sb = supabaseService.getClient();
      if (sb) await sb.auth.signOut({ scope: 'local' });
    } else {
      cvService.removeAllForOwner(current.id);
      await authService.deleteAccount(current.id);
    }
    usePortfolioStore.getState().clear();
    useCvStore.getState().refresh(null);
    set({ user: null, authMode: 'local' });
  },
}));
