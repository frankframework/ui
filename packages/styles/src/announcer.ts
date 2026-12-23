/**
 * Tells screen readers something that has no place on the screen, or happens away from focus: "Saved",
 * "3 results", "Deployment started". Re-exported by both frameworks (`announce`), so they announce the same way.
 *
 * Messages go into a visually hidden live region at the end of <body>, one element per message, removed again
 * after a while; a repeated message is announced again. `polite` waits until the screen reader is quiet;
 * `assertive` interrupts, for errors only. Does nothing outside the browser (server rendering).
 *
 * For something that is also on the screen, prefer a toast or a status message: they announce themselves.
 */

export type Politeness = 'polite' | 'assertive';

const hidden =
  'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';

function region(document: Document, politeness: Politeness): HTMLElement {
  const existing = document.querySelector<HTMLElement>(`[data-ff-announcer="${politeness}"]`);
  if (existing) return existing;
  const element = document.createElement('div');
  element.dataset['ffAnnouncer'] = politeness;
  // React Aria makes everything outside an open modal inert, except elements with this attribute.
  element.dataset['liveAnnouncer'] = 'true';
  element.setAttribute('aria-live', politeness);
  element.setAttribute('aria-relevant', 'additions');
  element.setAttribute('style', hidden);
  document.body.append(element);
  return element;
}

/**
 * Announces `message`. It stays in the live region for `clearAfter` milliseconds (default 7 s), so it can be
 * read again with the screen reader's own keys.
 */
export function announce(message: string, politeness: Politeness = 'polite', clearAfter = 7000): void {
  if (typeof document === 'undefined' || !message) return;
  const live = region(document, politeness);
  const node = document.createElement('div');
  node.textContent = message;
  // A moment later: a region added in the same task is not always watched yet.
  setTimeout(() => {
    live.append(node);
    setTimeout(() => node.remove(), clearAfter);
  }, 100);
}

/** Removes every announcement (or those of one politeness), for example when leaving a page. */
export function clearAnnouncements(politeness?: Politeness): void {
  if (typeof document === 'undefined') return;
  for (const live of document.querySelectorAll<HTMLElement>('[data-ff-announcer]')) {
    if (!politeness || live.dataset['ffAnnouncer'] === politeness) live.replaceChildren();
  }
}
