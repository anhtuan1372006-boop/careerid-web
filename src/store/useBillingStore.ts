import { create } from 'zustand';
import type { GatedFeature } from '@/config/plans';
import {
  BillingServerUnavailableError,
  createBillingBackend,
  emptyBillingState,
  type BillingBackend,
  type CreateOrderInput,
} from '@/services/billing';
import type { AuthMode } from '@/types/auth';
import type {
  BillingOrder,
  BillingState,
  PaymentSettings,
  ProgramSeat,
  ReviewOrder,
} from '@/types/billing';

interface BillingStoreState {
  ownerId: string | null;
  authMode: AuthMode;
  backend: BillingBackend | null;
  loaded: boolean;
  loading: boolean;
  /** false khi bản trực tuyến chưa chạy tệp supabase/billing.sql */
  serverReady: boolean;
  error: string | null;
  data: BillingState;
  paymentSettings: PaymentSettings | null;
  upgradeFeature: GatedFeature | null;

  loadForUser: (userId: string, authMode: AuthMode) => Promise<void>;
  clear: () => void;
  refresh: () => Promise<void>;
  createOrder: (input: CreateOrderInput) => Promise<{ order: BillingOrder; review?: ReviewOrder }>;
  cancelOrder: (orderId: string) => Promise<void>;
  confirmDemoPayment: (orderId: string) => Promise<void>;
  requestRefund: (orderId: string, reason: string) => Promise<void>;
  consumeJdAnalysis: () => Promise<number>;
  askFollowUp: (reviewId: string, question: string) => Promise<void>;
  rateReview: (reviewId: string, rating: number, comment: string) => Promise<void>;
  simulateReviewProgress: (reviewId: string) => Promise<void>;
  joinProgram: (code: string) => Promise<ProgramSeat>;
  setDemoPlan: (plan: 'basic' | 'plus') => Promise<void>;
  openUpgrade: (feature: GatedFeature) => void;
  closeUpgrade: () => void;
}

function requireBackend(backend: BillingBackend | null): BillingBackend {
  if (!backend) throw new Error('Vui lòng đăng nhập để dùng gói dịch vụ.');
  return backend;
}

export const useBillingStore = create<BillingStoreState>((set, get) => {
  const reload = async () => {
    const backend = get().backend;
    if (!backend) return;
    try {
      const data = await backend.load();
      set({ data, loaded: true, serverReady: true, error: null });
    } catch (err) {
      set({
        data: emptyBillingState(),
        loaded: true,
        serverReady: !(err instanceof BillingServerUnavailableError),
        error: err instanceof Error ? err.message : 'Không tải được gói dịch vụ.',
      });
    }
  };

  const run = async <T>(fn: (backend: BillingBackend) => Promise<T>): Promise<T> => {
    const backend = requireBackend(get().backend);
    try {
      const result = await fn(backend);
      await reload();
      return result;
    } catch (err) {
      if (err instanceof BillingServerUnavailableError) set({ serverReady: false });
      throw err;
    }
  };

  return {
    ownerId: null,
    authMode: 'local',
    backend: null,
    loaded: false,
    loading: false,
    serverReady: true,
    error: null,
    data: emptyBillingState(),
    paymentSettings: null,
    upgradeFeature: null,

    loadForUser: async (userId, authMode) => {
      if (get().ownerId === userId && get().authMode === authMode && get().loaded) return;
      const backend = createBillingBackend(userId, authMode);
      set({ ownerId: userId, authMode, backend, loading: true, loaded: false });
      await reload();
      const paymentSettings = await backend.paymentSettings().catch(() => null);
      set({ paymentSettings, loading: false });
    },

    clear: () =>
      set({
        ownerId: null,
        backend: null,
        loaded: false,
        loading: false,
        serverReady: true,
        error: null,
        data: emptyBillingState(),
        paymentSettings: null,
      }),

    refresh: reload,

    createOrder: (input) => run((b) => b.createOrder(input)),
    cancelOrder: (orderId) => run((b) => b.cancelOrder(orderId)),
    confirmDemoPayment: (orderId) =>
      run(async (b) => {
        if (!b.confirmDemoPayment) throw new Error('Thanh toán mô phỏng chỉ có ở chế độ thử trên thiết bị.');
        await b.confirmDemoPayment(orderId);
      }),
    requestRefund: (orderId, reason) => run((b) => b.requestRefund(orderId, reason)),
    consumeJdAnalysis: () => run((b) => b.consumeJdAnalysis()),
    askFollowUp: (reviewId, question) => run((b) => b.askFollowUp(reviewId, question)),
    rateReview: (reviewId, rating, comment) => run((b) => b.rateReview(reviewId, rating, comment)),
    simulateReviewProgress: (reviewId) =>
      run(async (b) => {
        if (!b.simulateReviewProgress) throw new Error('Chỉ có ở chế độ thử trên thiết bị.');
        await b.simulateReviewProgress(reviewId);
      }),
    joinProgram: (code) => run((b) => b.joinProgram(code)),
    setDemoPlan: (plan) =>
      run(async (b) => {
        if (!b.setDemoPlan) throw new Error('Chỉ có ở chế độ thử trên thiết bị.');
        await b.setDemoPlan(plan);
      }),

    openUpgrade: (feature) => set({ upgradeFeature: feature }),
    closeUpgrade: () => set({ upgradeFeature: null }),
  };
});
