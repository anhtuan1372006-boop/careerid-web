import { create } from 'zustand';
import { DEMO_ACCOUNT } from '@/services/auth';
import { cvService } from '@/services/cv';
import {
  createDemoPortfolioEntries,
  createDemoPortfolioProfile,
  resolveEntryTrustLevel,
} from '@/services/portfolioSeed';
import { storageService } from '@/services/storage';
import { supabaseService, type CloudPortfolioPayload } from '@/services/supabase';
import type { AuthMode } from '@/types/auth';
import type { CV } from '@/types/cv';
import type { ConsentRecord, PortfolioEntry, PortfolioProfile } from '@/types/portfolio';

const LOCAL_PORTFOLIO_PREFIX = 'careerid_portfolio_v2_';

interface StoredLocalPortfolio {
  profile: PortfolioProfile;
  entries: PortfolioEntry[];
  consents: ConsentRecord;
}

function defaultProfile(name: string, email: string): PortfolioProfile {
  return {
    name,
    email,
    secondaryEmail: '',
    phone: '',
    stage: 'Sinh viên',
    school: '',
    major: '',
    cohort: '',
    start: `${new Date().getFullYear()}-09`,
    years: 4,
    terms: 2,
    extra: 0,
    studentCode: '',
    industry: '',
    role: '',
    skills: '',
    language: 'Tiếng Việt',
    reminders: true,
    onboardingDone: false,
  };
}

function defaultConsents(override?: Partial<ConsentRecord>): ConsentRecord {
  return {
    terms: true,
    privacy: true,
    age16: true,
    news: false,
    aiAssist: false,
    searchIndex: false,
    policyVersion: '2026-12-12',
    grantedAt: Date.now(),
    ...override,
  };
}

/**
 * Ensures every entry stored in Supabase JSONB keeps wire-compatibility with schema.sql:
 * e->>'draft' must be string 'false' or boolean false; clean_item reads id,title,org,role,start,end,work,result,skills,url
 */
function normalizeEntryForWire(e: PortfolioEntry): PortfolioEntry {
  return {
    ...e,
    org: e.org || '',
    place: e.place || '',
    start: e.start || '',
    end: e.ongoing ? '' : e.end || '',
    role: e.role || '',
    skills: e.skills || '',
    work: e.work || '',
    result: e.result || '',
    url: e.url || '',
    files: e.files || [],
    history: e.history || [],
    draft: Boolean(e.draft),
    trustLevel: resolveEntryTrustLevel(e),
  };
}

interface PortfolioStoreState {
  ownerId: string | null;
  authMode: AuthMode;
  profile: PortfolioProfile | null;
  entries: PortfolioEntry[];
  consents: ConsentRecord;
  cloudStamp: string | null;
  syncStatus: 'idle' | 'syncing' | 'saved' | 'error';
  syncError: string | null;

  loadForUser: (params: {
    userId: string;
    name: string;
    email: string;
    authMode: AuthMode;
    initialConsents?: Partial<ConsentRecord>;
  }) => Promise<void>;
  clear: () => void;
  updateProfile: (patch: Partial<PortfolioProfile>) => Promise<void>;
  updateConsents: (patch: Partial<ConsentRecord>) => Promise<void>;
  upsertEntry: (entry: PortfolioEntry) => Promise<void>;
  deleteEntry: (entryId: string) => Promise<void>;
  addExtraSemester: () => Promise<void>;
  syncNow: () => Promise<void>;
}

let cloudSyncTimer: number | null = null;
let cloudSyncChain: Promise<void> = Promise.resolve();

