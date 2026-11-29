// app/layout.tsx — Root layout. Fonts are self-hosted (no build-time or runtime calls to Google Fonts).
import React from 'react';
import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/literata/opsz.css';
import '@fontsource-variable/literata/opsz-italic.css';
import '@fontsource-variable/albert-sans/wght.css';
import '@fontsource-variable/spline-sans-mono/wght.css';
import '@fontsource-variable/noto-naskh-arabic/wght.css';
import './globals.css';
import { siteConfig } from '@/lib/config-loader';
import { buildPreferenceScript } from '@/lib/preference-script';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: `${siteConfig.productName} — ${siteConfig.tagline}`,
    template: `%s — ${siteConfig.productName}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.productName,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F5F0E3' },
    { media: '(prefers-color-scheme: dark)', color: '#15171C' },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Applies saved theme, motion, lang and dir before first paint (prevents a theme flash). */}
        <script
          dangerouslySetInnerHTML={{
            __html: buildPreferenceScript({
              defaultTheme: siteConfig.defaultTheme,
              defaultMotion: siteConfig.defaultMotion,
            }),
          }}
        />
      </head>
      <body className="antialiased selection:bg-[var(--color-marker)] selection:text-[var(--color-ink)]">
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
