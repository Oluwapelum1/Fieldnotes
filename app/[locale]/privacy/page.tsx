// app/[locale]/privacy/page.tsx — Privacy, security, subprocessors, accessibility and security.txt page (Part 4.14)
import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig, dataJourneyConfig, getMessagesForLocale } from '@/lib/config-loader';
import { normalizeLocale, SUPPORTED_LOCALES } from '@/lib/i18n';
import { buildPageMetadata } from '@/lib/seo';
import { Header } from '@/components/header/header';
import { Footer } from '@/components/footer/footer';
import { DataJourneySection } from '@/components/data-journey/data-journey-section';
import { SampleTag } from '@/components/annotations/sample-tag';

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessagesForLocale(locale);
  return buildPageMetadata({
    locale,
    path: 'privacy',
    title: messages.footer.linkPrivacy,
    description: messages.dataJourney.subline,
  });
}

/** Renders a translated sentence with {email} replaced by a mailto link. */
function withEmail(template: string, email: string) {
  const [before, after = ''] = template.split('{email}');
  return (
    <>
      {before}
      <a href={`mailto:${email}`} className="font-mono text-[var(--color-ink-blue)] underline underline-offset-4 break-all">
        {email}
      </a>
      {after}
    </>
  );
}

export default async function PrivacyAndSecurityPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = normalizeLocale((await params).locale);
  const messages = getMessagesForLocale(locale);
  const ui = messages.ui;
  const expires = new Date(`${siteConfig.lastUpdated}T00:00:00Z`);
  expires.setUTCFullYear(expires.getUTCFullYear() + 1);

  return (
    <>
      <Header
        productName={siteConfig.productName}
        messages={messages.header}
        skipToContentLabel={messages.skipToContent}
        onLandingPage={false}
      />

      <main id="main" tabIndex={-1} className="flex-1 py-12 sm:py-20 outline-none">
        <div className="max-w-[var(--container-max)] mx-auto px-[var(--side-margin)] mb-8">
          <Link href={`/${locale}/`} className="font-mono text-xs text-[var(--color-ink-blue)] underline underline-offset-4">
            <span aria-hidden="true" className="rtl:-scale-x-100 inline-block">←</span> {ui.common.backHome}
          </Link>
          <h1 className="mt-3 font-serif text-[length:var(--text-h1)] leading-[var(--leading-h1)] text-[var(--color-ink)] text-balance">
            {messages.footer.linkPrivacy}
          </h1>
          <p className="mt-3 max-w-3xl p-3 rounded-[3px] border-s-2 border-[var(--color-red-pencil)] bg-[var(--color-red-pencil-soft)] font-mono text-xs text-[var(--color-ink)] leading-relaxed">
            {ui.privacy.templateNotice}
          </p>
        </div>

        <div id="subprocessors">
          <DataJourneySection
            config={dataJourneyConfig}
            messages={messages.dataJourney}
            sampleLabel={messages.sampleBadge}
            requestDeletionUrl={siteConfig.requestDeletionUrl}
            exportDataUrl={siteConfig.exportDataUrl}
          />
        </div>

        <section
          id="security-txt"
          aria-labelledby="security-reporting-heading"
          className="max-w-[var(--container-max)] mx-auto px-[var(--side-margin)] py-12 border-t border-[var(--color-border-warm)]"
        >
          <div className="p-6 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-card)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="security-reporting-heading" className="font-serif text-2xl font-semibold text-[var(--color-ink)]">
                {ui.privacy.securityHeading}
              </h2>
              <SampleTag show={siteConfig.sampleFlag} label={messages.sampleBadge} />
            </div>
            <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed max-w-3xl">
              {withEmail(ui.privacy.securityBody, siteConfig.securityContactEmail)}
            </p>
            <pre dir="ltr" className="p-4 rounded-[3px] bg-[var(--color-page)] border border-[var(--color-border-warm)] font-mono text-xs overflow-x-auto text-[var(--color-ink)] text-start">
{`# /.well-known/security.txt
Contact: mailto:${siteConfig.securityContactEmail}
Expires: ${expires.toISOString()}
Preferred-Languages: ${SUPPORTED_LOCALES.join(', ')}
Canonical: ${siteConfig.siteUrl}/.well-known/security.txt`}
            </pre>
            <a href="/.well-known/security.txt" className="inline-block font-mono text-xs text-[var(--color-ink-blue)] underline underline-offset-4">
              /.well-known/security.txt
            </a>
          </div>
        </section>

        <section
          id="accessibility"
          aria-labelledby="a11y-statement-heading"
          className="max-w-[var(--container-max)] mx-auto px-[var(--side-margin)] py-12 border-t border-[var(--color-border-warm)]"
        >
          <div className="p-6 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-card)] space-y-3">
            <h2 id="a11y-statement-heading" className="font-serif text-2xl font-semibold text-[var(--color-ink)]">
              {messages.footer.linkAccessibility}
            </h2>
            <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed max-w-3xl">
              {withEmail(ui.privacy.a11yBody, siteConfig.contactEmail)}
            </p>
          </div>
        </section>
      </main>

      <Footer site={siteConfig} messages={messages.footer} sampleLabel={messages.sampleBadge} />
    </>
  );
}
