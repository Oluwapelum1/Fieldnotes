// components/motion/ink-heading.tsx — Signature section headline: words rise out of the ruled line one by one,
// then a seeded hand-drawn stroke underlines the single italic word. Pure CSS transitions, compositor-only.
'use client';

import React, { useMemo } from 'react';
import { wobblyLine } from '@/lib/annotations/paths';
import { useInView } from './use-in-view';

type InkColor = 'ink-blue' | 'red-pencil';

export interface InkHeadingProps {
  id: string;
  before: string;
  italic: string;
  after: string;
  as?: 'h1' | 'h2';
  color?: InkColor;
  seed?: number;
  className?: string;
  /** Set on the hero headline so it animates on load instead of on scroll. */
  immediate?: boolean;
}

function splitWords(text: string): string[] {
  // Keep whitespace attached to the preceding word so the line wraps exactly like plain text.
  return text.match(/\S+\s*|\s+/g) ?? [];
}

export function InkHeading({
  id,
  before,
  italic,
  after,
  as = 'h2',
  color = 'ink-blue',
  seed = 7,
  className = '',
  immediate = false,
}: InkHeadingProps) {
  const { ref, inView } = useInView<HTMLHeadingElement>({ threshold: 0.35 });
  const Tag = as;
  const underline = useMemo(() => wobblyLine({ x: 2, y: 6 }, { x: 198, y: 5 }, seed), [seed]);

  let index = 0;
  const renderWords = (text: string) =>
    splitWords(text).map((word, i) => {
      if (!word.trim()) return <React.Fragment key={`sp-${i}`}>{' '}</React.Fragment>;
      const delay = index++ * 55;
      // Whitespace must sit outside the inline-block, or the browser collapses it and words run together.
      const trailing = /\s$/.test(word);
      return (
        <React.Fragment key={`${word}-${i}`}>
          <span className="fn-word" style={{ ['--fn-delay' as string]: `${delay}ms` }}>
            <span className="fn-word-inner">{word.trim()}</span>
          </span>
          {trailing ? ' ' : null}
        </React.Fragment>
      );
    });

  const beforeWords = renderWords(before);
  const italicDelay = index++ * 55;
  const afterWords = renderWords(after);
  const strokeColor = color === 'red-pencil' ? 'var(--color-red-pencil)' : 'var(--color-ink-blue)';

  return (
    <Tag
      id={id}
      ref={ref}
      data-in-view={inView || undefined}
      data-immediate={immediate || undefined}
      className={`fn-ink-heading font-serif text-[var(--color-ink)] text-balance ${className}`}
    >
      {beforeWords}
      <span className="fn-word" style={{ ['--fn-delay' as string]: `${italicDelay}ms` }}>
        <em
          className="fn-word-inner relative inline-block italic font-normal"
          style={{ color: strokeColor }}
        >
          {italic.trim()}
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 200 12"
            preserveAspectRatio="none"
            className="fn-ink-underline absolute start-0 -bottom-[0.08em] w-full h-[0.22em] overflow-visible"
          >
            <path
              d={underline}
              pathLength={1}
              stroke={strokeColor}
              strokeWidth={2.4}
              strokeLinecap="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
              style={{ ['--fn-delay' as string]: `${italicDelay + 260}ms` }}
            />
          </svg>
        </em>
      </span>
      {/* Preserve the space that followed the italic word in plain text */}
      {/\s$/.test(italic) ? ' ' : null}
      {afterWords}
    </Tag>
  );
}
