import React from 'react';
import type {
  ColorTheme,
  CvData,
  CvLanguage,
  DisplayStyle,
  FontPairing,
  LayoutDensity,
  TemplateId,
} from '@/types/cv';
import { HanhTrinhTemplate, type HanhTrinhVariant } from '@/cv-templates/HanhTrinhTemplate';
import { ToiGianTemplate, type ToiGianVariant } from '@/cv-templates/ToiGianTemplate';
import { SangTaoTemplate, type SangTaoVariant } from '@/cv-templates/SangTaoTemplate';
import { PhanTichTemplate, type PhanTichVariant } from '@/cv-templates/PhanTichTemplate';
import { NghienCuuTemplate } from '@/cv-templates/NghienCuuTemplate';
import { KyThuatTemplate } from '@/cv-templates/KyThuatTemplate';
import { TrangTrangTemplate } from '@/cv-templates/TrangTrangTemplate';
import {
  EditorialPortfolioTemplate,
  ExecutiveSidebarTemplate,
  InternationalAtsTemplate,
} from '@/cv-templates/FlagshipTemplates';

export type CvRenderVariant =
  | 'standard'
  | 'preview-rich'
  | 'home-book'
  | 'detail-page'
  | 'preview-sheet'
  | 'home-card'
  | 'detail-similar'
  | 'draft-lilac'
  | 'monochrome-minimal'
  | 'mobile-book'
  | 'guide-sample'
  | 'blog-sample'
  | 'wide-banner';

export interface CvRendererProps {
  templateId: TemplateId;
  colorTheme: ColorTheme;
  displayStyle?: DisplayStyle;
  language: CvLanguage;
  data: CvData;
  variant?: CvRenderVariant;
  qrUrl?: string;
  qrLabel?: string;
  showTrustBadges?: boolean;
  fontPairing?: FontPairing;
  density?: LayoutDensity;
  showMonogram?: boolean;
}

export const CvRenderer: React.FC<CvRendererProps> = ({
  templateId,
  colorTheme,
  displayStyle = 'hanh-trinh',
  language,
  data,
  variant = 'standard',
  qrUrl,
  qrLabel,
  showTrustBadges = false,
  fontPairing,
  density = 'balanced',
  showMonogram = true,
}) => {
  const shared = { qrUrl, qrLabel, showTrustBadges };
  const flagshipShared = {
    ...shared,
    fontPairing,
    density,
    showMonogram,
  };

  // 3 Flagship Luxury Commercial Styles (available directly in Preview Studio & Editor)
  if (displayStyle === 'doanh-nghiep' || displayStyle === 'hien-dai') {
    return (
      <ExecutiveSidebarTemplate
        data={data}
        colorTheme={colorTheme}
        language={language}
        {...flagshipShared}
        fontPairing={fontPairing || 'modern'}
      />
    );
  }
  if (displayStyle === 'sang-tao' || displayStyle === 'bien-tap') {
    return (
      <EditorialPortfolioTemplate
        data={data}
        colorTheme={colorTheme}
        language={language}
        {...flagshipShared}
        fontPairing={fontPairing || 'editorial'}
      />
    );
  }
  if (displayStyle === 'quoc-te') {
    return (
      <InternationalAtsTemplate
        data={data}
        colorTheme={colorTheme}
        language={language}
        {...flagshipShared}
        fontPairing={fontPairing || 'classic'}
      />
    );
  }

  switch (templateId) {
    case 'hanh-trinh':
      return (
        <HanhTrinhTemplate
          data={data}
          colorTheme={colorTheme}
          language={language}
          variant={
            (['standard', 'preview-rich', 'home-book', 'detail-page', 'preview-sheet', 'home-card', 'draft-lilac', 'mobile-book', 'blog-sample'].includes(
              variant,
            )
              ? variant
              : 'standard') as HanhTrinhVariant
          }
          {...shared}
        />
      );
    case 'toi-gian':
      return (
        <ToiGianTemplate
          data={data}
          colorTheme={colorTheme}
          language={language}
          variant={
            (['standard', 'home-card', 'detail-similar', 'monochrome-minimal'].includes(variant)
              ? variant
              : 'standard') as ToiGianVariant
          }
          {...shared}
        />
      );
    case 'sang-tao':
      return (
        <SangTaoTemplate
          data={data}
          colorTheme={colorTheme}
          language={language}
          variant={
            (['standard', 'home-card', 'detail-similar'].includes(variant)
              ? variant
              : 'standard') as SangTaoVariant
          }
          {...shared}
        />
      );
    case 'phan-tich':
      return (
        <PhanTichTemplate
          data={data}
          colorTheme={colorTheme}
          language={language}
          variant={
            (['standard', 'home-card', 'detail-similar', 'guide-sample'].includes(variant)
              ? variant
              : 'standard') as PhanTichVariant
          }
          {...shared}
        />
      );
    case 'nghien-cuu':
      return (
        <NghienCuuTemplate
          data={data}
          colorTheme={colorTheme}
          language={language}
          wideBanner={variant === 'wide-banner'}
          {...shared}
        />
      );
    case 'ky-thuat':
      return (
        <KyThuatTemplate
          data={data}
          colorTheme={colorTheme}
          language={language}
          wideBanner={variant === 'wide-banner'}
          blogSample={variant === 'blog-sample'}
          {...shared}
        />
      );
    case 'trang-trang':
    default:
      return (
        <TrangTrangTemplate
          data={data}
          colorTheme={colorTheme}
          language={language}
          {...shared}
        />
      );
  }
};
