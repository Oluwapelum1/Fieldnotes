// app/page.tsx — Root "/" renders the default-locale landing page (static export cannot redirect server-side).
// Its canonical URL points at /{defaultLocale}/ so search engines index one copy.
import React from 'react';
import type { Metadata } from 'next';
import LocaleLayout from './[locale]/layout';
import LocaleLandingPage from './[locale]/page';
import { siteConfig } from '@/lib/config-loader';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({ locale: siteConfig.defaultLocale });

export default async function IndexPage() {
  const params = Promise.resolve({ locale: siteConfig.defaultLocale });
  return (
    <LocaleLayout params={params}>
      <LocaleLandingPage params={params} />
    </LocaleLayout>
  );
}
