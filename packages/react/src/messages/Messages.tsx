'use client';

import { createContext, use, useMemo, type ReactNode } from 'react';
import {
  defaultMessages,
  mergeMessages,
  type MessageOverrides,
  type Messages,
} from '@frankframework/ui-styles/internal';

export { defaultMessages, type MessageOverrides, type Messages };

const MessagesContext = createContext<Messages>(defaultMessages);

export interface MessagesProviderProps {
  /** The texts to replace; the rest stays as it is. Keep the object outside the component, or memoise it. */
  messages: MessageOverrides;
  children: ReactNode;
}

/**
 * The texts the components show or say themselves ("Select all", "Page 2 of 3"), in the app's language. Without it
 * they are in English. A text passed to a component (`label`, `placeholder`) still wins.
 *
 * React Aria has a few texts of its own, for screen readers; those and all dates and numbers follow the browser's
 * locale, or that of React Aria's `I18nProvider`.
 *
 * ```tsx
 * const dutch = { close: 'Sluiten', pageOf: (page: number, pages: number) => `Pagina ${page} van ${pages}` };
 * <MessagesProvider messages={dutch}><App /></MessagesProvider>
 * ```
 */
export function MessagesProvider({ messages, children }: MessagesProviderProps) {
  const outer = use(MessagesContext);
  const merged = useMemo(() => mergeMessages(messages, outer), [messages, outer]);
  return <MessagesContext value={merged}>{children}</MessagesContext>;
}

/** The current interface texts. */
export function useMessages(): Messages {
  return use(MessagesContext);
}
