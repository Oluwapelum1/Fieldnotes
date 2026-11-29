// app/manifest.ts — Web app manifest (installable, themed to the Paper notebook).
import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/config-loader';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.productName} — ${siteConfig.tagline}`,
    short_name: siteConfig.productName,
    description: siteConfig.description,
    start_url: `/${siteConfig.defaultLocale}/`,
    scope: '/',
    display: 'standalone',
    background_color: '#F5F0E3',
    theme_color: '#F5F0E3',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
