// lib/seo.ts — Per-locale metadata: canonical URLs, hreflang alternates, Open Graph / Twitter cards, JSON-LD.
import type { Metadata } from 'next';
import { siteConfig, getMessagesForLocale } from './config-loader';
import { LOCALE_METADATA, SUPPORTED_LOCALES } from './i18n';
import type { SupportedLocale } from './config-schema';

/** Absolute URL for a locale-relative path ('' = landing page). Trailing slash matches next.config trailingSlash. */
export function absoluteUrl(locale: SupportedLocale, path = ''): string {
  const clean = path.replace(/^\/+|\/+$/g, '');
  return `${siteConfig.siteUrl}/${locale}/${clean ? `${clean}/` : ''}`;
}

export function buildPageMetadata({
  locale,
  path = '',
  title,
  description,
}: {
  locale: SupportedLocale;
  path?: string;
  title?: string;
  description?: string;
}): Metadata {
  const ui = getMessagesForLocale(locale).ui;
  const pageTitle = title ?? `${siteConfig.productName} — ${ui.meta.title}`;
  const pageDescription = description ?? ui.meta.description;
  const url = absoluteUrl(locale, path);

  const languages: Record<string, string> = {};
  for (const l of SUPPORTED_LOCALES) languages[LOCALE_METADATA[l].langTag] = absoluteUrl(l, path);
  languages['x-default'] = absoluteUrl(siteConfig.defaultLocale, path);

  return {
    title: title ? { absolute: `${title} — ${siteConfig.productName}` } : { absolute: pageTitle },
    description: pageDescription,
    alternates: { canonical: url, languages },
    openGraph: {
      type: 'website',
      url,
      siteName: siteConfig.productName,
      title: pageTitle,
      description: pageDescription,
      locale: LOCALE_METADATA[locale].langTag.replace('-', '_'),
      alternateLocale: SUPPORTED_LOCALES.filter((l) => l !== locale).map((l) =>
        LOCALE_METADATA[l].langTag.replace('-', '_')
      ),
      images: [{ url: '/og.png', width: 1200, height: 630, alt: ui.meta.ogAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
      images: ['/og.png'],
    },
    robots: { index: true, follow: true },
  };
}

/** Organization + WebSite structured data. Kept to verifiable facts only (no ratings, no prices). */
export function buildJsonLd(locale: SupportedLocale): string {
  const ui = getMessagesForLocale(locale).ui;
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${siteConfig.siteUrl}/#organization`,
        name: siteConfig.productName,
        url: siteConfig.siteUrl,
        logo: `${siteConfig.siteUrl}/icon-512.png`,
        email: siteConfig.contactEmail,
      },
      {
        '@type': 'WebSite',
        '@id': `${siteConfig.siteUrl}/#website`,
        url: siteConfig.siteUrl,
        name: siteConfig.productName,
        description: ui.meta.description,
        inLanguage: SUPPORTED_LOCALES.map((l) => LOCALE_METADATA[l].langTag),
        publisher: { '@id': `${siteConfig.siteUrl}/#organization` },
      },
    ],
  };
  // Escape "<" so the JSON can never close the surrounding <script> tag.
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
