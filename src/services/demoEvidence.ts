import certificateUrl from '@/assets/demo-evidence/giay-chung-nhan-giai-nhat.jpg';
import surveyUrl from '@/assets/demo-evidence/khao-sat-pho-co.jpg';
import mapUrl from '@/assets/demo-evidence/ban-do-city-walk-cho-lon.jpg';
import cholonUrl from '@/assets/demo-evidence/thuc-dia-cho-lon.jpg';
import letterUrl from '@/assets/demo-evidence/xac-nhan-thuc-tap-harbor-atlas.pdf?url';
import { sha256Hex } from '@/services/evidence';
import type { EvidenceFile, PortfolioEntry } from '@/types/portfolio';

/** Minh chứng MẪU MINH HỌA cho hồ sơ demo (đều có dấu "Bản mẫu minh họa", không phải giấy tờ thật). */
const DEMO_FILES: Array<{ entryId: string; id: string; name: string; type: string; url: string; createdAt: string }> = [
  { entryId: 'entry-demo-1', id: 'ev-demo-survey', name: 'anh-khao-sat-pho-co.jpg', type: 'image/jpeg', url: surveyUrl, createdAt: '2022-10-20T09:00:00+07:00' },
  { entryId: 'entry-demo-2', id: 'ev-demo-cert', name: 'giay-chung-nhan-giai-nhat.jpg', type: 'image/jpeg', url: certificateUrl, createdAt: '2023-04-14T10:00:00+07:00' },
  { entryId: 'entry-demo-3', id: 'ev-demo-map', name: 'ban-do-city-walk-cho-lon.jpg', type: 'image/jpeg', url: mapUrl, createdAt: '2023-11-02T15:30:00+07:00' },
  { entryId: 'entry-demo-3', id: 'ev-demo-cholon', name: 'anh-thuc-dia-cho-lon.jpg', type: 'image/jpeg', url: cholonUrl, createdAt: '2023-10-28T08:15:00+07:00' },
  { entryId: 'entry-demo-4', id: 'ev-demo-letter', name: 'xac-nhan-thuc-tap-harbor-atlas.pdf', type: 'application/pdf', url: letterUrl, createdAt: '2025-06-02T11:00:00+07:00' },
];

async function toEvidence(spec: (typeof DEMO_FILES)[number]): Promise<EvidenceFile | null> {
  try {
    const res = await fetch(spec.url);
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();
    const hash = await sha256Hex(buffer);
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(new Blob([buffer], { type: spec.type }));
    });
    return {
      id: spec.id,
      name: spec.name,
      type: spec.type,
      data,
      hash,
      size: buffer.byteLength,
      exifStripped: spec.type.startsWith('image/'),
      riskScore: 0,
      riskFlags: [],
      createdAt: spec.createdAt,
    };
  } catch {
    return null;
  }
}

/** Gắn minh chứng mẫu vào các mục demo còn trống tệp. Trả về null nếu không có gì thay đổi. */
export async function attachDemoEvidence(entries: PortfolioEntry[]): Promise<PortfolioEntry[] | null> {
  const targets = new Set(DEMO_FILES.map((f) => f.entryId));
  const needs = entries.some((e) => targets.has(e.id) && (!e.files || e.files.length === 0));
  if (!needs) return null;
  const built = await Promise.all(DEMO_FILES.map(toEvidence));
  let changed = false;
  const next = entries.map((e) => {
    if (!targets.has(e.id) || (e.files && e.files.length > 0)) return e;
    const files = built.filter((f, i): f is EvidenceFile => Boolean(f) && DEMO_FILES[i].entryId === e.id);
    if (!files.length) return e;
    changed = true;
    return { ...e, files };
  });
  return changed ? next : null;
}
