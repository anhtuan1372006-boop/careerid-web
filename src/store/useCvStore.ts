import { create } from 'zustand';
import { cvService, type CreateCvInput } from '@/services/cv';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { CV } from '@/types/cv';

function triggerCloudSyncIfApplicable() {
  const portfolioState = usePortfolioStore.getState();
  if (portfolioState.authMode === 'cloud' && portfolioState.ownerId) {
    void portfolioState.syncNow();
  }
}

interface CvStoreState {
  cvs: CV[];
  refresh: (ownerId: string | null) => void;
  getCv: (id: string) => CV | null;
  createCv: (input: CreateCvInput) => CV;
  updateCv: (id: string, patch: Partial<Omit<CV, 'id' | 'createdAt'>>) => CV | null;
  duplicateCv: (id: string, ownerId: string | null) => CV | null;
  deleteCv: (id: string, ownerId: string | null) => void;
}

export const useCvStore = create<CvStoreState>((set) => ({
  cvs: [],

  refresh: (ownerId) => {
    const list = cvService.listForOwner(ownerId);
    set({ cvs: list });
  },

  getCv: (id) => cvService.getById(id),

  createCv: (input) => {
    const created = cvService.create(input);
    const list = cvService.listForOwner(input.ownerId);
    set({ cvs: list });
    triggerCloudSyncIfApplicable();
    return created;
  },

  updateCv: (id, patch) => {
    const updated = cvService.update(id, patch);
    if (updated) {
      set((state) => ({
        cvs: state.cvs.some((c) => c.id === id)
          ? state.cvs
              .map((c) => (c.id === id ? updated : c))
              .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
          : state.cvs,
      }));
      triggerCloudSyncIfApplicable();
    }
    return updated;
  },

  duplicateCv: (id, ownerId) => {
    const copy = cvService.duplicate(id);
    if (copy) {
      set({ cvs: cvService.listForOwner(ownerId) });
      triggerCloudSyncIfApplicable();
    }
    return copy;
  },

  deleteCv: (id, ownerId) => {
    cvService.remove(id);
    set({ cvs: cvService.listForOwner(ownerId) });
    triggerCloudSyncIfApplicable();
  },
}));
