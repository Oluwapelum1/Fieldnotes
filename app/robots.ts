// app/robots.ts — Static robots.txt pointing crawlers at the sitemap.
import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/config-loader';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${siteConfig.siteUrl}/sitemap.xml`,
    host: siteConfig.siteUrl,
  };
}
