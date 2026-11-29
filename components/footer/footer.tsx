// components/footer/footer.tsx — Reference-index footer: standing AI disclosure, four link columns,
// language/currency selectors, and a large signed wordmark whose underline is drawn when it scrolls into view.
'use client';

import React from 'react';
import Link from 'next/link';
import type { SiteConfig, SupportedLocale } from '@/lib/config-schema';
import type { Messages } from '@/lib/config-loader';
import { LOCALE_METADATA, SUPPORTED_LOCALES } from '@/lib/i18n';
import { useNotebook } from '../notebook-context';
import { SampleTag } from '../annotations/sample-tag';
import { useInView } from '../motion/use-in-view';
import { useUi } from '../ui-messages-context';
import { localizedHref } from '../header/header';

export interface FooterProps {
  site: SiteConfig;
  messages: Messages['footer'];
  sampleLabel: string;
}

const linkClass =
  'inline-flex items-center gap-1 text-[var(--color-ink)] underline-offset-4 decoration-[var(--color-ink-blue)] hover:underline hover:text-[var(--color-ink-blue)] transition-colors';

export function Footer({ site, messages, sampleLabel }: FooterProps) {
  const { locale, currency, setCurrencyByCode, currencies } = useNotebook();
  const ui = useUi();
  const { ref: signatureRef, inView } = useInView<HTMLDivElement>({ threshold: 0.4 });
  const year = new Date().getFullYear();

  const columns: Array<{ heading: string; links: Array<{ href: string; label: string; external?: boolean }> }> = [
    {
      heading: messages.colProduct,
      links: [
        { href: `/${locale}/#demo`, label: ui.footer.linkDemo },
        { href: `/${locale}/#limits`, label: ui.footer.linkLimits },
        { href: `/${locale}/#pricing`, label: ui.footer.linkPricing },
        { href: `/${locale}/changelog/`, label: messages.linkChangelog },
      ],
    },
    {
      heading: messages.colLegal,
      links: [
        { href: `/${locale}/privacy/`, label: messages.linkPrivacy },
        { href: `/${locale}/privacy/#subprocessors`, label: ui.footer.linkSubprocessors },
        { href: `/${locale}/privacy/#accessibility`, label: messages.linkAccessibility },
      ],
    },
    {
      heading: messages.colStatus,
      links: [
        { href: `/${locale}/privacy/#security-txt`, label: messages.linkSecurityTxt },
        { href: site.requestDeletionUrl, label: ui.footer.linkRequestDeletion, external: true },
        { href: site.exportDataUrl, label: ui.footer.linkExport, external: true },
      ],
    },
  ];

  return (
    <footer className="relative border-t border-[var(--color-border-warm)] bg-[var(--color-card)] pt-14 sm:pt-20 pb-10 overflow-hidden">
      <div className="max-w-[var(--container-max)] mx-auto px-[var(--side-margin)] space-y-12">
        {site.standingAiDisclosure && (
          <div
            data-testid="standing-ai-disclosure"
            className="p-3.5 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-page)] flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--color-ink)]"
          >
            <span>
              <span aria-hidden="true">✎ </span>
              {site.standingAiDisclosure}
            </span>
            <span className="px-2 py-0.5 rounded-[2px] border border-[var(--color-border-warm)] bg-[var(--color-card)] text-[var(--color-ink-muted)]">
              {messages.lastUpdatedPrefix} <time dateTime={site.lastUpdated}>{site.lastUpdated}</time>
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10 text-sm">
          <div className="col-span-2 lg:col-span-1 space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--color-ink-muted)]">{messages.colCompany}</h2>
            <p className="font-serif text-lg leading-snug text-[var(--color-ink)] max-w-[22ch]">{site.tagline}</p>
            <a href={`mailto:${site.contactEmail}`} className="inline-block font-mono text-xs text-[var(--color-ink-blue)] underline underline-offset-4 break-all">
              {site.contactEmail}
            </a>
            <div>
              <SampleTag show={site.sampleFlag} label={sampleLabel} />
            </div>
          </div>

          {columns.map((col) => (
            <nav key={col.heading} aria-label={col.heading}>
              <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--color-ink-muted)] mb-3">{col.heading}</h2>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.external ? (
                      <a href={l.href} className={linkClass}>
                        {l.label}
                      </a>
                    ) : (
                      <Link href={l.href} className={linkClass}>
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Signed wordmark */}
        <div ref={signatureRef} className="relative pt-10 border-t border-[var(--color-border-warm)]" data-in-view={inView || undefined}>
          <p
            aria-hidden="true"
            className="font-serif italic leading-[0.85] tracking-[-0.03em] text-[clamp(4rem,2rem+11vw,11rem)] text-[color-mix(in_srgb,var(--color-ink)_92%,transparent)] select-none"
          >
            {site.productName}
          </p>
          <svg aria-hidden="true" viewBox="0 0 600 40" preserveAspectRatio="none" className="mt-1 w-[min(100%,46rem)] h-6 overflow-visible">
            <path
              d="M4 24C86 9 168 33 262 18C352 4 444 30 596 12"
              pathLength={1}
              stroke="var(--color-ink-blue)"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
              className="fn-signature"
            />
          </svg>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs text-[var(--color-ink-muted)]">
          <p suppressHydrationWarning>
            © {year} {site.productName}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="sr-only" htmlFor="footer-language">
              {ui.footer.languageLabel}
            </label>
            <select
              id="footer-language"
              value={locale}
              onChange={(e) => {
                window.location.href = localizedHref(e.target.value as SupportedLocale);
              }}
              className="px-2.5 py-1.5 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-page)] text-[var(--color-ink)]"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc} value={loc} lang={LOCALE_METADATA[loc].langTag}>
                  {LOCALE_METADATA[loc].nativeLabel}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="footer-currency">
              {ui.footer.currencyLabel}
            </label>
            <select
              id="footer-currency"
              value={currency.code}
              onChange={(e) => setCurrencyByCode(e.target.value)}
              className="px-2.5 py-1.5 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-page)] text-[var(--color-ink)]"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>
            <a href="#top" className="fn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-page)] text-[var(--color-ink)] hover:border-[var(--color-ink-blue)]">
              <span aria-hidden="true">↑</span>
              {ui.footer.backToTop}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
