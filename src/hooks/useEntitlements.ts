import { useCallback, useMemo } from 'react';
import { PLAN_LIMITS, isPlusTemplate, type GatedFeature, type PlanLimits } from '@/config/plans';
import { isSubscriptionActive } from '@/services/billing';
import { useAuthStore } from '@/store/useAuthStore';
import { useBillingStore } from '@/store/useBillingStore';
import { useCvStore } from '@/store/useCvStore';
import { usePortfolioStore } from '@/store/usePortfolioStore';
import type { PlanCode } from '@/types/billing';
import type { TemplateId } from '@/types/cv';
import type { PortfolioEntry } from '@/types/portfolio';

export function evidenceBytes(entries: PortfolioEntry[]): number {
  return entries.reduce(
    (sum, e) => sum + (e.files || []).reduce((s, f) => s + (Number(f.size) || 0), 0),
    0,
  );
}

export interface Entitlements {
  /** false với khách chưa đăng nhập (đang dùng thử bản nháp, chưa áp hạn mức) */
  enforced: boolean;
  plan: PlanCode;
  isPlus: boolean;
  limits: PlanLimits;
  cvCount: number;
  storageUsedBytes: number;
  storageLimitBytes: number;
  jdUsedThisMonth: number;
  jdRemaining: number;
  canCreateCv: boolean;
  canUseTemplate: (id: TemplateId) => boolean;
  canUseEnglish: boolean;
  canExportDocx: boolean;
  canSeeViewStats: boolean;
  canSealPassport: boolean;
  canThemePassport: boolean;
  canPolishWholeCv: boolean;
  canAddEvidence: (bytes: number) => boolean;
  canCreateShareLink: (activeLinks: number) => boolean;
  /** Mở hộp thoại nâng cấp, trả về false để dừng thao tác */
  requirePlus: (feature: GatedFeature) => false;
}

export function useEntitlements(): Entitlements {
  const user = useAuthStore((s) => s.user);
  const subscription = useBillingStore((s) => s.data.subscription);
  const usage = useBillingStore((s) => s.data.usage);
  const openUpgrade = useBillingStore((s) => s.openUpgrade);
  const cvs = useCvStore((s) => s.cvs);
  const entries = usePortfolioStore((s) => s.entries);

  const enforced = Boolean(user);
  const isPlus = !enforced || isSubscriptionActive(subscription);
  const plan: PlanCode = enforced && !isPlus ? 'basic' : 'plus';
  const limits = PLAN_LIMITS[plan];
  const ownCvCount = user ? cvs.filter((c) => c.ownerId === user.id).length : cvs.length;
  const storageUsedBytes = useMemo(() => evidenceBytes(entries), [entries]);
  const storageLimitBytes = limits.storageMb * 1024 * 1024;
  const jdUsed = usage?.jdAnalyses || 0;

  const requirePlus = useCallback(
    (feature: GatedFeature): false => {
      openUpgrade(feature);
      return false;
    },
    [openUpgrade],
  );

  return {
    enforced,
    plan,
    isPlus,
    limits,
    cvCount: ownCvCount,
    storageUsedBytes,
    storageLimitBytes,
    jdUsedThisMonth: jdUsed,
    jdRemaining: Math.max(0, limits.jdAnalysesPerMonth - jdUsed),
    canCreateCv: isPlus || ownCvCount < limits.cvVersions,
    canUseTemplate: (id) => isPlus || !isPlusTemplate(id),
    canUseEnglish: limits.englishCv,
    canExportDocx: limits.docxExport,
    canSeeViewStats: limits.viewStats,
    canSealPassport: limits.passportSeal,
    canThemePassport: limits.passportThemes,
    canPolishWholeCv: limits.aiPolishFull,
    canAddEvidence: (bytes) => storageUsedBytes + bytes <= storageLimitBytes,
    canCreateShareLink: (activeLinks) => isPlus || activeLinks < limits.shareLinks,
    requirePlus,
  };
}
