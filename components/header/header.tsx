// components/header/header.tsx — 64px notebook header: scroll-spy nav with a hand-drawn active underline,
// a compact Settings popover (language · theme · motion), an animated theme toggle, a scroll bookmark
// along the 72px margin rule, and an accessible mobile sheet.
'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import type { Messages } from '@/lib/config-loader';
import type { SupportedLocale } from '@/lib/config-schema';
import { LOCALE_METADATA, SUPPORTED_LOCALES } from '@/lib/i18n';
import { useNotebook, type MotionIntensity, type NotebookTheme } from '../notebook-context';
import { useUi } from '../ui-messages-context';
import { FieldnotesLogo } from './fieldnotes-logo';

export interface HeaderProps {
  productName: string;
  messages: Messages['header'];
  skipToContentLabel: string;
  /** On sub-pages, section links point back to the landing page. */
  onLandingPage?: boolean;
}

const NAV_SECTIONS = [
  { id: 'demo', key: 'navDemo' },
  { id: 'limits', key: 'navLimits' },
  { id: 'data', key: 'navData' },
  { id: 'pricing', key: 'navPricing' },
  { id: 'changelog', key: 'navChangelog' },
] as const;

/** Swap the locale segment of the current URL, keeping the sub-page and #hash. */
export function localizedHref(nextLocale: SupportedLocale): string {
  if (typeof window === 'undefined') return `/${nextLocale}/`;
  const parts = window.location.pathname.split('/').filter(Boolean);
  if (parts.length > 0 && (SUPPORTED_LOCALES as string[]).includes(parts[0])) parts.shift();
  const rest = parts.join('/');
  return `/${nextLocale}/${rest ? `${rest}/` : ''}${window.location.hash}`;
}

