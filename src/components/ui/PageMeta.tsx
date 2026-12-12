import React from 'react';
import { Helmet } from 'react-helmet-async';

interface PageMetaProps {
  title: string;
  description?: string;
}

export const PageMeta: React.FC<PageMetaProps> = ({
  title,
  description = 'CareerID – Nền tảng tạo CV tiếng Việt chuyên nghiệp, khẩu hiệu Lật trang tới cơ hội.',
}) => {
  const fullTitle = title.includes('CareerID') ? title : `${title} – CareerID`;
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
    </Helmet>
  );
};
