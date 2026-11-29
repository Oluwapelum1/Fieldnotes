// app/[locale]/layout.tsx — Locale wrapper setting RTL/LTR direction, notebook preferences and localized UI strings
import React from 'react';
import { LOCALE_METADATA, SUPPORTED_LOCALES, normalizeLocale } from '@/lib/i18n';
import { getMessagesForLocale } from '@/lib/config-loader';
import { NotebookProvider } from '@/components/notebook-context';
import { UiMessagesProvider } from '@/components/ui-messages-context';

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const resolved = await params;
  const locale = normalizeLocale(resolved.locale);
  const meta = LOCALE_METADATA[locale];

  return (
    <div dir={meta.dir} lang={meta.langTag} className="min-h-screen flex flex-col">
      <UiMessagesProvider messages={getMessagesForLocale(locale).ui}>
        <NotebookProvider locale={locale}>{children}</NotebookProvider>
      </UiMessagesProvider>
    </div>
  );
}