export const usePortfolioStore = create<PortfolioStoreState>((set, get) => {
  const persistState = async (immediate = false): Promise<void> => {
    const state = get();
    if (!state.ownerId || !state.profile) return;

    const normalizedEntries = state.entries.map(normalizeEntryForWire);

    if (state.authMode === 'local') {
      const payload: StoredLocalPortfolio = {
        profile: state.profile,
        entries: normalizedEntries,
        consents: state.consents,
      };
      storageService.setItem(`${LOCAL_PORTFOLIO_PREFIX}${state.ownerId}`, payload);
      set({ syncStatus: 'saved', syncError: null });
      return;
    }

    // Cloud mode -> push to Supabase via save_portfolio RPC
    const runCloudSave = async () => {
      const current = get();
      if (!current.ownerId || !current.profile || current.authMode !== 'cloud') return;
      set({ syncStatus: 'syncing', syncError: null });

      const userCvs = cvService.listForOwner(current.ownerId);
      const payload: CloudPortfolioPayload = {
        profile: current.profile as unknown as Record<string, unknown>,
        consent: current.consents as unknown as Record<string, unknown>,
        entries: current.entries.map(normalizeEntryForWire) as unknown as Record<string, unknown>[],
        docs: [],
        careeridCvs: userCvs,
        version: 2,
      };

      try {
        const nextStamp = await supabaseService.savePortfolio(payload, current.cloudStamp);
        set({ cloudStamp: nextStamp, syncStatus: 'saved', syncError: null });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Chưa đồng bộ được lên máy chủ.';
        set({ syncStatus: 'error', syncError: msg });
        throw err;
      }
    };

    if (immediate) {
      if (cloudSyncTimer) {
        window.clearTimeout(cloudSyncTimer);
        cloudSyncTimer = null;
      }
      cloudSyncChain = cloudSyncChain.catch(() => {}).then(runCloudSave);
      return cloudSyncChain;
    }

    if (cloudSyncTimer) window.clearTimeout(cloudSyncTimer);
    return new Promise((resolve) => {
      cloudSyncTimer = window.setTimeout(() => {
        cloudSyncTimer = null;
        cloudSyncChain = cloudSyncChain
          .catch(() => {})
          .then(runCloudSave)
          .catch(() => {})
          .finally(resolve);
      }, 650);
    });
  };

  const maybeAttachDemoEvidence = async (userId: string) => {
    if (userId !== DEMO_ACCOUNT.id) return;
    try {
      const { attachDemoEvidence } = await import('@/services/demoEvidence');
      const next = await attachDemoEvidence(get().entries);
      if (next && get().ownerId === userId) {
        set({ entries: next.map(normalizeEntryForWire) });
        await persistState(true);
      }
    } catch {
      // Minh chứng mẫu chỉ để minh họa, lỗi tải không ảnh hưởng hồ sơ
    }
  };

  return {
    ownerId: null,
    authMode: 'local',
    profile: null,
    entries: [],
    consents: defaultConsents(),
    cloudStamp: null,
    syncStatus: 'idle',
    syncError: null,

    loadForUser: async ({ userId, name, email, authMode, initialConsents }) => {
      if (authMode === 'cloud') {
        set({ ownerId: userId, authMode: 'cloud', syncStatus: 'syncing', syncError: null });
        try {
          const { portfolio, updatedAt } = await supabaseService.fetchPortfolio(userId);
          if (portfolio) {
            const pRaw = (portfolio.profile || {}) as Partial<PortfolioProfile>;
            const mergedProfile: PortfolioProfile = {
              ...defaultProfile(pRaw.name || name, pRaw.email || email),
              ...pRaw,
              name: pRaw.name || name,
              email: pRaw.email || email,
              onboardingDone: Boolean(pRaw.onboardingDone ?? pRaw.start),
            };
            const loadedEntries = Array.isArray(portfolio.entries)
              ? (portfolio.entries as unknown as PortfolioEntry[]).map(normalizeEntryForWire)
              : [];
            const loadedConsents = defaultConsents(
              (portfolio.consent || initialConsents) as Partial<ConsentRecord>,
            );

            // Hydrate any cloud-stored React CVs into local CV cache for fast rendering
            if (Array.isArray(portfolio.careeridCvs) && portfolio.careeridCvs.length > 0) {
              cvService.mergeCloudCvsForOwner(userId, portfolio.careeridCvs as CV[]);
            }

            // Refresh verified status from Supabase verification_requests
            try {
              const invites = await supabaseService.listVerificationInvites();
              const verifiedMap = new Map<string, string>();
              for (const inv of invites) {
                if (!inv.revoked_at && inv.decision === 'Xác nhận đúng') {
                  const eid = String((inv.item as Record<string, unknown>)?.id || '');
                  if (eid) verifiedMap.set(eid, `${inv.verifier} (${inv.recipient})`);
                }
              }
              for (const entry of loadedEntries) {
                if (verifiedMap.has(entry.id) && !entry.lockedByPartner) {
                  entry.trustLevel = 2;
                  entry.verifierSummary = verifiedMap.get(entry.id);
                }
              }
            } catch {
              // ignore invite lookup error silently
            }

            set({
              ownerId: userId,
              authMode: 'cloud',
              profile: mergedProfile,
              entries: loadedEntries,
              consents: loadedConsents,
              cloudStamp: updatedAt,
              syncStatus: 'saved',
              syncError: null,
            });
            return;
          }

          // Brand-new cloud account -> initialize & persist initial row
          const freshProfile = defaultProfile(name, email);
          const freshConsents = defaultConsents(initialConsents);
          set({
            ownerId: userId,
            authMode: 'cloud',
            profile: freshProfile,
            entries: [],
            consents: freshConsents,
            cloudStamp: null,
            syncStatus: 'idle',
            syncError: null,
          });
          await persistState(true);
          return;
        } catch (err) {
          set({
            ownerId: userId,
            authMode: 'cloud',
            profile: defaultProfile(name, email),
            entries: [],
            consents: defaultConsents(initialConsents),
            cloudStamp: null,
            syncStatus: 'error',
            syncError: err instanceof Error ? err.message : 'Lỗi tải hồ sơ trực tuyến.',
          });
          return;
        }
      }

      // Local mode
      const saved = storageService.getItem<StoredLocalPortfolio | null>(
        `${LOCAL_PORTFOLIO_PREFIX}${userId}`,
        null,
      );
      if (saved) {
        set({
          ownerId: userId,
          authMode: 'local',
          profile: { ...defaultProfile(name, email), ...saved.profile },
          entries: (saved.entries || []).map(normalizeEntryForWire),
          consents: defaultConsents(saved.consents),
          cloudStamp: null,
          syncStatus: 'saved',
          syncError: null,
        });
        void maybeAttachDemoEvidence(userId);
        return;
      }

      const isDemo = userId === DEMO_ACCOUNT.id;
      const initialProfile = isDemo ? createDemoPortfolioProfile() : defaultProfile(name, email);
      const initialEntries = isDemo ? createDemoPortfolioEntries() : [];
      const freshConsents = defaultConsents(initialConsents);
      storageService.setItem<StoredLocalPortfolio>(`${LOCAL_PORTFOLIO_PREFIX}${userId}`, {
        profile: initialProfile,
        entries: initialEntries,
        consents: freshConsents,
      });
      set({
        ownerId: userId,
        authMode: 'local',
        profile: initialProfile,
        entries: initialEntries,
        consents: freshConsents,
        cloudStamp: null,
        syncStatus: 'saved',
        syncError: null,
      });
      void maybeAttachDemoEvidence(userId);
    },

    clear: () => {
      if (cloudSyncTimer) {
        window.clearTimeout(cloudSyncTimer);
        cloudSyncTimer = null;
      }
      set({
        ownerId: null,
        authMode: 'local',
        profile: null,
        entries: [],
        consents: defaultConsents(),
        cloudStamp: null,
        syncStatus: 'idle',
        syncError: null,
      });
    },

    updateProfile: async (patch) => {
      const current = get().profile;
      if (!current) return;
      set({ profile: { ...current, ...patch } });
      await persistState(true);
    },

    updateConsents: async (patch) => {
      const current = get().consents;
      set({ consents: { ...current, ...patch, grantedAt: Date.now() } });
      await persistState(true);
    },

    upsertEntry: async (incoming) => {
      const current = get().entries;
      const normalized = normalizeEntryForWire(incoming);
      const next = [normalized, ...current.filter((e) => e.id !== normalized.id)];
      set({ entries: next });
      await persistState(true);
    },

    deleteEntry: async (entryId) => {
      const next = get().entries.filter((e) => e.id !== entryId);
      set({ entries: next });
      await persistState(true);
    },

    addExtraSemester: async () => {
      const current = get().profile;
      if (!current) return;
      set({ profile: { ...current, extra: (current.extra || 0) + 1 } });
      await persistState(true);
    },

    syncNow: async () => {
      await persistState(false);
    },
  };
});
