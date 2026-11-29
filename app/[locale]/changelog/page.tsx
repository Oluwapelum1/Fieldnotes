// app/[locale]/changelog/page.tsx — Full changelog page with filter chips, per-entry anchors and stamped badges (Part 4.14)
import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig, changelogConfig, getMessagesForLocale } from '@/lib/config-loader';
import { normalizeLocale, SUPPORTED_LOCALES } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo';
import { Header } from '@/components/header/header';
import { Footer } from '@/components/footer/footer';
import { ChangelogFullList } from '@/components/changelog/changelog-full-list';
import { InkHeading } from '@/components/motion/ink-heading';

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessagesForLocale(locale);
  return buildPageMetadata({
    locale,
    path: 'changelog',
    title: messages.footer.linkChangelog,
    description: messages.changelog.marginNote,
  });
}

export default async function ChangelogPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessagesForLocale(locale);

  return (
    <>
      <Header
        productName={siteConfig.productName}
        messages={messages.header}
        skipToContentLabel={messages.skipToContent}
        onLandingPage={false}
      />

      <main id="main" tabIndex={-1} className="flex-1 py-12 sm:py-20 max-w-[var(--container-max)] mx-auto px-[var(--side-margin)] w-full outline-none">
        <div className="mb-10 max-w-3xl">
          <Link href={`/${locale}/`} className="font-mono text-xs text-[var(--color-ink-blue)] underline underline-offset-4">
            <span aria-hidden="true" className="rtl:-scale-x-100 inline-block">←</span> {messages.ui.common.backHome}
          </Link>
          <InkHeading
            as="h1"
            id="changelog-page-heading"
            immediate
            seed={97}
            before={messages.changelog.headlineBefore}
            italic={messages.changelog.headlineItalic}
            after={messages.changelog.headlineAfter}
            className="mt-3 text-[length:var(--text-h1)] leading-[var(--leading-h1)]"
          />
          <p className="mt-3 font-sans text-base text-[var(--color-ink-muted)]">{messages.changelog.marginNote}</p>
        </div>

        <ChangelogFullList config={changelogConfig} sampleLabel={messages.sampleBadge} filterAllLabel={messages.changelog.filterAll} />
      </main>

      <Footer site={siteConfig} messages={messages.footer} sampleLabel={messages.sampleBadge} />
    </>
  );
}
