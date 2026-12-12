export type TemplateId =
  | 'hanh-trinh'
  | 'toi-gian'
  | 'sang-tao'
  | 'phan-tich'
  | 'nghien-cuu'
  | 'ky-thuat'
  | 'trang-trang';

export type ColorTheme = 'mint' | 'lilac' | 'cream';

export type DisplayStyle = 'hanh-trinh' | 'hien-dai' | 'bien-tap';

export type CvLanguage = 'vi' | 'en';

export type CvStatus = 'draft' | 'done';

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
}

export interface CertificateItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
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
  certificates: CertificateItem[];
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
  targetRole: string;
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
