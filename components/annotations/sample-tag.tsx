// components/annotations/sample-tag.tsx — Visible mono "sample" badge rendered on all demo people, quotes, numbers, and logos (Part 1.6 & 2.6)
'use client';

import React from 'react';
import { useUi } from '../ui-messages-context';

export function SampleTag({
  show = true,
  label = 'sample',
  className = '',
}: {
  show?: boolean;
  label?: string;
  className?: string;
}) {
  const ui = useUi();
  if (!show) return null;
  return (
    <span
      data-sample-flag="true"
      className={`inline-flex shrink-0 items-center px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wider rounded-[2px] border border-[var(--color-border-warm)] bg-[var(--color-page)] text-[var(--color-ink-muted)] leading-none select-none whitespace-nowrap ${className}`}
      title={ui.common.sampleTitle}
    >
      [{label}]
    </span>
  );
}
