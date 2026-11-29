// components/changelog/changelog-full-list.tsx — Filterable full changelog (New / Improved / Fixed) with per-entry anchors (Part 4.14)
'use client';

import React, { useState } from 'react';
import type { ChangelogConfig } from '@/lib/config-schema';
import { useUi } from '../ui-messages-context';
import { ChangelogEntry, ChangelogSpine, useTagLabel } from './changelog-entry';

type Filter = 'All' | 'New' | 'Improved' | 'Fixed';

export function ChangelogFullList({
  config,
  sampleLabel,
  filterAllLabel,
}: {
  config: ChangelogConfig;
  sampleLabel: string;
  filterAllLabel: string;
}) {
  const ui = useUi();
  const tagLabel = useTagLabel();
  const [activeFilter, setActiveFilter] = useState<Filter>('All');

  const entries = activeFilter === 'All' ? config.entries : config.entries.filter((e) => e.tag === activeFilter);

  return (
    <div className="space-y-8">
      <div role="group" aria-label={ui.changelog.filterLabel} className="flex flex-wrap items-center gap-2">
        {(['All', 'New', 'Improved', 'Fixed'] as const).map((tag) => {
          const isSelected = activeFilter === tag;
          const count = tag === 'All' ? config.entries.length : config.entries.filter((e) => e.tag === tag).length;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveFilter(tag)}
              aria-pressed={isSelected}
              className={`fn-press px-3 py-1.5 rounded-[3px] border font-mono text-xs transition-colors ${
                isSelected
                  ? 'border-[var(--color-ink-blue)] bg-[var(--color-ink-blue)] text-[var(--color-card)]'
                  : 'border-[var(--color-border-warm)] bg-[var(--color-card)] text-[var(--color-ink)] hover:border-[var(--color-ink-blue)]'
              }`}
            >
              {tag === 'All' ? filterAllLabel : tagLabel(tag)} <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      <ChangelogSpine key={activeFilter}>
        {entries.map((entry, idx) => (
          <ChangelogEntry key={entry.id} entry={entry} index={idx} sampleLabel={sampleLabel} headingLevel="h2" linkDate />
        ))}
      </ChangelogSpine>
    </div>
  );
}