function ThemeIcon({ theme }: { theme: NotebookTheme }) {
  const night = theme === 'night';
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true" className="overflow-visible">
      <g
        style={{
          transformOrigin: '12px 12px',
          transform: night ? 'rotate(-40deg) scale(0.6)' : 'none',
          opacity: night ? 0 : 1,
          transition: 'transform 420ms var(--ease-out-quint), opacity 240ms ease',
        }}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
      </g>
      <path
        d="M19.5 14.6A7.6 7.6 0 0 1 9.4 4.5a7.6 7.6 0 1 0 10.1 10.1Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        style={{
          transformOrigin: '12px 12px',
          transform: night ? 'none' : 'rotate(40deg) scale(0.6)',
          opacity: night ? 1 : 0,
          transition: 'transform 420ms var(--ease-out-quint), opacity 240ms ease',
        }}
      />
    </svg>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-flow-col auto-cols-fr gap-0.5 p-0.5 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-page)]">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`px-2.5 py-1.5 rounded-[2px] font-mono text-xs transition-colors ${
              active
                ? 'bg-[var(--color-ink-blue)] text-[var(--color-card)] font-medium'
                : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function Header({
  productName,
  messages,
  skipToContentLabel,
  onLandingPage = true,
}: HeaderProps) {
  const { locale, isRtl, theme, setTheme, motion, setMotion } = useNotebook();
  const ui = useUi();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const mobileProgressRef = useRef<HTMLDivElement | null>(null);
  const settingsRef = useRef<HTMLDivElement | null>(null);
  const settingsButtonRef = useRef<HTMLButtonElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const settingsId = useId();
  const sheetId = useId();

  // Scroll progress (transform only, rAF-throttled) + header background state
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY || 0;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleY(${fraction})`;
      if (mobileProgressRef.current) mobileProgressRef.current.style.transform = `scaleX(${fraction})`;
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

  // Scroll-spy: which nav section is under the reading line
  useEffect(() => {
    if (!onLandingPage || typeof IntersectionObserver === 'undefined') return;
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top);
          else visible.delete(e.target.id);
        }
        const ordered = NAV_SECTIONS.map((s) => s.id).filter((id) => visible.has(id));
        setActiveSection(ordered[0] ?? null);
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    for (const s of NAV_SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [onLandingPage]);

  // Close the settings popover on outside click / Escape
  useEffect(() => {
    if (!settingsOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!settingsRef.current?.contains(e.target as Node)) setSettingsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSettingsOpen(false);
        settingsButtonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [settingsOpen]);

  // Mobile sheet: lock scroll, Escape to close, keep focus inside, restore focus on close
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const sheet = sheetRef.current;
    sheet?.querySelector<HTMLElement>('a, button, select')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !sheet) return;
      const focusables = Array.from(
        sheet.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), select')
      );
      const candidates = [menuButtonRef.current, ...focusables].filter(Boolean) as HTMLElement[];
      const first = candidates[0];
      const last = candidates[candidates.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const closeOnDesktop = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener('resize', closeOnDesktop);
    const menuButton = menuButtonRef.current;
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', closeOnDesktop);
      menuButton?.focus();
    };
  }, [mobileMenuOpen]);

  const changeLocale = useCallback((next: string) => {
    window.location.href = localizedHref(next as SupportedLocale);
  }, []);

  const sectionHref = (id: string) => (onLandingPage ? `#${id}` : `/${locale}/#${id}`);
  const ctaHref = onLandingPage ? '#start-free-cta' : `/${locale}/#start-free-cta`;
  const themeOptions: Array<{ value: NotebookTheme; label: string }> = [
    { value: 'paper', label: messages.themePaper },
    { value: 'night', label: messages.themeNight },
  ];
  const motionOptions: Array<{ value: MotionIntensity; label: string }> = [
    { value: 'full', label: messages.motionFull },
    { value: 'calm', label: messages.motionCalm },
    { value: 'off', label: messages.motionOff },
  ];

  const languageSelect = (id: string) => (
    <select
      id={id}
      value={locale}
      onChange={(e) => changeLocale(e.target.value)}
      className="w-full px-2.5 py-2 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-page)] font-mono text-xs text-[var(--color-ink)]"
    >
      {SUPPORTED_LOCALES.map((loc) => (
        <option key={loc} value={loc} lang={LOCALE_METADATA[loc].langTag}>
          {LOCALE_METADATA[loc].nativeLabel}
        </option>
      ))}
    </select>
  );

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-[2px] focus:bg-[var(--color-ink-blue)] focus:text-[var(--color-card)] focus:font-mono focus:text-xs"
      >
        {skipToContentLabel}
      </a>

      {/* Desktop margin rule 72px from the start edge, with an ink bookmark that fills as you read */}
      <div
        aria-hidden="true"
        className={`hidden lg:block fixed top-0 bottom-0 w-px bg-[color-mix(in_srgb,var(--color-ink-blue)_22%,transparent)] pointer-events-none z-20 ${
          isRtl ? 'right-[72px]' : 'left-[72px]'
        }`}
      >
        <div
          ref={progressRef}
          className="absolute inset-x-[-0.5px] top-0 h-full w-[2px] origin-top bg-[var(--color-ink-blue)]"
          style={{ transform: 'scaleY(0)' }}
        />
      </div>

      <div aria-hidden="true" className="lg:hidden fixed top-0 inset-x-0 h-[2px] z-50 pointer-events-none">
        <div
          ref={mobileProgressRef}
          className={`h-full w-full bg-[var(--color-ink-blue)] ${isRtl ? 'origin-right' : 'origin-left'}`}
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <header
        className={`sticky top-0 z-40 h-16 transition-[background-color,border-color,box-shadow] duration-200 border-b ${
          scrolled || mobileMenuOpen
            ? 'bg-[color-mix(in_srgb,var(--color-page)_88%,transparent)] backdrop-blur-md border-[var(--color-border-warm)]'
            : 'bg-transparent border-transparent'
        }`}
      >
        <div className="max-w-[var(--container-max)] mx-auto h-full px-[var(--side-margin)] flex items-center justify-between gap-4">
          <Link href={`/${locale}/`} aria-label={productName} className="rounded-[2px] shrink-0">
            <FieldnotesLogo productName={productName} />
          </Link>

          <nav aria-label={messages.openMenu} className="hidden md:flex items-center gap-1 font-sans text-sm">
            {NAV_SECTIONS.map((s) => {
              const active = activeSection === s.id;
              return (
                <a
                  key={s.id}
                  href={sectionHref(s.id)}
                  aria-current={active ? 'location' : undefined}
                  className={`relative px-2.5 py-1.5 rounded-[2px] transition-colors ${
                    active ? 'text-[var(--color-ink)]' : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {messages[s.key]}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 60 6"
                    preserveAspectRatio="none"
                    className="absolute inset-x-2 -bottom-0.5 h-[5px] w-[calc(100%-1rem)] overflow-visible origin-left rtl:origin-right"
                    style={{
                      transform: active ? 'scaleX(1)' : 'scaleX(0)',
                      opacity: active ? 1 : 0,
                      transition: 'transform 420ms var(--ease-ink), opacity 200ms ease',
                    }}
                  >
                    <path
                      d="M1 3.6C14 1.6 30 4.6 59 2.2"
                      stroke="var(--color-ink-blue)"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      fill="none"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </a>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme(theme === 'paper' ? 'night' : 'paper')}
              aria-label={theme === 'paper' ? messages.themeNight : messages.themePaper}
              title={theme === 'paper' ? messages.themeNight : messages.themePaper}
              className="fn-press grid place-items-center w-9 h-9 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-card)] text-[var(--color-ink)] hover:border-[var(--color-ink-blue)] hover:text-[var(--color-ink-blue)]"
            >
              <ThemeIcon theme={theme} />
            </button>

            <div ref={settingsRef} className="relative">
              <button
                ref={settingsButtonRef}
                type="button"
                aria-expanded={settingsOpen}
                aria-controls={settingsId}
                aria-haspopup="dialog"
                onClick={() => setSettingsOpen((v) => !v)}
                className={`fn-press inline-flex items-center gap-1.5 h-9 px-3 rounded-[3px] border font-mono text-xs transition-colors ${
                  settingsOpen
                    ? 'border-[var(--color-ink-blue)] text-[var(--color-ink-blue)] bg-[var(--color-ink-blue-soft)]'
                    : 'border-[var(--color-border-warm)] bg-[var(--color-card)] text-[var(--color-ink)] hover:border-[var(--color-ink-blue)]'
                }`}
              >
                <span className="uppercase">{locale}</span>
                <span aria-hidden="true" className="text-[var(--color-ink-muted)]">·</span>
                <span>{ui.header.settings}</span>
                <svg viewBox="0 0 10 6" width="9" height="6" aria-hidden="true" style={{ transform: settingsOpen ? 'rotate(180deg)' : 'none', transition: 'transform 200ms ease' }}>
                  <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />
                </svg>
              </button>

              {settingsOpen && (
                <div
                  id={settingsId}
                  role="dialog"
                  aria-label={ui.header.settingsLabel}
                  className={`fn-pop-in absolute top-[calc(100%+8px)] ${isRtl ? 'left-0' : 'right-0'} w-72 p-4 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-card-elevated)] shadow-[var(--shadow-popover)] space-y-4`}
                >
                  <div className="space-y-1.5">
                    <label htmlFor={`${settingsId}-lang`} className="block font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                      {messages.languageLabel}
                    </label>
                    {languageSelect(`${settingsId}-lang`)}
                  </div>
                  <div className="space-y-1.5">
                    <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">{ui.header.themeLabel}</span>
                    <Segmented label={ui.header.themeLabel} value={theme} options={themeOptions} onChange={setTheme} />
                  </div>
                  <div className="space-y-1.5">
                    <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">{messages.motionLabel}</span>
                    <Segmented label={messages.motionLabel} value={motion} options={motionOptions} onChange={setMotion} />
                  </div>
                </div>
              )}
            </div>

            <a
              href={ctaHref}
              className="fn-press inline-flex items-center h-9 px-4 rounded-[3px] bg-[var(--color-ink-blue)] text-[var(--color-card)] font-sans text-sm font-medium hover:opacity-95"
            >
              {messages.startFree}
            </a>
          </div>

          {/* Mobile: theme toggle + menu icon */}
          <div className="md:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTheme(theme === 'paper' ? 'night' : 'paper')}
              aria-label={theme === 'paper' ? messages.themeNight : messages.themePaper}
              className="grid place-items-center w-10 h-10 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-card)] text-[var(--color-ink)]"
            >
              <ThemeIcon theme={theme} />
            </button>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-controls={sheetId}
              aria-label={mobileMenuOpen ? messages.closeMenu : messages.openMenu}
              className="grid place-items-center w-10 h-10 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-card)] text-[var(--color-ink)]"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
                <path
                  d={mobileMenuOpen ? 'M6 6l12 12' : 'M4 7.5c5-.6 11 .5 16-.3'}
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  style={{ transition: 'd 240ms var(--ease-out-quint)' }}
                />
                <path
                  d={mobileMenuOpen ? 'M18 6L6 18' : 'M4 16.5c4.6.5 10.4-.6 16 .2'}
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  style={{ transition: 'd 240ms var(--ease-out-quint)' }}
                />
              </svg>
            </button>
          </div>
        </div>

      </header>

      {/* Rendered outside <header>: its backdrop-filter would otherwise trap position:fixed children */}
      {mobileMenuOpen && (
        <div
          id={sheetId}
          ref={sheetRef}
          className="md:hidden fixed inset-x-0 top-16 bottom-0 z-[45] overflow-y-auto bg-[var(--color-page)] px-[var(--side-margin)] py-6 flex flex-col justify-between gap-8 border-t border-[var(--color-border-warm)]"
        >
          <nav aria-label={messages.openMenu} className="flex flex-col">
            {NAV_SECTIONS.map((s, i) => (
              <a
                key={s.id}
                href={sectionHref(s.id)}
                onClick={() => setMobileMenuOpen(false)}
                className="fn-reveal flex items-baseline gap-4 py-3 border-b border-dashed border-[var(--color-border-warm)] font-serif text-3xl text-[var(--color-ink)]"
                data-in-view
                style={{ ['--fn-delay' as string]: `${i * 40}ms` }}
              >
                <span className="font-mono text-xs text-[var(--color-ink-blue)]">0{i + 1}</span>
                {messages[s.key]}
              </a>
            ))}
          </nav>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor={`${sheetId}-lang`} className="block font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">
                {messages.languageLabel}
              </label>
              {languageSelect(`${sheetId}-lang`)}
            </div>
            <div className="space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">{messages.motionLabel}</span>
              <Segmented label={messages.motionLabel} value={motion} options={motionOptions} onChange={setMotion} />
            </div>
            <a
              href={ctaHref}
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center py-3.5 rounded-[3px] bg-[var(--color-ink-blue)] text-[var(--color-card)] font-sans text-base font-medium"
            >
              {messages.startFree}
            </a>
          </div>
        </div>
      )}
    </>
  );
}
