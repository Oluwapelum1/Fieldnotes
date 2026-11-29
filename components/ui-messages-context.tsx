// components/ui-messages-context.tsx — Locale-aware UI strings (messages/*.json → "ui") available to every client component.
'use client';

import React, { createContext, useContext } from 'react';
import messagesEn from '@/messages/en.json';

export type UiMessages = typeof messagesEn.ui;

const UiMessagesContext = createContext<UiMessages>(messagesEn.ui);

export function UiMessagesProvider({
  messages,
  children,
}: {
  messages: UiMessages;
  children: React.ReactNode;
}) {
  return <UiMessagesContext.Provider value={messages}>{children}</UiMessagesContext.Provider>;
}

export function useUi(): UiMessages {
  return useContext(UiMessagesContext);
}

/** Replaces {token} placeholders: fill('Step {n}', { n: 2 }) → 'Step 2'. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}
