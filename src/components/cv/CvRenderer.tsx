import React from 'react';
import type { ColorTheme, CvData, CvLanguage, DisplayStyle, TemplateId } from '@/types/cv';
import { HanhTrinhTemplate, type HanhTrinhVariant } from '@/cv-templates/HanhTrinhTemplate';
import { ToiGianTemplate, type ToiGianVariant } from '@/cv-templates/ToiGianTemplate';
import { SangTaoTemplate, type SangTaoVariant } from '@/cv-templates/SangTaoTemplate';
import { PhanTichTemplate, type PhanTichVariant } from '@/cv-templates/PhanTichTemplate';
import { NghienCuuTemplate } from '@/cv-templates/NghienCuuTemplate';
import { KyThuatTemplate } from '@/cv-templates/KyThuatTemplate';
import { TrangTrangTemplate } from '@/cv-templates/TrangTrangTemplate';
import { BienTapStyleTemplate, HienDaiStyleTemplate } from '@/cv-templates/DisplayStyleRenderer';

export type CvRenderVariant =
  | 'standard'
  | 'preview-rich'
  | 'home-book'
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
}) => {
  const shared = { qrUrl, qrLabel, showTrustBadges };

  // Display style overrides (used in Preview page PC/06)
  if (displayStyle === 'hien-dai') {
    return (
      <HienDaiStyleTemplate
        data={data}
        colorTheme={colorTheme}
        language={language}
        {...shared}
      />
    );
  }
  if (displayStyle === 'bien-tap') {
    return (
      <BienTapStyleTemplate
        data={data}
        colorTheme={colorTheme}
        language={language}
        {...shared}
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
            (['standard', 'preview-rich', 'home-book', 'home-card', 'draft-lilac', 'mobile-book', 'blog-sample'].includes(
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
