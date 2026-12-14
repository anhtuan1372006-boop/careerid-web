import QRCode from 'qrcode';
import viewerCss from '@/passport/viewer.css?raw';
import viewerJs from '@/passport/viewer.js?raw';
import { getTemplateMeta } from '@/cv-templates/themes';
import { safeFilename } from '@/lib/vietnamese';
import { sha256Hex } from '@/services/evidence';
import {
  computeSemesters,
  resolveEntryTrustLevel,
  splitNormalizedSkills,
} from '@/services/portfolioSeed';
import { renderVectorCvPdfBlob } from '@/services/vectorPdf';
import type { CV, CvData } from '@/types/cv';
import type { PortfolioEntry, PortfolioProfile, SemesterPeriod } from '@/types/portfolio';

export const PASSPORT_FORMAT = 'careerid-passport';
export const PASSPORT_VERSION = 1;
export type PassportAccent = 'forest' | 'ocean' | 'plum' | 'terracotta';

export interface PassportFile {
  id: string;
  name: string;
  type: string;
  size: number;
  hash: string;
  sha256: string;
  exifStripped: boolean;
  riskScore: number;
  createdAt: string;
  data: string;
}

export interface PassportEntry
  extends Omit<PortfolioEntry, 'files' | 'skills' | 'history'> {
  skills: string[];
  semester: number | null;
  revisions: number;
  files: PassportFile[];
}

export interface PassportCv {
  id: string;
  title: string;
  targetRole: string;
  targetCompany?: string;
  templateId: CV['templateId'];
  templateName: string;
  colorTheme: CV['colorTheme'];
  displayStyle: CV['displayStyle'];
  language: CV['language'];
  applicationStatus?: CV['applicationStatus'];
  matchScore?: number | null;
  updatedAt: string;
  createdAt: string;
  data: CvData;
  pdf: { name: string; size: number; sha256: string; data: string } | null;
}

export interface PassportPayload {
  format: typeof PASSPORT_FORMAT;
  version: number;
  createdAt: string;
  generator: string;
  plan: 'basic' | 'plus';
  accent: PassportAccent;
  stamp: boolean;
  owner: {
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
    school?: string;
    major?: string;
    cohort?: string;
    stage?: string;
    role?: string;
    industry?: string;
    studentCode?: string;
    summary?: string;
    start?: string;
    years?: number;
    terms?: number;
    extra?: number;
  };
  semesters: SemesterPeriod[];
  entries: PassportEntry[];
  cvs: PassportCv[];
  skills: Array<{ name: string; count: number; entryIds: string[] }>;
  stats: {
    entries: number;
    evidence: number;
    verified: number;
    partner: number;
    skills: number;
    cvs: number;
    semesters: number;
    trust: Record<0 | 1 | 2 | 3, number>;
  };
  shareUrl?: string;
  qr?: string;
}

export interface BuildPassportOptions {
  profile: PortfolioProfile;
  entries: PortfolioEntry[];
  cvs: CV[];
  /** CV được đính kèm bản PDF trong tệp */
  pdfCvIds: string[];
  includeEvidence: boolean;
  includeDrafts: boolean;
  plan: 'basic' | 'plus';
  accent: PassportAccent;
  stamp: boolean;
  shareUrl?: string;
  password?: string;
  passwordHint?: string;
  summary?: string;
  onProgress?: (message: string) => void;
}

export interface BuiltPassport {
  html: string;
  fileName: string;
  fingerprint: string;
  bytes: number;
  payload: PassportPayload;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.includes(',') ? b64.split(',')[1] : b64;
  const binary = atob(clean);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

async function sha256OfBytes(bytes: Uint8Array): Promise<string> {
  return sha256Hex(toArrayBuffer(bytes));
}

async function sha256OfText(text: string): Promise<string> {
  return sha256OfBytes(new TextEncoder().encode(text));
}

/** Gán mỗi mục vào học kỳ theo ngày bắt đầu. */
export function assignSemester(start: string, semesters: SemesterPeriod[]): number | null {
  if (!start) return null;
  const d = start.length === 7 ? `${start}-15` : start.slice(0, 10);
  const hit = semesters.find((s) => d >= s.start && d <= s.end);
  return hit ? hit.index : null;
}

export function buildSkillIndex(entries: Array<{ id: string; skills: string[] }>) {
  const map = new Map<string, { name: string; count: number; entryIds: string[] }>();
  for (const e of entries) {
    for (const s of e.skills) {
      const key = s.toLowerCase();
      const cur = map.get(key) || { name: s, count: 0, entryIds: [] };
      cur.count += 1;
      cur.entryIds.push(e.id);
      map.set(key, cur);
    }
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'vi'));
}

