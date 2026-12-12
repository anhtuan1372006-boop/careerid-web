import type { TemplateId } from './cv';

export interface GuideComparison {
  caption: string;
  image?: string;
  isPostcard?: boolean;
  badTitle: string;
  badCompany?: string;
  badRole?: string;
  badPoints: string[];
  goodTitle: string;
  goodCompany?: string;
  goodRole?: string;
  goodPoints: string[];
}

export interface GuideSection {
  id: string;
  number: number;
  title: string;
  paragraphs: string[];
  comparison?: GuideComparison;
  tips?: string[];
}

export interface GuideArticle {
  slug: string;
  breadcrumbLabel: string;
  cardTitle: string;
  title: string;
  summary: string;
  image: string;
  featured?: boolean;
  readingMinutes: number;
  sections: GuideSection[];
  relatedTemplates: [TemplateId, TemplateId];
}

export type BlogCategory = 'viet-cv' | 'ung-tuyen' | 'chuyen-nghe';

export interface BlogTipCard {
  title: string;
  icon: 'user' | 'chart' | 'sparkles' | 'target';
  description: string;
  example: string;
}

export interface BlogArticle {
  slug: string;
  category: BlogCategory;
  categoryLabel: string;
  title: string;
  excerpt: string;
  intro: string;
  featured?: boolean;
  cardImage: string;
  heroImage: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  publishedAt: string;
  readingMinutes: number;
  highlightSectionTitle: string;
  highlightParagraphs: string[];
  tipCards: BlogTipCard[];
  bottomImages?: [string, string];
  extraSections: Array<{
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }>;
  sampleTemplates: [TemplateId, TemplateId];
}
