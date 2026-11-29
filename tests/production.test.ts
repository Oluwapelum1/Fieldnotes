// tests/production.test.ts — Guards for the production-readiness work: locale parity, honest fallbacks,
// SEO URLs, launch checks, and the motion heading's text fidelity.
import { describe, expect, it } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import en from '../messages/en.json';
import es from '../messages/es.json';
import de from '../messages/de.json';
import ar from '../messages/ar.json';
import ja from '../messages/ja.json';
import { buildReportHref } from '../components/limits/limits-section';
import { runStructureOnlyPass, HONEST_CUSTOM_INPUT_NOTICE, MAX_CUSTOM_INPUT_CHARS } from '../lib/demo-engine/structure-only';
import { absoluteUrl, buildPageMetadata, buildJsonLd } from '../lib/seo';
import { buildSecurityTxt, findLaunchBlockers } from '../scripts/prepare-launch';
import { SiteConfigSchema } from '../lib/config-schema';
import siteRaw from '../config/site.json';
import { InkHeading } from '../components/motion/ink-heading';
import { buildPreferenceScript } from '../lib/preference-script';
import { localizedHref } from '../components/header/header';
import { EMAIL_REGEX } from '../components/cta/cta-section';

const flatKeys = (obj: object, prefix = ''): string[] =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v) ? flatKeys(v as object, `${prefix}${k}.`) : [`${prefix}${k}`]
  );

describe('Localization parity', () => {
  const enKeys = flatKeys(en).sort();
  it.each([
    ['es', es],
    ['de', de],
    ['ar', ar],
    ['ja', ja],
  ])('%s has exactly the same message keys as en', (_locale, messages) => {
    expect(flatKeys(messages).sort()).toEqual(enKeys);
  });

  it('keeps every {placeholder} token in translations', () => {
    const tokens = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
    const enMap = new Map<string, unknown>();
    const walk = (o: Record<string, unknown>, p = '', into = enMap) => {
      for (const [k, v] of Object.entries(o)) {
        if (v && typeof v === 'object') walk(v as Record<string, unknown>, `${p}${k}.`, into);
        else into.set(`${p}${k}`, v);
      }
    };
    walk(en as Record<string, unknown>);
    for (const other of [es, de, ar, ja]) {
      const m = new Map<string, unknown>();
      walk(other as Record<string, unknown>, '', m);
      for (const [key, value] of enMap) {
        if (typeof value === 'string') expect(tokens(String(m.get(key))), key).toBe(tokens(value));
      }
    }
  });
});

describe('Honest fallbacks', () => {
  it('adds the visitor note to a mailto report link and leaves other URLs alone', () => {
    expect(buildReportHref('mailto:a@b.co?subject=Limit', 'PDF tables break')).toBe(
      'mailto:a@b.co?subject=Limit&body=PDF%20tables%20break'
    );
    expect(buildReportHref('mailto:a@b.co', 'x y')).toBe('mailto:a@b.co?body=x%20y');
    expect(buildReportHref('https://forms.example/report', 'note')).toBe('https://forms.example/report');
    expect(buildReportHref('mailto:a@b.co', '   ')).toBe('mailto:a@b.co');
  });

  it('localizes the structure-only notice and still defaults to the English honesty text', () => {
    expect(runStructureOnlyPass('a\nb').honestNotice).toBe(HONEST_CUSTOM_INPUT_NOTICE);
    const res = runStructureOnlyPass('uno\ndos\ntres', es.ui.structure);
    expect(res.honestNotice).toBe(es.ui.structure.notice);
    expect(res.placeholderSteps[0].detail).toContain('3');
    expect(res.placeholderSteps[1].detail).toContain('3');
  });

  it('caps very large pastes so the main thread never stalls', () => {
    const huge = 'word '.repeat(MAX_CUSTOM_INPUT_CHARS);
    const res = runStructureOnlyPass(huge);
    expect(res.charCount).toBeLessThanOrEqual(MAX_CUSTOM_INPUT_CHARS);
  });

  it('validates signup emails strictly enough to catch typos', () => {
    expect(EMAIL_REGEX.test('ana@company.io')).toBe(true);
    expect(EMAIL_REGEX.test('ana@company')).toBe(false);
    expect(EMAIL_REGEX.test('ana company@x.io')).toBe(false);
    expect(EMAIL_REGEX.test('ana@company.c')).toBe(false);
  });
});

