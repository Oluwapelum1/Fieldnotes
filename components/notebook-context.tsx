// components/notebook-context.tsx — Global context for theme (Paper / Night), motion intensity (Full / Calm / Off), currency, plan and billing period
'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { SupportedLocale } from '@/lib/config-schema';
import { currenciesConfig, siteConfig } from '@/lib/config-loader';
import type { CurrencyEntry } from '@/lib/currency';
import { MOTION_STORAGE_KEY, THEME_STORAGE_KEY } from '@/lib/preference-script';

export type NotebookTheme = 'paper' | 'night';
export type MotionIntensity = 'full' | 'calm' | 'off';

interface NotebookContextValue {
  locale: SupportedLocale;
  isRtl: boolean;
  theme: NotebookTheme;
  setTheme: (t: NotebookTheme) => void;
  motion: MotionIntensity;
  setMotion: (m: MotionIntensity) => void;
  currency: CurrencyEntry;
  setCurrencyByCode: (code: string) => void;
  currencies: CurrencyEntry[];
  selectedPlanId: string;
  setSelectedPlanId: (id: string) => void;
  billingPeriod: 'monthly' | 'yearly';
  setBillingPeriod: (p: 'monthly' | 'yearly') => void;
}

const NotebookContext = createContext<NotebookContextValue | null>(null);

const CURRENCY_STORAGE_KEY = 'fieldnotes:currency';

function safeSet(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode, blocked cookies). Preferences then last for this page view only.
  }
}

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function NotebookProvider({
  locale,
  initialMotion,
  children,
}: {
  locale: SupportedLocale;
  initialMotion?: MotionIntensity;
  children?: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<NotebookTheme>(siteConfig.defaultTheme);
  const [motion, setMotionState] = useState<MotionIntensity>(
    initialMotion ?? siteConfig.defaultMotion
  );
  const [currencyCode, setCurrencyCode] = useState<string>(currenciesConfig.baseCurrency);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('team');
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');

  // Adopt what the pre-paint script already applied to <html> (saved choice or OS preference).
  useEffect(() => {
    const root = document.documentElement;
    const appliedTheme = root.getAttribute('data-theme');
    if (appliedTheme === 'paper' || appliedTheme === 'night') setThemeState(appliedTheme);
    if (!initialMotion) {
      const appliedMotion = root.getAttribute('data-motion');
      if (appliedMotion === 'full' || appliedMotion === 'calm' || appliedMotion === 'off') {
        setMotionState(appliedMotion);
      }
    }
    const savedCurrency = safeGet(CURRENCY_STORAGE_KEY);
    if (savedCurrency && currenciesConfig.currencies.some((c) => c.code === savedCurrency)) {
      setCurrencyCode(savedCurrency);
    }
  }, [initialMotion]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme === 'night' ? 'dark' : 'light';
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-motion', motion);
  }, [motion]);

  // Pointer spotlight on the graph paper (desktop, Full motion only)
  useEffect(() => {
    if (motion !== 'full') return;
    if (window.matchMedia?.('(pointer: coarse)').matches) return;
    const root = document.documentElement;
    let frame = 0;
    let x = -999;
    let y = -999;
    const flush = () => {
      frame = 0;
      root.style.setProperty('--spotlight-x', `${x}px`);
      root.style.setProperty('--spotlight-y', `${y}px`);
    };
    const handleMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(flush);
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [motion]);

  const setTheme = useCallback((t: NotebookTheme) => {
    const root = document.documentElement;
    // Briefly disable transitions so the whole page swaps palette in one frame.
    root.classList.add('fn-theme-switching');
    setThemeState(t);
    root.setAttribute('data-theme', t);
    root.style.colorScheme = t === 'night' ? 'dark' : 'light';
    safeSet(THEME_STORAGE_KEY, t);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => root.classList.remove('fn-theme-switching'))
    );
  }, []);

  const setMotion = useCallback((m: MotionIntensity) => {
    setMotionState(m);
    document.documentElement.setAttribute('data-motion-override', 'true');
    safeSet(MOTION_STORAGE_KEY, m);
  }, []);

  const setCurrencyByCode = useCallback((code: string) => {
    setCurrencyCode(code);
    safeSet(CURRENCY_STORAGE_KEY, code);
  }, []);

  const currency =
    currenciesConfig.currencies.find((c) => c.code === currencyCode) ??
    currenciesConfig.currencies[0];

  const value = useMemo<NotebookContextValue>(
    () => ({
      locale,
      isRtl: locale === 'ar',
      theme,
      setTheme,
      motion,
      setMotion,
      currency,
      setCurrencyByCode,
      currencies: currenciesConfig.currencies,
      selectedPlanId,
      setSelectedPlanId,
      billingPeriod,
      setBillingPeriod,
    }),
    [locale, theme, setTheme, motion, setMotion, currency, setCurrencyByCode, selectedPlanId, billingPeriod]
  );

  return (
    <NotebookContext.Provider value={value}>
      <div className="min-h-screen flex flex-col text-[var(--color-ink)] relative">
        <div className="relative z-10 flex-1 flex flex-col">{children}</div>
      </div>
    </NotebookContext.Provider>
  );
}

const FALLBACK_CONTEXT: NotebookContextValue = {
  locale: 'en',
  isRtl: false,
  theme: 'paper',
  setTheme: () => {},
  motion: 'full',
  setMotion: () => {},
  currency: currenciesConfig.currencies[0],
  setCurrencyByCode: () => {},
  currencies: currenciesConfig.currencies,
  selectedPlanId: 'team',
  setSelectedPlanId: () => {},
  billingPeriod: 'monthly',
  setBillingPeriod: () => {},
};

export function useNotebook(): NotebookContextValue {
  return useContext(NotebookContext) ?? FALLBACK_CONTEXT;
}
