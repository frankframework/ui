/**
 * Pane layout model, shared by the React and Angular Pane so both resize, collapse and remember the same way
 * (ADR 0003). A pane sits on one side of the page (`start`: left, `end`: right) and is sized in pixels; the main
 * area takes the rest. Its separator is a WAI-ARIA window splitter whose value is the pane's width.
 */

export type PaneSide = 'start' | 'end';

/** What a collapsed pane leaves: a strip to open it again (default), or nothing. */
export type PaneCollapsed = 'strip' | 'hidden';

export interface PaneLimits {
  /** Smallest width while open, in px. */
  min: number;
  /** Largest width, in px. */
  max: number;
  /** Pixels per arrow key. */
  step: number;
}

/** Defaults, taken from Flow's layout (Allotment panes of 200–500 px, starting at 300). No design yet (#35). */
export const paneDefaults = { size: 300, min: 200, max: 500, step: 16 } as const;

/** The result of a key or a drag: a new width, or a collapsed pane. */
export type PaneChange = { open: true; size: number } | { open: false };

/** Keeps a width within the limits. */
export function clampPaneSize(size: number, { min, max }: Pick<PaneLimits, 'min' | 'max'>): number {
  return Math.round(Math.min(Math.max(size, min), max));
}

/**
 * The change for a key on the separator of an open pane, or `undefined` when the key is not the splitter's.
 * The arrow pointing away from the pane's own edge widens it: Right for a `start` pane, Left for an `end` pane.
 * Home and End go to the limits; Enter collapses (the component restores with Enter on the strip).
 */
export function paneKeyAction(key: string, side: PaneSide, size: number, limits: PaneLimits): PaneChange | undefined {
  const [wider, narrower] = side === 'start' ? ['ArrowRight', 'ArrowLeft'] : ['ArrowLeft', 'ArrowRight'];
  switch (key) {
    case wider:
      return { open: true, size: clampPaneSize(size + limits.step, limits) };
    case narrower:
      return { open: true, size: clampPaneSize(size - limits.step, limits) };
    case 'Home':
      return { open: true, size: limits.min };
    case 'End':
      return { open: true, size: limits.max };
    case 'Enter':
      return { open: false };
    default:
      return undefined;
  }
}

/**
 * The change while dragging, for a pointer `distance` px from the pane's own edge of the page (from the left
 * for `start`, from the right for `end`). Below half the minimum the pane snaps closed; between that and the
 * minimum it holds at the minimum. The same holds when dragging a strip out: it opens once past half the minimum.
 */
export function paneDragAt(distance: number, limits: Pick<PaneLimits, 'min' | 'max'>): PaneChange {
  return distance < limits.min / 2 ? { open: false } : { open: true, size: clampPaneSize(distance, limits) };
}

/** The pointer's distance from the pane's own edge, given the box of the element at that edge (the pane). */
export function paneDistance(side: PaneSide, clientX: number, edge: { left: number; right: number }): number {
  return side === 'start' ? clientX - edge.left : edge.right - clientX;
}

/** Pointer travel (px) before a press on a strip counts as a drag instead of a click. */
export const paneDragThreshold = 4;

/** What is remembered of a pane between visits. */
export interface PaneMemory {
  size: number;
  open: boolean;
}

/** The storage key of one pane of a layout. */
export function paneStorageKey(layoutKey: string, side: PaneSide): string {
  return `ff-pane:${layoutKey}:${side}`;
}

/** The stored text of a pane, or `null` when there is none or storage is blocked. */
export function readPaneText(storage: Pick<Storage, 'getItem'> | undefined, key: string): string | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/**
 * What a pane remembers, from its stored text; `undefined` when there is none or it makes no sense. The width is
 * kept within the limits, which may have changed since it was stored.
 */
export function parsePaneMemory(text: string | null, limits: Pick<PaneLimits, 'min' | 'max'>): PaneMemory | undefined {
  try {
    const value: unknown = JSON.parse(text ?? 'null');
    if (typeof value !== 'object' || value === null) return undefined;
    const { size, open } = value as Record<string, unknown>;
    return typeof size === 'number' && typeof open === 'boolean'
      ? { size: clampPaneSize(size, limits), open }
      : undefined;
  } catch {
    return undefined;
  }
}

/** Remembers a pane; ignores storage that is full or blocked. */
export function writePaneMemory(storage: Pick<Storage, 'setItem'> | undefined, key: string, memory: PaneMemory): void {
  try {
    storage?.setItem(key, JSON.stringify(memory));
  } catch {
    // Private mode or a full quota: the pane works, it just isn't remembered.
  }
}

/** `localStorage` in a browser, `undefined` on the server (no browser globals at import time). */
export function browserStorage(): Storage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  } catch {
    return undefined;
  }
}
