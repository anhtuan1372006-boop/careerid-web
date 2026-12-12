import { createDemoCvsForUser, getDefaultDataForTemplate } from '@/content/sample-cvs';
import { getTemplateMeta } from '@/cv-templates/themes';
import { generateId } from '@/lib/vietnamese';
import type { ColorTheme, CV, CvData, CvLanguage, DisplayStyle, TemplateId } from '@/types/cv';
import { DEMO_ACCOUNT } from './auth';
import { storageService } from './storage';

const CVS_KEY = 'careerid_cvs_v1';
const CVS_SEEDED_KEY = 'careerid_cvs_seeded_v1';

export interface CreateCvInput {
  ownerId: string | null;
  templateId: TemplateId;
  colorTheme?: ColorTheme;
  displayStyle?: DisplayStyle;
  language?: CvLanguage;
  targetRole?: string;
  title?: string;
  initialData?: CvData;
}

export interface CvService {
  ensureSeeded(): void;
  listAll(): CV[];
  listForOwner(ownerId: string | null): CV[];
  getById(id: string): CV | null;
  create(input: CreateCvInput): CV;
  update(id: string, patch: Partial<Omit<CV, 'id' | 'createdAt'>>): CV | null;
  duplicate(id: string): CV | null;
  remove(id: string): void;
  removeAllForOwner(ownerId: string): void;
  transferGuestCvsToUser(ownerId: string): number;
  mergeCloudCvsForOwner(ownerId: string, cloudCvs: CV[]): void;
}

class LocalCvService implements CvService {
  ensureSeeded(): void {
    if (storageService.getItem<boolean>(CVS_SEEDED_KEY, false)) return;
    const existing = storageService.getItem<CV[]>(CVS_KEY, []);
    const hasDemoCvs = existing.some((c) => c.ownerId === DEMO_ACCOUNT.id);
    if (!hasDemoCvs) {
      const seeded = createDemoCvsForUser(DEMO_ACCOUNT.id);
      storageService.setItem(CVS_KEY, [...seeded, ...existing]);
    }
    storageService.setItem(CVS_SEEDED_KEY, true);
  }

  listAll(): CV[] {
    this.ensureSeeded();
    const list = storageService.getItem<CV[]>(CVS_KEY, []);
    return [...list].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }

  listForOwner(ownerId: string | null): CV[] {
    return this.listAll().filter((c) => c.ownerId === ownerId);
  }

  getById(id: string): CV | null {
    return this.listAll().find((c) => c.id === id) || null;
  }

  create(input: CreateCvInput): CV {
    this.ensureSeeded();
    const meta = getTemplateMeta(input.templateId);
    const data = input.initialData
      ? structuredClone(input.initialData)
      : getDefaultDataForTemplate(input.templateId);

    if (input.targetRole && input.targetRole.trim()) {
      data.personal.jobTitle = input.targetRole.trim();
    }

    const now = new Date().toISOString();
    const cv: CV = {
      id: generateId('cv'),
      ownerId: input.ownerId,
      title: input.title || `CV ${meta.name}`,
      templateId: input.templateId,
      colorTheme: input.colorTheme || meta.defaultTheme,
      displayStyle: input.displayStyle || 'hanh-trinh',
      language: input.language || 'vi',
      status: 'done',
      targetRole: input.targetRole || data.personal.jobTitle,
      createdAt: now,
      updatedAt: now,
      data,
    };

    const all = storageService.getItem<CV[]>(CVS_KEY, []);
    storageService.setItem(CVS_KEY, [cv, ...all]);
    return cv;
  }

  update(id: string, patch: Partial<Omit<CV, 'id' | 'createdAt'>>): CV | null {
    this.ensureSeeded();
    const all = storageService.getItem<CV[]>(CVS_KEY, []);
    const idx = all.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    const updated: CV = {
      ...all[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    all[idx] = updated;
    storageService.setItem(CVS_KEY, all);
    return updated;
  }

  duplicate(id: string): CV | null {
    const source = this.getById(id);
    if (!source) return null;
    const now = new Date().toISOString();
    const copy: CV = {
      ...structuredClone(source),
      id: generateId('cv'),
      title: `${source.title} (Bản sao)`,
      createdAt: now,
      updatedAt: now,
    };
    const all = storageService.getItem<CV[]>(CVS_KEY, []);
    storageService.setItem(CVS_KEY, [copy, ...all]);
    return copy;
  }

  remove(id: string): void {
    const all = storageService.getItem<CV[]>(CVS_KEY, []);
    storageService.setItem(
      CVS_KEY,
      all.filter((c) => c.id !== id),
    );
  }

  removeAllForOwner(ownerId: string): void {
    const all = storageService.getItem<CV[]>(CVS_KEY, []);
    storageService.setItem(
      CVS_KEY,
      all.filter((c) => c.ownerId !== ownerId),
    );
  }

  transferGuestCvsToUser(ownerId: string): number {
    this.ensureSeeded();
    const all = storageService.getItem<CV[]>(CVS_KEY, []);
    let count = 0;
    const next = all.map((cv) => {
      if (cv.ownerId === null) {
        count += 1;
        return { ...cv, ownerId, updatedAt: new Date().toISOString() };
      }
      return cv;
    });
    if (count > 0) {
      storageService.setItem(CVS_KEY, next);
    }
    return count;
  }

  mergeCloudCvsForOwner(ownerId: string, cloudCvs: CV[]): void {
    this.ensureSeeded();
    const all = storageService.getItem<CV[]>(CVS_KEY, []);
    const byId = new Map<string, CV>();
    for (const c of all) byId.set(c.id, c);
    for (const cloudCv of cloudCvs) {
      if (!cloudCv || !cloudCv.id || !cloudCv.data) continue;
      const existing = byId.get(cloudCv.id);
      if (
        !existing ||
        new Date(cloudCv.updatedAt || 0).getTime() >= new Date(existing.updatedAt || 0).getTime()
      ) {
        byId.set(cloudCv.id, { ...cloudCv, ownerId });
      }
    }
    storageService.setItem(CVS_KEY, Array.from(byId.values()));
  }
}

export const cvService: CvService = new LocalCvService();
