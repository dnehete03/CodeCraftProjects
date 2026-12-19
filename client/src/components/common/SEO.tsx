import React from 'react';
import { Helmet } from 'react-helmet-async';

const HelmetComponent = Helmet as any;

export interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: 'website' | 'article' | 'product';
  jsonLd?: object | object[];
}

export const SEO: React.FC<SEOProps> = ({
  title = 'CodeCraft Projects — Premium Marketplace for Full-Stack Source Code',
  description = 'Buy, download, and learn from production-grade full-stack project templates built with React, Node.js, Python, MERN, and modern cloud technologies.',
  keywords = ['source code marketplace', 'react projects', 'mern stack source code', 'buy coding projects', 'student final year projects'],
  canonicalUrl,
  ogImage = '/og-banner.png',
  ogType = 'website',
  jsonLd,
}) => {
  const siteUrl = window.location.origin;
  const fullCanonical = canonicalUrl ? (canonicalUrl.startsWith('http') ? canonicalUrl : `${siteUrl}${canonicalUrl}`) : window.location.href;
  const fullOgImage = ogImage.startsWith('http') ? ogImage : `${siteUrl}${ogImage}`;

  // Organization Schema
  const defaultOrgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'CodeCraft Projects Marketplace',
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
    sameAs: ['https://github.com/codecraft', 'https://twitter.com/codecraft_projects'],
  };

  const schemasToRender = jsonLd ? (Array.isArray(jsonLd) ? [defaultOrgSchema, ...jsonLd] : [defaultOrgSchema, jsonLd]) : [defaultOrgSchema];

  return (
    <HelmetComponent>
      {/* Title */}
      <title>{title.includes('CodeCraft') ? title : `${title} | CodeCraft Projects`}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords.join(', ')} />
      <link rel="canonical" href={fullCanonical} />

      {/* Open Graph */}
      <meta property="og:site_name" content="CodeCraft Projects" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={fullCanonical} />
      <meta property="og:image" content={fullOgImage} />

      {/* Twitter Cards */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={fullOgImage} />

      {/* JSON-LD Schemas */}
      {schemasToRender.map((schema, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </HelmetComponent>
  );
};
