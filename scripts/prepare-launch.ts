// scripts/prepare-launch.ts — Runs before every build.
// 1. Writes public/.well-known/security.txt from config/site.json (RFC 9116; Expires = lastUpdated + 1 year).
// 2. Lists launch blockers (placeholder domain/emails, demo-mode signup form). They are warnings by default
//    and become build failures when config/site.json sets "failOnSampleInProduction": true.
import fs from 'fs';
import path from 'path';
import { SiteConfigSchema } from '../lib/config-schema';

const rootDir = path.resolve(__dirname, '..');
const site = SiteConfigSchema.parse(
  JSON.parse(fs.readFileSync(path.join(rootDir, 'config/site.json'), 'utf-8'))
);

export function buildSecurityTxt(cfg: typeof site): string {
  const expires = new Date(`${cfg.lastUpdated}T00:00:00Z`);
  expires.setUTCFullYear(expires.getUTCFullYear() + 1);
  return [
    `# Security contact for ${cfg.productName}. Generated from config/site.json by scripts/prepare-launch.ts.`,
    `Contact: mailto:${cfg.securityContactEmail}`,
    `Expires: ${expires.toISOString()}`,
    `Preferred-Languages: ${cfg.locales.join(', ')}`,
    `Canonical: ${cfg.siteUrl}/.well-known/security.txt`,
    `Policy: ${cfg.siteUrl}/${cfg.defaultLocale}/privacy/#security-txt`,
    '',
  ].join('\n');
}

export function findLaunchBlockers(cfg: typeof site): string[] {
  const blockers: string[] = [];
  const placeholder = /(\.example|example\.(com|org|net|invalid)|\.invalid|localhost)(\/|$|\?|>)/i;
  if (placeholder.test(`${cfg.siteUrl}/`)) blockers.push(`siteUrl is a placeholder (${cfg.siteUrl})`);
  for (const key of ['contactEmail', 'securityContactEmail'] as const) {
    if (placeholder.test(`${cfg[key]}>`)) blockers.push(`${key} is a placeholder (${cfg[key]})`);
  }
  for (const key of ['reportLimitationUrl', 'requestDeletionUrl', 'exportDataUrl'] as const) {
    if (placeholder.test(cfg[key])) blockers.push(`${key} points at a placeholder address`);
  }
  if (!cfg.formEndpoint) blockers.push('formEndpoint is empty, so the signup form runs in demo mode and sends nothing');
  return blockers;
}

function main() {
  const wellKnown = path.join(rootDir, 'public/.well-known');
  fs.mkdirSync(wellKnown, { recursive: true });
  fs.writeFileSync(path.join(wellKnown, 'security.txt'), buildSecurityTxt(site));
  console.log('✓ [Launch] Wrote public/.well-known/security.txt');

  const blockers = findLaunchBlockers(site);
  if (blockers.length === 0) {
    console.log('✓ [Launch] No placeholder settings found.');
    return;
  }
  const log = site.failOnSampleInProduction ? console.error : console.warn;
  log(`\n${site.failOnSampleInProduction ? '✗' : '⚠️ '} [Launch] ${blockers.length} setting(s) still need real values in config/site.json:`);
  blockers.forEach((b) => log(`   - ${b}`));
  if (site.failOnSampleInProduction) {
    process.exit(1);
  }
  console.warn('   (Set "failOnSampleInProduction": true to turn these into build errors.)\n');
}

if (require.main === module) main();
