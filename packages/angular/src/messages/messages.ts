import { computed, inject, InjectionToken, signal, type Provider, type Signal } from '@angular/core';
import {
  defaultMessages,
  mergeMessages,
  type MessageOverrides,
  type Messages,
} from '@frankframework/ui-styles/internal';

/** The current interface texts; English unless `provideFfMessages` replaces them. */
export const FF_MESSAGES = new InjectionToken<Signal<Messages>>('FF_MESSAGES', {
  providedIn: 'root',
  factory: () => signal(defaultMessages),
});

/**
 * The texts the components show or say themselves ("Select all", "Page 2 of 3"), in the app's language. Without it
 * they are in English. A text passed to a component (`label`, `placeholder`) still wins; dates and numbers follow the
 * browser's locale. Give a signal, or a function that reads one, for an app that switches language while it runs.
 *
 * ```ts
 * const dutch = { close: 'Sluiten', pageOf: (page: number, pages: number) => `Pagina ${page} van ${pages}` };
 * bootstrapApplication(App, { providers: [provideFfMessages(dutch)] });
 * ```
 */
export function provideFfMessages(messages: MessageOverrides | (() => MessageOverrides)): Provider {
  return {
    provide: FF_MESSAGES,
    useFactory: () => {
      // Provided again on a component or route: over those of the app.
      const outer = inject(FF_MESSAGES, { optional: true, skipSelf: true });
      return computed(() =>
        mergeMessages(typeof messages === 'function' ? messages() : messages, outer?.() ?? defaultMessages),
      );
    },
  };
}
