// components/changelog/changelog-section.tsx — "Shipped this month": scroll-inked timeline spine + rubber-stamped release slips (Part 4.10)
'use client';

import React from 'react';
import Link from 'next/link';
import type { ChangelogConfig } from '@/lib/config-schema';
import type { Messages } from '@/lib/config-loader';
import { useNotebook } from '../notebook-context';
import { SampleTag } from '../annotations/sample-tag';
import { InkHeading } from '../motion/ink-heading';
import { ChangelogEntry, ChangelogSpine } from './changelog-entry';

export interface ChangelogSectionProps {
  config: ChangelogConfig;
  messages: Messages['changelog'];
  sampleLabel: string;
}

export function ChangelogSection({ config, messages, sampleLabel }: ChangelogSectionProps) {
  const { locale } = useNotebook();
  // The landing page shows the six most recent entries; the full list lives on /changelog.
  const recent = config.entries.slice(0, 6);

  return (
    <section
      id="changelog"
      aria-labelledby="changelog-heading"
      className="py-16 sm:py-24 border-t border-[var(--color-border-warm)] max-w-[var(--container-max)] mx-auto px-[var(--side-margin)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-3 space-y-4 lg:sticky lg:top-24">
          <InkHeading
            id="changelog-heading"
            seed={79}
            before={messages.headlineBefore}
            italic={messages.headlineItalic}
            after={messages.headlineAfter}
            className="text-[length:var(--text-h1-side)] leading-[var(--leading-h1)]"
          />
          <p className="font-sans text-sm text-[var(--color-ink-muted)] leading-relaxed">{messages.marginNote}</p>
          <SampleTag show={config.sample} label={sampleLabel} />
          <div className="pt-2">
            <Link
              href={`/${locale}/changelog/`}
              className="inline-flex items-center gap-1 font-mono text-xs text-[var(--color-ink-blue)] underline underline-offset-4 hover:opacity-80"
            >
              {messages.fullChangelogLink}
            </Link>
          </div>
        </div>

        <ChangelogSpine className="lg:col-span-9 min-w-0">
          {recent.map((entry, idx) => (
            <ChangelogEntry key={entry.id} entry={entry} index={idx} sampleLabel={sampleLabel} />
          ))}
        </ChangelogSpine>
      </div>
    </section>
  );
}
