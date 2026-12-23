/**
 * Feed model, shared by the React and Angular Feed (ADR 0003). Follows the WAI-ARIA feed pattern: each item is an
 * article in the Tab order; Page Down and Page Up move between them, Ctrl+End and Ctrl+Home leave the feed.
 */

export type FeedAction =
  { type: 'focus'; index: number } | { type: 'loadMore' } | { type: 'leave'; to: 'after' | 'before' };

/** What a key on article `index` of `count` does; `undefined` when it is not the feed's. */
export function feedKeyAction(
  event: { key: string; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean },
  index: number,
  count: number,
): FeedAction | undefined {
  const command = event.ctrlKey || event.metaKey;
  if (event.altKey || (command && !['Home', 'End'].includes(event.key))) return undefined;
  if (event.key === 'PageDown') return index < count - 1 ? { type: 'focus', index: index + 1 } : { type: 'loadMore' };
  if (event.key === 'PageUp') return index > 0 ? { type: 'focus', index: index - 1 } : undefined;
  if (command && event.key === 'End') return { type: 'leave', to: 'after' };
  if (command && event.key === 'Home') return { type: 'leave', to: 'before' };
  return undefined;
}

/** Everything the Tab key can reach. `tabindex="-1"` takes any of them out, also a button or a link. */
export const tabbable = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type=hidden])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]',
]
  .map((selector) => `${selector}:not([tabindex="-1"])`)
  .join(', ');

/** Moves focus to the first focusable element after (or the last before) `element`, outside it. */
export function focusOutside(element: HTMLElement, to: 'after' | 'before'): void {
  const all = [...element.ownerDocument.querySelectorAll<HTMLElement>(tabbable)].filter(
    (candidate) => !element.contains(candidate) && candidate.getClientRects().length > 0,
  );
  const target =
    to === 'after'
      ? all.find((candidate) => element.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_FOLLOWING)
      : all
          .reverse()
          .find((candidate) => element.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_PRECEDING);
  target?.focus();
}
