import type { TrustLevel } from './cv';

export type CareerStage = 'Sinh viên' | 'Đã tốt nghiệp' | 'Đang đi làm';

export const ENTRY_TYPES = [
  'Dự án',
  'Học tập',
  'Nghiên cứu',
  'CLB – Đoàn – Hội',
  'Cuộc thi',
  'Việc làm thêm',
  'Thực tập',
  'Tình nguyện',
  'Chứng chỉ',
  'Giải thưởng',
  'Khóa học',
  'Sản phẩm cá nhân',
  'Ngoại ngữ',
  'Khác',
] as const;

export type EntryType = (typeof ENTRY_TYPES)[number];

export interface EvidenceFile {
  id: string;
  name: string;
  type: string;
  data: string; // base64 DataURL
  hash: string; // SHA-256 hex
  size: number;
  exifStripped: boolean;
  riskScore: number; // 0-100
  riskFlags: string[];
  createdAt: string;
}

export interface EntryVersion {
  at: number;
  title: string;
  org: string;
  role: string;
  work: string;
  result: string;
  start: string;
  end: string;
}

/**
 * Designed to stay 100% wire-compatible with live Supabase schema.sql
 * (`clean_item(e, with_url)` reads id, title, org, role, start, end, work, result, skills, url, draft)
 */
export interface PortfolioEntry {
  id: string;
  title: string;
  type: string;
  org: string;
  place: string;
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD or ''
  ongoing: boolean;
  team: boolean;
  role: string;
  skills: string; // comma-separated
  work: string;
  result: string;
  url: string; // https link
  files: EvidenceFile[];
  history: EntryVersion[];
  at: number; // last modified ms
  draft: boolean;
  visibility?: 'private' | 'shared';
  trustLevel?: TrustLevel;
  verifierSummary?: string;
  lockedByPartner?: boolean;
  partnerCredentialCode?: string;
  source?: 'self' | 'quick_cv' | 'import' | 'partner';
}

export interface ConsentRecord {
  terms: boolean;
  privacy: boolean;
  age16: boolean;
  news: boolean;
  aiAssist: boolean;
  searchIndex: boolean;
  policyVersion: string;
  grantedAt: number;
}

export interface PortfolioProfile {
  name: string;
  email: string;
  secondaryEmail?: string;
  phone?: string;
  avatar?: string;
  stage: CareerStage;
  school: string;
  major: string;
  cohort: string;
  start: string; // YYYY-MM (first semester start month)
  years: number; // 3.5, 4, 4.5, 5, 6 ...
  terms: number; // 2 or 3 per year
  extra?: number; // extra semesters added
  studentCode?: string;
  industry?: string;
  role?: string; // target role
  skills?: string; // comma-separated base skills
  language: 'Tiếng Việt' | 'English';
  reminders: boolean;
  onboardingDone: boolean;
}

export interface SemesterPeriod {
  index: number;
  name: string;
  academicYear: string;
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD
}

export interface ShareLinkRow {
  slug: string;
  expires_at: string;
  views: number;
  revoked_at: string | null;
}

export interface VerificationRequestRow {
  token: string;
  recipient: string;
  verifier: string;
  item: Record<string, unknown>;
  decision: string | null;
  note: string | null;
  responded_at: string | null;
  expires_at: string;
  revoked_at: string | null;
}

export interface CredentialRow {
  code: string;
  issuer: string | null;
  recipient: string;
  organization: string;
  title: string;
  award: string;
  issued_at: string;
  status: 'sent' | 'claimed' | 'declined' | 'revoked';
  claimed_by: string | null;
}

export interface StaffReportRow {
  id: string;
  slug: string;
  reason: string;
  detail: string | null;
  created_at: string;
  status: string;
}

export interface AuditLogRow {
  id: number;
  actor: string | null;
  action: string;
  target: string;
  at_time: string;
  previous_hash: string | null;
  event_hash: string;
}