describe('SEO', () => {
  it('builds trailing-slash absolute URLs per locale', () => {
    expect(absoluteUrl('en')).toBe(`${siteRaw.siteUrl}/en/`);
    expect(absoluteUrl('ja', '/privacy/')).toBe(`${siteRaw.siteUrl}/ja/privacy/`);
  });

  it('emits canonical + hreflang alternates for all five locales plus x-default', () => {
    const meta = buildPageMetadata({ locale: 'de', path: 'changelog' });
    expect(meta.alternates?.canonical).toBe(`${siteRaw.siteUrl}/de/changelog/`);
    const langs = meta.alternates?.languages as Record<string, string>;
    expect(Object.keys(langs).sort()).toEqual(['ar-SA', 'de-DE', 'en-US', 'es-ES', 'ja-JP', 'x-default']);
  });

  it('escapes "<" in JSON-LD so it cannot break out of its script tag', () => {
    expect(buildJsonLd('en')).not.toMatch(/</);
  });
});

describe('Launch checks', () => {
  const site = SiteConfigSchema.parse(siteRaw);

  it('writes an RFC 9116 security.txt with an expiry one year after lastUpdated', () => {
    const txt = buildSecurityTxt(site);
    expect(txt).toContain(`Contact: mailto:${site.securityContactEmail}`);
    const year = Number(site.lastUpdated.slice(0, 4)) + 1;
    expect(txt).toContain(`Expires: ${year}-`);
    expect(txt).toContain(`Canonical: ${site.siteUrl}/.well-known/security.txt`);
  });

  it('flags placeholder settings and passes once real values are supplied', () => {
    expect(findLaunchBlockers(site).length).toBeGreaterThan(0);
    const real = {
      ...site,
      siteUrl: 'https://fieldnotes.app',
      contactEmail: 'hello@fieldnotes.app',
      securityContactEmail: 'security@fieldnotes.app',
      reportLimitationUrl: 'mailto:hello@fieldnotes.app',
      requestDeletionUrl: 'mailto:privacy@fieldnotes.app',
      exportDataUrl: 'mailto:privacy@fieldnotes.app',
      formEndpoint: 'https://api.fieldnotes.app/signup',
    };
    expect(findLaunchBlockers(real)).toEqual([]);
  });
});

describe('Motion primitives keep text intact', () => {
  it('InkHeading renders the exact sentence, spaces included', () => {
    const { container } = render(
      React.createElement(InkHeading, { id: 'h', before: 'See ', italic: 'exactly', after: ' what it does.' })
    );
    expect(container.textContent?.replace(/\s+/g, ' ').trim()).toBe('See exactly what it does.');
  });

  it('pre-paint script is valid JavaScript and sets theme, motion, lang and dir', () => {
    const script = buildPreferenceScript({ defaultTheme: 'paper', defaultMotion: 'full' });
    expect(() => new Function(script)).not.toThrow();
    new Function(script)();
    const root = document.documentElement;
    expect(root.getAttribute('data-theme')).toMatch(/paper|night/);
    expect(root.getAttribute('data-motion')).toMatch(/full|calm|off/);
    expect(root.dir).toBe('ltr');
    expect(root.classList.contains('js')).toBe(true);
  });

  it('language switching keeps the sub-page and hash', () => {
    window.history.replaceState(null, '', '/de/privacy/#accessibility');
    expect(localizedHref('ja')).toBe('/ja/privacy/#accessibility');
    window.history.replaceState(null, '', '/');
    expect(localizedHref('ar')).toBe('/ar/');
  });
});
