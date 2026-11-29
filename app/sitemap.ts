// app/sitemap.ts — Static sitemap.xml with hreflang alternates for every locale and page.
import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/config-loader';
import { LOCALE_METADATA, SUPPORTED_LOCALES } from '@/lib/i18n';
import { absoluteUrl } from '@/lib/seo';

export const dynamic = 'force-static';

const PAGES: Array<{ path: string; priority: number; changeFrequency: 'weekly' | 'monthly' }> = [
  { path: '', priority: 1, changeFrequency: 'weekly' },
  { path: 'changelog', priority: 0.6, changeFrequency: 'weekly' },
  { path: 'privacy', priority: 0.5, changeFrequency: 'monthly' },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(`${siteConfig.lastUpdated}T00:00:00Z`);
  return PAGES.flatMap(({ path, priority, changeFrequency }) =>
    SUPPORTED_LOCALES.map((locale) => ({
      url: absoluteUrl(locale, path),
      lastModified,
      changeFrequency,
      priority,
      alternates: {
        languages: Object.fromEntries(
          SUPPORTED_LOCALES.map((l) => [LOCALE_METADATA[l].langTag, absoluteUrl(l, path)])
        ),
      },
    }))
  );
}