const fontCache = new Map<string, string>();
async function loadFontBase64(file: string): Promise<string | null> {
  if (fontCache.has(file)) return fontCache.get(file) || null;
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}fonts/${file}`);
    if (!res.ok) return null;
    const b64 = bytesToBase64(new Uint8Array(await res.arrayBuffer()));
    fontCache.set(file, b64);
    return b64;
  } catch {
    return null;
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

/** JSON an toàn để nhúng trong thẻ <script>. */
function scriptSafeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

async function seal(text: string, password: string, hint?: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const iter = 250_000;
  const keyMat = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: toArrayBuffer(salt), iterations: iter, hash: 'SHA-256' },
    keyMat,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  );
  const ct = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: toArrayBuffer(iv) }, key, toArrayBuffer(new TextEncoder().encode(text))),
  );
  return { v: 1, alg: 'AES-256-GCM/PBKDF2-SHA256', iter, salt: bytesToBase64(salt), iv: bytesToBase64(iv), ct: bytesToBase64(ct), hint: hint || '' };
}

async function unseal(sealed: { salt: string; iv: string; ct: string; iter: number }, password: string): Promise<string> {
  const keyMat = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: toArrayBuffer(base64ToBytes(sealed.salt)), iterations: sealed.iter, hash: 'SHA-256' },
    keyMat,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(base64ToBytes(sealed.iv)) },
    key,
    toArrayBuffer(base64ToBytes(sealed.ct)),
  );
  return new TextDecoder().decode(plain);
}

export async function buildPassportPayload(opts: BuildPassportOptions): Promise<PassportPayload> {
  const { profile } = opts;
  const semesters = profile.start ? computeSemesters(profile) : [];
  const source = opts.entries.filter((e) => opts.includeDrafts || !e.draft);
  const sorted = [...source].sort((a, b) => String(a.start).localeCompare(String(b.start)));

  opts.onProgress?.('Đang đóng gói trải nghiệm và minh chứng…');
  const entries: PassportEntry[] = [];
  for (const e of sorted) {
    const files: PassportFile[] = [];
    if (opts.includeEvidence) {
      for (const f of e.files || []) {
        if (!f.data || !f.data.startsWith('data:')) continue;
        const bytes = base64ToBytes(f.data);
        files.push({
          id: f.id,
          name: f.name,
          type: f.type,
          size: bytes.byteLength,
          hash: f.hash,
          sha256: await sha256OfBytes(bytes),
          exifStripped: f.exifStripped,
          riskScore: f.riskScore,
          createdAt: f.createdAt,
          data: f.data,
        });
      }
    }
    const { history, skills, files: _files, ...rest } = e;
    void _files;
    entries.push({
      ...rest,
      trustLevel: resolveEntryTrustLevel(e),
      skills: splitNormalizedSkills(skills),
      semester: assignSemester(e.start, semesters),
      revisions: (history || []).length,
      files,
    });
  }

  const cvs: PassportCv[] = [];
  for (const cv of opts.cvs) {
    let pdf: PassportCv['pdf'] = null;
    if (opts.pdfCvIds.includes(cv.id)) {
      opts.onProgress?.(`Đang dựng PDF: ${cv.title}…`);
      try {
        const blob = await renderVectorCvPdfBlob({
          title: cv.title,
          templateId: cv.templateId,
          colorTheme: cv.colorTheme,
          displayStyle: cv.displayStyle,
          language: cv.language,
          fontPairing: cv.fontPairing,
          density: cv.density,
          showMonogram: cv.showMonogram,
          qrUrl: cv.showQr ? cv.qrUrl : undefined,
          qrLabel: cv.qrLabel,
          showTrustBadges: cv.showTrustBadges,
          data: cv.data,
        });
        const bytes = new Uint8Array(await blob.arrayBuffer());
        pdf = {
          name: `${safeFilename(cv.title)}.pdf`,
          size: bytes.byteLength,
          sha256: await sha256OfBytes(bytes),
          data: bytesToBase64(bytes),
        };
      } catch {
        pdf = null;
      }
    }
    cvs.push({
      id: cv.id,
      title: cv.title,
      targetRole: cv.targetRole,
      targetCompany: cv.targetCompany,
      templateId: cv.templateId,
      templateName: getTemplateMeta(cv.templateId).name,
      colorTheme: cv.colorTheme,
      displayStyle: cv.displayStyle,
      language: cv.language,
      applicationStatus: cv.applicationStatus,
      matchScore: cv.matchScore ?? null,
      updatedAt: cv.updatedAt,
      createdAt: cv.createdAt,
      data: cv.data,
      pdf,
    });
  }

  const skills = buildSkillIndex(entries);
  const trust: Record<0 | 1 | 2 | 3, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
  for (const e of entries) trust[(e.trustLevel ?? 0) as 0 | 1 | 2 | 3] += 1;

  let qr: string | undefined;
  if (opts.shareUrl) {
    try {
      qr = await QRCode.toDataURL(opts.shareUrl, { width: 320, margin: 1, color: { dark: '#062E24', light: '#FFFFFF' } });
    } catch {
      qr = undefined;
    }
  }

  const latestSummary =
    opts.summary ||
    [...opts.cvs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).find((c) => c.data.personal.summary?.trim())
      ?.data.personal.summary ||
    '';

  return {
    format: PASSPORT_FORMAT,
    version: PASSPORT_VERSION,
    createdAt: new Date().toISOString(),
    generator: 'CareerID · Hồ sơ nghề nghiệp số',
    plan: opts.plan,
    accent: opts.accent,
    stamp: opts.stamp,
    owner: {
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      avatar: profile.avatar,
      school: profile.school,
      major: profile.major,
      cohort: profile.cohort,
      stage: profile.stage,
      role: profile.role,
      industry: profile.industry,
      studentCode: profile.studentCode,
      summary: latestSummary,
      start: profile.start,
      years: profile.years,
      terms: profile.terms,
      extra: profile.extra,
    },
    semesters,
    entries,
    cvs,
    skills,
    stats: {
      entries: entries.length,
      evidence: entries.reduce((s, e) => s + e.files.length, 0),
      verified: trust[2],
      partner: trust[3],
      skills: skills.length,
      cvs: cvs.length,
      semesters: semesters.length,
      trust,
    },
    shareUrl: opts.shareUrl,
    qr,
  };
}

export async function buildDigitalPassport(opts: BuildPassportOptions): Promise<BuiltPassport> {
  const payload = await buildPassportPayload(opts);
  opts.onProgress?.('Đang nhúng phông chữ và tạo mã hồ sơ…');
  const text = scriptSafeJson(payload);
  const fingerprint = await sha256OfText(text);

  const [regular, bold] = await Promise.all([loadFontBase64('Inter-Regular.ttf'), loadFontBase64('Inter-Bold.ttf')]);
  const fontCss = [
    regular ? `@font-face{font-family:'CID Inter';font-weight:400 600;font-style:normal;src:url(data:font/ttf;base64,${regular}) format('truetype')}` : '',
    bold ? `@font-face{font-family:'CID Inter';font-weight:700 900;font-style:normal;src:url(data:font/ttf;base64,${bold}) format('truetype')}` : '',
  ].join('');

  let dataBlock: string;
  if (opts.password) {
    opts.onProgress?.('Đang mã hóa AES-256…');
    const sealed = await seal(text, opts.password, opts.passwordHint);
    dataBlock = `<script type="application/json" id="cid-sealed">${scriptSafeJson(sealed)}</script>`;
  } else {
    dataBlock = `<script type="application/json" id="cid-data">${text}</script>`;
  }

  const title = `Hồ sơ số · ${payload.owner.name || 'CareerID'}`;
  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="generator" content="CareerID">
<meta name="careerid-format" content="${PASSPORT_FORMAT}/${PASSPORT_VERSION}">
<meta name="careerid-fingerprint" content="${fingerprint}">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-src blob:; object-src blob:">
<title>${escapeHtml(opts.password ? 'Hồ sơ số CareerID (được bảo vệ)' : title)}</title>
<style>${fontCss}${viewerCss}</style>
</head>
<body>
<div id="app"><noscript><p style="padding:24px">Hãy bật JavaScript để xem Hồ sơ số CareerID.</p></noscript></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
${dataBlock}
<script>${viewerJs}</script>
</body>
</html>`;

  const date = new Date().toISOString().slice(0, 10);
  const fileName = `CareerID-HoSoSo-${safeFilename(payload.owner.name || 'ho-so')}-${date}.html`;
  return { html, fileName, fingerprint, bytes: new Blob([html]).size, payload };
}

