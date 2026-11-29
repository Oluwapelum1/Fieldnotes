// components/cta/cta-section.tsx — Final signup card: plan + billing synced with Pricing, inline validation,
// unticked consent, honeypot, real POST with timeout/retry, honest demo mode, and a paper-plane send (Part 4.12)
'use client';

import React, { useRef, useState } from 'react';
import type { PricingConfig } from '@/lib/config-schema';
import type { Messages } from '@/lib/config-loader';
import { computePlanPricing } from '@/lib/pricing';
import { useNotebook } from '../notebook-context';
import { AnnotationMark } from '../annotations/annotation-mark';
import { InkHeading } from '../motion/ink-heading';
import { Reveal } from '../motion/reveal';
import { fill, useUi } from '../ui-messages-context';

export interface CtaSectionProps {
  messages: Messages['cta'];
  formEndpoint: string;
  contactEmail: string;
  pricingConfig: PricingConfig;
}

type CtaFormState = 'idle' | 'invalid' | 'sending' | 'success' | 'demo' | 'error';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SUBMIT_TIMEOUT_MS = 10000;

export function CtaSection({ messages, formEndpoint, contactEmail, pricingConfig }: CtaSectionProps) {
  const { isRtl, locale, currency, selectedPlanId, setSelectedPlanId, billingPeriod, setBillingPeriod } = useNotebook();
  const ui = useUi();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false); // Unticked by default
  const [honeypot, setHoneypot] = useState('');
  const [formState, setFormState] = useState<CtaFormState>('idle');
  const emailRef = useRef<HTMLInputElement | null>(null);

  const selectedPlan = pricingConfig.plans.find((p) => p.id === selectedPlanId) ?? pricingConfig.plans[0];
  const isValid = (val: string) => EMAIL_REGEX.test(val.trim());

  const handleBlur = () => {
    if (email.trim().length > 0 && !isValid(email)) setFormState('invalid');
    else if (formState === 'invalid') setFormState('idle');
  };

  const submit = async () => {
    // Bots fill the hidden field: pretend success, send nothing.
    if (honeypot.trim().length > 0) {
      setFormState('success');
      return;
    }
    if (!isValid(email)) {
      setFormState('invalid');
      emailRef.current?.focus();
      return;
    }
    if (!formEndpoint) {
      // Demo mode — be explicit that nothing left the browser.
      setFormState('demo');
      return;
    }

    setFormState('sending');
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);
    try {
      const res = await fetch(formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          plan: selectedPlan?.id,
          billingPeriod,
          marketingConsent: consent,
          locale,
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setFormState('success');
    } catch {
      setFormState('error');
    } finally {
      window.clearTimeout(timer);
    }
  };

  const reset = () => {
    setFormState('idle');
    setEmail('');
    window.setTimeout(() => emailRef.current?.focus(), 0);
  };

  const showError = formState === 'invalid' || formState === 'error';
  const errorText = formState === 'invalid' ? messages.errorInvalidEmail : messages.errorServer;
  const done = formState === 'success' || formState === 'demo';

  return (
    <section
      id="start-free-cta"
      aria-labelledby="final-cta-heading"
      className="py-16 sm:py-24 border-t border-[var(--color-border-warm)] max-w-[var(--container-max)] mx-auto px-[var(--side-margin)]"
    >
      <Reveal className="relative max-w-3xl mx-auto">
        {/* Tape strips holding the dispatch card to the page */}
        <span aria-hidden="true" className="hidden sm:block absolute -top-3 start-10 w-20 h-6 bg-[var(--color-tape)] -rotate-3 z-10 border border-[color-mix(in_srgb,var(--color-border-warm)_50%,transparent)]" />
        <span aria-hidden="true" className="hidden sm:block absolute -top-3 end-12 w-20 h-6 bg-[var(--color-tape)] rotate-2 z-10 border border-[color-mix(in_srgb,var(--color-border-warm)_50%,transparent)]" />

        <div className="fn-paper-grain p-6 sm:p-10 rounded-[3px] border-2 border-[var(--color-ink-blue)] bg-[var(--color-card)] shadow-[var(--shadow-card)]">
          <InkHeading
            id="final-cta-heading"
            seed={89}
            before={messages.headlineBefore}
            italic={messages.headlineItalic}
            after={messages.headlineAfter}
            className="text-[length:var(--text-h1)] leading-[var(--leading-h1)]"
          />

          {/* Plan + billing, kept in sync with the Pricing section */}
          <div className="mt-6 pt-4 border-t border-dashed border-[var(--color-border-warm)] flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
            <div role="radiogroup" aria-label={ui.cta.planLabel} className="flex flex-wrap items-center gap-1.5">
              <span aria-hidden="true" className="text-[var(--color-ink-muted)] me-1">{ui.cta.planLabel}:</span>
              {pricingConfig.plans.map((plan) => {
                const active = selectedPlan?.id === plan.id;
                const price = computePlanPricing({
                  monthlyPriceInBase: plan.monthlyPricePerUser,
                  yearlyDiscountPercent: pricingConfig.yearlyDiscountPercent,
                  currency,
                  locale,
                });
                const shown = billingPeriod === 'yearly' ? price.formattedEffectiveMonthly : price.formattedMonthly;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedPlanId(plan.id)}
                    disabled={done}
                    className={`fn-press px-2.5 py-1.5 rounded-[3px] border transition-colors disabled:opacity-60 ${
                      active
                        ? 'border-[var(--color-ink-blue)] bg-[var(--color-ink-blue)] text-[var(--color-card)] font-semibold'
                        : 'border-[var(--color-border-warm)] bg-[var(--color-page)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {plan.name} <span className="opacity-80">({shown})</span>
                  </button>
                );
              })}
            </div>
            <div role="radiogroup" aria-label={ui.cta.billingLabel} className="inline-flex p-0.5 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-page)]">
              {(['monthly', 'yearly'] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  role="radio"
                  aria-checked={billingPeriod === period}
                  disabled={done}
                  onClick={() => setBillingPeriod(period)}
                  className={`px-2.5 py-1 rounded-[2px] transition-colors disabled:opacity-60 ${
                    billingPeriod === period
                      ? 'bg-[var(--color-card)] text-[var(--color-ink-blue)] font-semibold shadow-[0_1px_0_var(--color-border-warm)]'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {period === 'monthly'
                    ? ui.cta.billingMonthly
                    : fill(ui.cta.billingYearly, { discount: pricingConfig.yearlyDiscountPercent })}
                </button>
              ))}
            </div>
          </div>

          {done ? (
            <div
              role="status"
              aria-live="polite"
              className={`mt-6 p-4 rounded-[3px] border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                formState === 'demo'
                  ? 'border-[var(--color-red-pencil)] bg-[var(--color-red-pencil-soft)]'
                  : 'border-[var(--color-green-pen)] bg-[var(--color-green-pen-soft)]'
              }`}
            >
              <div className="flex items-start gap-4">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={formState === 'demo' ? 'var(--color-red-pencil)' : 'var(--color-green-pen)'}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="fn-plane shrink-0 rtl:-scale-x-100"
                >
                  <path d="M22 2L11 13" />
                  <path d="M22 2L15 22L11 13L2 9L22 2Z" />
                </svg>
                <div className="space-y-1 font-sans text-sm text-[var(--color-ink)] leading-relaxed">
                  {formState === 'demo' ? (
                    <p className="font-medium">{ui.cta.demoMode}</p>
                  ) : (
                    <p>{messages.successMessage.replace('{email}', contactEmail)}</p>
                  )}
                  <p className="font-mono text-xs text-[var(--color-ink-muted)]">
                    {fill(ui.cta.successPlan, { plan: selectedPlan?.name ?? '' })}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={reset}
                className="fn-press shrink-0 px-3 py-1.5 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-card)] font-mono text-xs text-[var(--color-ink)]"
              >
                {ui.cta.reset}
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
              noValidate
              className="mt-6 space-y-4"
            >
              {/* Honeypot: hidden from people and assistive tech */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="cta-hp-field">{messages.honeypotLabel}</label>
                <input
                  id="cta-hp-field"
                  name="company_website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
                <div className="flex-1">
                  <label htmlFor="cta-email-input" className="block font-mono text-xs text-[var(--color-ink)] font-medium mb-1.5">
                    {messages.emailLabel}
                  </label>
                  <input
                    ref={emailRef}
                    id="cta-email-input"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    spellCheck={false}
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (formState === 'invalid' && isValid(e.target.value)) setFormState('idle');
                    }}
                    onBlur={handleBlur}
                    placeholder={messages.emailPlaceholder}
                    aria-invalid={showError}
                    aria-describedby={showError ? 'cta-error' : 'cta-note'}
                    className="w-full px-3.5 py-3 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-page)] font-sans text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] aria-[invalid=true]:border-[var(--color-red-pencil)]"
                  />
                </div>

                <div className="relative flex items-center gap-2">
                  <div aria-hidden="true" className="hidden md:block">
                    <AnnotationMark kind="arrow" seed={912} width={46} height={24} color="ink-blue" flipRtl={isRtl} />
                  </div>
                  <button
                    type="submit"
                    disabled={formState === 'sending'}
                    aria-busy={formState === 'sending'}
                    className="fn-press w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[3px] bg-[var(--color-ink-blue)] text-[var(--color-card)] font-sans text-base font-medium hover:opacity-95 disabled:opacity-70"
                  >
                    {formState === 'sending' && (
                      <span aria-hidden="true" className="inline-block w-3.5 h-3.5 rounded-full border-2 border-current border-e-transparent animate-spin" />
                    )}
                    {formState === 'sending' ? messages.sending : messages.submitButton}
                  </button>
                </div>
              </div>

              {showError && (
                <div
                  id="cta-error"
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-[3px] bg-[var(--color-red-pencil-soft)] border border-[var(--color-red-pencil)] font-mono text-xs text-[var(--color-red-pencil)]"
                >
                  <span>{errorText}</span>
                  {formState === 'error' && (
                    <button type="button" onClick={() => void submit()} className="underline underline-offset-4 font-semibold">
                      {messages.retryButton}
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-start gap-2 font-sans text-sm text-[var(--color-ink-muted)]">
                  <input
                    type="checkbox"
                    name="marketing_consent"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-[var(--color-ink-blue)]"
                  />
                  <span>{messages.consentLabel}</span>
                </label>
                <span id="cta-note" className="font-mono text-xs text-[var(--color-ink-muted)]">
                  {messages.noCardNeeded}
                </span>
              </div>
            </form>
          )}
        </div>
      </Reveal>
    </section>
  );
}
