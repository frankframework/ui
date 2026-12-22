/**
 * Document tabs model, shared by the React and Angular DocumentTabs so both answer every key and every close
 * the same way (ADR 0003). The tabs are a WAI-ARIA tablist with automatic activation: moving selects.
 */

/** What a key on a tab does: select another tab, close this one, move this one, or nothing (`undefined`). */
export type DocumentTabAction = { select: string } | { close: string } | { move: string; to: number };

/** Which keys a key press is: plain navigation, a reorder (Ctrl or Cmd with Shift), or some other shortcut. */
export type DocumentTabKeyMode = 'navigate' | 'move' | 'ignore';

/**
 * The mode of a key press. Ctrl or Cmd with Shift moves the tab (when tabs can be reordered); any other modifier
 * is not ours, so a browser or app shortcut still works.
 */
export function documentTabKeyMode(
  modifiers: { ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean },
  reorderable: boolean,
): DocumentTabKeyMode {
  const { ctrlKey, metaKey, shiftKey, altKey } = modifiers;
  if (!ctrlKey && !metaKey && !shiftKey && !altKey) return 'navigate';
  return reorderable && (ctrlKey || metaKey) && shiftKey && !altKey ? 'move' : 'ignore';
}

/**
 * The action for a key on the tab `current`, in tabs `ids` (in order). Left and Right select and wrap, Home and End
 * go to the ends, Delete closes. In `move` mode Left and Right move the tab instead.
 */
export function documentTabKeyAction(
  key: string,
  ids: readonly string[],
  current: string,
  mode: DocumentTabKeyMode = 'navigate',
): DocumentTabAction | undefined {
  const index = ids.indexOf(current);
  if (index === -1 || ids.length === 0 || mode === 'ignore') return undefined;
  if (mode === 'move') {
    // Left and Right move the tab one place, and stop at the ends.
    if (key === 'ArrowLeft') return { move: current, to: Math.max(index - 1, 0) };
    if (key === 'ArrowRight') return { move: current, to: Math.min(index + 1, ids.length - 1) };
    return undefined;
  }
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

/** Pointer travel (px) before a press on a tab counts as a drag instead of a click. */
export const documentTabDragThreshold = 4;

/** Pointer distance (px) from the strip's edge where dragging scrolls it, and the px scrolled per pointer move. */
export const documentTabScrollEdge = 32;
export const documentTabScrollStep = 12;

/** How far to scroll the strip for a dragged pointer at `x`: negative left, positive right, 0 away from the edges. */
export function documentTabScrollBy(x: number, strip: { left: number; right: number }): number {
  if (x < strip.left + documentTabScrollEdge) return -documentTabScrollStep;
  if (x > strip.right - documentTabScrollEdge) return documentTabScrollStep;
  return 0;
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