export function downloadPassport(built: BuiltPassport): void {
  const blob = new Blob([built.html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = built.fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 8000);
}

export class PassportPasswordRequiredError extends Error {
  hint: string;
  constructor(hint = '') {
    super('Tệp hồ sơ số được khóa bằng mật khẩu.');
    this.name = 'PassportPasswordRequiredError';
    this.hint = hint;
  }
}

export interface ParsedPassport {
  payload: PassportPayload;
  fingerprintOk: boolean;
  fingerprint: string;
  filesChecked: number;
  filesMismatched: number;
}

/** Đọc lại tệp Hồ sơ số (.html) để kiểm tra và khôi phục vào tài khoản. */
export async function parseDigitalPassport(html: string, password?: string): Promise<ParsedPassport> {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const format = doc.querySelector('meta[name="careerid-format"]')?.getAttribute('content') || '';
  if (!format.startsWith(PASSPORT_FORMAT)) throw new Error('Đây không phải tệp Hồ sơ số CareerID.');
  const fingerprint = doc.querySelector('meta[name="careerid-fingerprint"]')?.getAttribute('content') || '';
  let text = doc.getElementById('cid-data')?.textContent || '';
  if (!text) {
    const sealedText = doc.getElementById('cid-sealed')?.textContent;
    if (!sealedText) throw new Error('Tệp hồ sơ bị thiếu dữ liệu.');
    const sealed = JSON.parse(sealedText) as { salt: string; iv: string; ct: string; iter: number; hint?: string };
    if (!password) throw new PassportPasswordRequiredError(sealed.hint);
    try {
      text = await unseal(sealed, password);
    } catch {
      throw new Error('Mật khẩu chưa đúng.');
    }
  }
  const payload = JSON.parse(text) as PassportPayload;
  if (payload.format !== PASSPORT_FORMAT) throw new Error('Định dạng hồ sơ không hợp lệ.');
  const fingerprintOk = (await sha256OfText(text)) === fingerprint;
  let filesChecked = 0;
  let filesMismatched = 0;
  for (const e of payload.entries || []) {
    for (const f of e.files || []) {
      filesChecked += 1;
      const h = await sha256OfBytes(base64ToBytes(f.data));
      if (h !== f.sha256) filesMismatched += 1;
    }
  }
  return { payload, fingerprintOk, fingerprint, filesChecked, filesMismatched };
}

/** Chuyển mục trong tệp về dạng mục hồ sơ của ứng dụng. */
export function passportEntryToPortfolio(e: PassportEntry): PortfolioEntry {
  const { skills, semester: _s, revisions: _r, files, ...rest } = e;
  void _s;
  void _r;
  return {
    ...rest,
    skills: skills.join(', '),
    history: [],
    files: files.map((f) => ({
      id: f.id,
      name: f.name,
      type: f.type,
      data: f.data,
      hash: f.hash || f.sha256,
      size: f.size,
      exifStripped: f.exifStripped,
      riskScore: f.riskScore,
      riskFlags: [],
      createdAt: f.createdAt,
    })),
  };
}
