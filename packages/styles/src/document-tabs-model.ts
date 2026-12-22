/**
 * Document tabs model, shared by the React and Angular DocumentTabs so both answer every key and every close
 * the same way (ADR 0003). The tabs are a WAI-ARIA tablist with automatic activation: moving selects.
 */

/** What a key on a tab does: select another tab, close this one, or nothing (`undefined`). */
export type DocumentTabAction = { select: string } | { close: string };

/**
 * The action for a key on the tab `current`, in tabs `ids` (in order). Left and Right move and wrap, Home and End
 * go to the ends, Delete closes.
 */
export function documentTabKeyAction(
  key: string,
  ids: readonly string[],
  current: string,
): DocumentTabAction | undefined {
  const index = ids.indexOf(current);
  if (index === -1 || ids.length === 0) return undefined;
  switch (key) {
    case 'ArrowRight':
      return { select: ids[(index + 1) % ids.length]! };
    case 'ArrowLeft':
      return { select: ids[(index - 1 + ids.length) % ids.length]! };
    case 'Home':
      return { select: ids[0]! };
    case 'End':
      return { select: ids[ids.length - 1]! };
    case 'Delete':
      return { close: current };
    default:
      return undefined;
  }
}

/**
 * The tab to select after `closing` closes: the same one when another tab closes; otherwise its right
 * neighbour, or its left one when it was the last; `undefined` when no tab is left.
 */
export function documentTabAfterClose(
  ids: readonly string[],
  closing: string,
  selected: string | undefined,
): string | undefined {
  if (closing !== selected) return selected;
  const index = ids.indexOf(closing);
  const rest = ids.filter((id) => id !== closing);
  if (index === -1 || rest.length === 0) return undefined;
  return rest[Math.min(index, rest.length - 1)];
}

/** How far the tab strip can still scroll each way (px), for the fades at its edges. */
export function documentTabOverflow(scroll: { scrollLeft: number; scrollWidth: number; clientWidth: number }): {
  before: boolean;
  after: boolean;
} {
  const rest = scroll.scrollWidth - scroll.clientWidth - scroll.scrollLeft;
  return { before: scroll.scrollLeft > 1, after: rest > 1 };
}
