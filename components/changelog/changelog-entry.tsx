// components/changelog/changelog-entry.tsx — One stamped release slip, shared by the landing timeline and the full changelog page.
'use client';

import React from 'react';
import type { ChangelogConfig } from '@/lib/config-schema';
import { SampleTag } from '../annotations/sample-tag';
import { Reveal } from '../motion/reveal';
import { useUi } from '../ui-messages-context';

type Entry = ChangelogConfig['entries'][number];

export function useTagLabel() {
  const ui = useUi();
  return (tag: Entry['tag']) =>
    tag === 'New' ? ui.changelog.tagNew : tag === 'Improved' ? ui.changelog.tagImproved : ui.changelog.tagFixed;
}

const TAG_COLOR: Record<Entry['tag'], string> = {
  New: 'border-[var(--color-ink-blue)] text-[var(--color-ink-blue)] bg-[var(--color-ink-blue-soft)]',
  Improved: 'border-[var(--color-green-pen)] text-[var(--color-green-pen)] bg-[var(--color-green-pen-soft)]',
  Fixed: 'border-[var(--color-red-pencil)] text-[var(--color-red-pencil)] bg-[var(--color-red-pencil-soft)]',
};

export function ChangelogEntry({
  entry,
  index,
  sampleLabel,
  headingLevel = 'h3',
  linkDate = false,
}: {
  entry: Entry;
  index: number;
  sampleLabel: string;
  headingLevel?: 'h2' | 'h3';
  linkDate?: boolean;
}) {
  const tagLabel = useTagLabel();
  const Heading = headingLevel;
  const rotation = index % 2 === 0 ? -2 : 1.5;

  return (
    <Reveal as="article" delay={Math.min(index, 4) * 60} className="relative">
      <div id={entry.id} className="fn-lift relative p-4 sm:p-5 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-card)] shadow-[0_10px_24px_-20px_rgba(28,27,24,0.5)]">
        {/* Node on the timeline spine */}
        <span
          aria-hidden="true"
          className="absolute -start-[23px] sm:-start-[39px] top-6 w-3 h-3 rounded-full bg-[var(--color-page)] border-2 border-[var(--color-ink-blue)]"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex flex-wrap items-center gap-2.5">
            {linkDate ? (
              <a href={`#${entry.id}`} className="font-mono text-xs text-[var(--color-ink-blue)] underline underline-offset-4">
                <time dateTime={entry.date}>{entry.date}</time>
              </a>
            ) : (
              <time dateTime={entry.date} className="font-mono text-xs text-[var(--color-ink-muted)]">
                {entry.date}
              </time>
            )}
            <span
              className="fn-stamp px-2 py-0.5 rounded-[2px] border-2 border-double border-[var(--color-ink)] font-mono text-xs font-bold tracking-wider uppercase text-[var(--color-ink)]"
              style={{ ['--fn-rot' as string]: `${rotation}deg`, ['--fn-delay' as string]: `${120 + Math.min(index, 4) * 60}ms` }}
            >
              {entry.version}
            </span>
            <span className={`px-2 py-0.5 rounded-[2px] border font-mono text-[11px] uppercase ${TAG_COLOR[entry.tag]}`}>
              {tagLabel(entry.tag)}
            </span>
          </div>
          <SampleTag show={entry.sample} label={sampleLabel} />
        </div>
        <Heading className="font-serif font-semibold text-base sm:text-lg text-[var(--color-ink)]">{entry.title}</Heading>
        <p className="mt-1 text-sm text-[var(--color-ink-muted)] leading-relaxed">{entry.summary}</p>
      </div>
    </Reveal>
  );
}

/** Dashed timeline spine with an ink line that fills as the list scrolls past the reading line. */
export function ChangelogSpine({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const fillRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = wrapRef.current;
      const fillEl = fillRef.current;
      if (!el || !fillEl) return;
      const rect = el.getBoundingClientRect();
      const readingLine = window.innerHeight * 0.6;
      const progress = Math.min(1, Math.max(0, (readingLine - rect.top) / Math.max(1, rect.height)));
      fillEl.style.transform = `scaleY(${progress})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={wrapRef} className={`relative ps-4 sm:ps-8 space-y-6 ${className}`}>
      <div aria-hidden="true" className="absolute start-0 top-0 bottom-0 border-s-2 border-dashed border-[color-mix(in_srgb,var(--color-ink-blue)_35%,transparent)]" />
      <div
        ref={fillRef}
        aria-hidden="true"
        className="absolute start-0 top-0 bottom-0 w-[2px] origin-top bg-[var(--color-ink-blue)]"
        style={{ transform: 'scaleY(0)' }}
      />
      {children}
    </div>
  );
}
