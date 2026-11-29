// components/hero/hero-section.tsx — Hero: inked headline, subline, CTAs, and the live scripted DemoWorkspace (Part 4.3)
'use client';

import React from 'react';
import type { Scenario } from '@/lib/config-schema';
import type { Messages } from '@/lib/config-loader';
import { InkHeading } from '../motion/ink-heading';
import { Reveal } from '../motion/reveal';
import { AnnotationMark } from '../annotations/annotation-mark';
import { useNotebook } from '../notebook-context';
import { useUi } from '../ui-messages-context';
import { DemoWorkspace } from './demo-workspace';

export interface HeroSectionProps {
  scenarios: Scenario[];
  messages: Messages['hero'];
  sampleLabel: string;
  showScriptedTag: boolean;
  allowCustomInput: boolean;
}

export function HeroSection({
  scenarios,
  messages,
  sampleLabel,
  showScriptedTag,
  allowCustomInput,
}: HeroSectionProps) {
  const { isRtl } = useNotebook();
  const ui = useUi();

  return (
    <section
      id="demo"
      aria-labelledby="hero-headline"
      className="relative pt-10 pb-20 sm:pt-16 sm:pb-28 px-[var(--side-margin)] max-w-[var(--container-max)] mx-auto"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-8 items-end mb-10 sm:mb-14">
        <div className="lg:col-span-9">
          <InkHeading
            as="h1"
            id="hero-headline"
            immediate
            seed={23}
            before={messages.headlineBefore}
            italic={messages.headlineItalic}
            after={messages.headlineAfter}
            className="text-[length:var(--text-display)] leading-[1.02] tracking-[-0.02em]"
          />

          <Reveal delay={420}>
            <p className="mt-6 sm:mt-8 max-w-xl font-sans text-lg sm:text-xl text-[var(--color-ink-muted)] leading-relaxed">
              {messages.subline}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a
                href="#start-free-cta"
                className="fn-press group inline-flex items-center gap-2 px-6 py-3 rounded-[3px] bg-[var(--color-ink-blue)] text-[var(--color-card)] font-sans text-base font-medium shadow-[0_10px_24px_-14px_var(--color-ink-blue)] hover:opacity-95"
              >
                {messages.primaryCta}
                <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5">→</span>
              </a>
              <a
                href="#limits"
                className="inline-flex items-center gap-1.5 font-mono text-sm text-[var(--color-ink-blue)] underline decoration-dotted underline-offset-[6px] hover:decoration-solid"
              >
                <span>{messages.secondaryLink}</span>
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </Reveal>
        </div>

        {/* Margin note pointing down into the workspace (desktop only, decorative) */}
        <div aria-hidden="true" className="hidden lg:flex lg:col-span-3 flex-col items-end gap-1 pb-2 text-[var(--color-ink-blue)]">
          <span className="font-mono text-xs -rotate-2">{ui.hero.scrollHint}</span>
          <AnnotationMark kind="arrow" seed={41} width={70} height={58} color="ink-blue" flipRtl={!isRtl} />
        </div>
      </div>

      <DemoWorkspace
        scenarios={scenarios}
        messages={messages}
        sampleLabel={sampleLabel}
        showScriptedTag={showScriptedTag}
        allowCustomInput={allowCustomInput}
      />
    </section>
  );
}
