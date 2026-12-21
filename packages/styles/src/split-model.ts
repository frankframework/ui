/**
 * Window splitter keyboard model, shared by the React and Angular SplitView so both answer every key the same way
 * (ADR 0003). Follows the WAI-ARIA window splitter pattern: the separator's value is the size of the first pane,
 * in percent.
 */

export type SplitOrientation = 'horizontal' | 'vertical';

export interface SplitLimits {
  /** Smallest size of the first pane, in percent. */
  min: number;
  /** Largest size of the first pane, in percent. */
  max: number;
  /** Percent per arrow key. */
  step: number;
}

/**
 * The new size for a key on the separator, or `undefined` when the key is not the splitter's. Panes side by side
 * (`horizontal`) move with Left and Right, stacked panes (`vertical`) with Up and Down; Home and End go to the
 * limits; Enter collapses the first pane to its minimum, or restores `restore` when it already is.
 */
export function splitKeyAction(
  key: string,
  orientation: SplitOrientation,
  size: number,
  limits: SplitLimits,
  restore: number,
): number | undefined {
  const { min, max, step } = limits;
  const [less, more] = orientation === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
  switch (key) {
    case less:
      return clampSize(size - step, limits);
    case more:
      return clampSize(size + step, limits);
    case 'Home':
      return min;
    case 'End':
      return max;
    case 'Enter':
      return size > min ? min : clampSize(restore, limits);
    default:
      return undefined;
  }
}

/** Keeps a size within the limits. */
export function clampSize(size: number, { min, max }: Pick<SplitLimits, 'min' | 'max'>): number {
  return Math.min(Math.max(size, min), max);
}

/** The size for a pointer at `position` (px from the start of the view) in a view `length` px long. */
export function splitSizeAt(position: number, length: number, limits: Pick<SplitLimits, 'min' | 'max'>): number {
  return clampSize(length > 0 ? (position / length) * 100 : 0, limits);
}
