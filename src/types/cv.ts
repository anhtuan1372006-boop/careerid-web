export type TemplateId =
  | 'hanh-trinh'
  | 'toi-gian'
  | 'sang-tao'
  | 'phan-tich'
  | 'nghien-cuu'
  | 'ky-thuat'
  | 'trang-trang';

export type ColorTheme =
  | 'emerald'
  | 'navy'
  | 'terracotta'
  | 'plum'
  | 'slate'
  | 'mint'
  | 'lilac'
  | 'cream';

export type DisplayStyle =
  | 'doanh-nghiep'
  | 'sang-tao'
  | 'quoc-te'
  | 'hanh-trinh'
  | 'hien-dai'
  | 'bien-tap';

export type FontPairing = 'modern' | 'editorial' | 'classic';

export type LayoutDensity = 'airy' | 'balanced' | 'compact';

export type CvLanguage = 'vi' | 'en';

export type CvStatus = 'draft' | 'done';

export type ApplicationStatus = 'none' | 'sent' | 'interview' | 'offer' | 'rejected';

/**
 * 0 = Tự khai, 1 = Có minh chứng, 2 = Đã xác nhận, 3 = Đối tác cấp
 */
export type TrustLevel = 0 | 1 | 2 | 3;

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  website: string;
  location: string;
  phone?: string;
  summary: string;
  avatar?: string;
}

export interface ExperienceItem {
  id: string;
  position: string;
  company: string;
  startYear: string;
  endYear: string | null;
  current: boolean;
  bullets: string[];
  trustLevel?: TrustLevel;
  verifierSummary?: string;
  sourceEntryId?: string;
  sourceRevision?: number;
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  startYear: string;
  endYear: string;
  bullets: string[];
}

export interface SkillItem {
  id: string;
  name: string;
  icon?: string;
  level?: number; // 0-100 optional for Chuyên nghiệp dark sidebar bars
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  image?: string;
  role?: string;
  result?: string;
  year?: string;
  trustLevel?: TrustLevel;
  sourceEntryId?: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  organization?: string;
  period?: string;
  description?: string;
  trustLevel?: TrustLevel;
  sourceEntryId?: string;
}

export interface CertificateItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
  trustLevel?: TrustLevel;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer?: string;
  year?: string;
  description?: string;
  trustLevel?: TrustLevel;
}

export interface HobbyItem {
  id: string;
  name: string;
  icon: string;
}

export interface CvData {
  personal: PersonalInfo;
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  activities?: ActivityItem[];
  certificates: CertificateItem[];
  awards?: AwardItem[];
  hobbies: HobbyItem[];
  gallery: [string?, string?];
  highlightBullet?: string;
}

export interface CV {
  id: string;
  ownerId: string | null;
  title: string;
  templateId: TemplateId;
  colorTheme: ColorTheme;
  displayStyle: DisplayStyle;
  language: CvLanguage;
  status: CvStatus;
  applicationStatus?: ApplicationStatus;
  targetRole: string;
  targetCompany?: string;
  jobDescription?: string;
  matchScore?: number | null;
  showQr?: boolean;
  qrUrl?: string;
  qrLabel?: string;
  showTrustBadges?: boolean;
  fontPairing?: FontPairing;
  density?: LayoutDensity;
  showMonogram?: boolean;
  createdAt: string;
  updatedAt: string;
  data: CvData;
}

export interface TemplateMeta {
  id: TemplateId;
  slug: TemplateId;
  name: string;
  homeName: string;
  description: string;
  detailSubtitle: string;
  wizardDescription: string;
  categories: Array<'sinh-vien' | 'chuyen-nghiep' | 'sang-tao'>;
  defaultTheme: ColorTheme;
  pillColor: 'mint' | 'peach' | 'lilac' | 'blue';
  featuredRole: string;
  keywords: string[];
}
