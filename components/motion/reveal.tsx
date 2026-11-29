// components/motion/reveal.tsx — Fade-and-rise on first view. Content stays visible without JS or with Motion: Off.
'use client';

import React from 'react';
import { useInView } from './use-in-view';

export function Reveal({
  children,
  delay = 0,
  className = '',
  as: Tag = 'div',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'li' | 'article' | 'section';
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.12 });
  return (
    <Tag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      data-in-view={inView || undefined}
      className={`fn-reveal ${className}`}
      style={{ ['--fn-delay' as string]: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
