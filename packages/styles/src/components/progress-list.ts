import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

export interface Step {
  id: string;
  label: string;
  /** A few words below the label. */
  description?: string;
  /** Something in this step needs correcting. */
  error?: boolean;
}

export type StepState = 'complete' | 'current' | 'upcoming' | 'error';

/**
 * The state of every step: before the current one they are done, after it they come. With no current step (`null`) all
 * are done. A step with an error says so, also when it is the current one.
 */
export function stepStates(steps: readonly Step[], current: string | null): StepState[] {
  const at = current === null ? steps.length : steps.findIndex(({ id }) => id === current);
  return steps.map(({ error }, index) => {
    if (error) return 'error';
    if (index === at) return 'current';
    return index < at ? 'complete' : 'upcoming';
  });
}

/** Stepper: where someone is in a task of several steps. No design yet: the tokens of badge and form controls (#35). */
export const stepper = tv({
  slots: {
    root: 'flex',
    item: 'flex',
    step: 'flex min-w-0 items-start gap-2.5 rounded-md text-left outline-none',
    marker: [
      'flex size-7 shrink-0 items-center justify-center rounded-full border text-body-small-strong tabular-nums',
      '[&_svg]:size-icon-sm [&_svg]:stroke-3',
    ],
    texts: 'flex min-w-0 flex-col pt-1',
    label: 'text-body',
    description: 'text-body-small text-secondary',
    line: 'border-strong',
  },
  variants: {
    orientation: {
      horizontal: {
        root: 'w-full items-start gap-3',
        item: 'min-w-0 flex-1 gap-3 last:flex-none',
        // At the middle of the marker.
        line: 'mt-3.5 min-w-4 flex-1 border-t',
      },
      vertical: { root: 'flex-col gap-1', item: 'flex-col items-start gap-1', line: 'ml-3.5 h-5 border-l' },
    },
    state: {
      complete: { marker: 'border-transparent bg-action text-on-action', label: 'text-primary' },
      current: { marker: 'border-action bg-action-subtle text-link', label: 'text-body-strong text-primary' },
      upcoming: { marker: 'border-control bg-surface text-secondary', label: 'text-secondary' },
      error: { marker: 'border-transparent bg-error-solid text-on-action', label: 'text-body-strong text-error' },
    },
    /** A step that opens again on a click. */
    button: {
      true: { step: 'cursor-pointer hover:underline focus-visible:outline-2 focus-visible:outline-focus' },
    },
  },
  defaultVariants: { orientation: 'horizontal' },
});

export type StepperOrientation = NonNullable<VariantProps<typeof stepper>['orientation']>;

/** Timeline: what happened, in order. No design yet: the tokens of status and feed (#35). */
export const timeline = tv({
  slots: {
    root: 'flex flex-col',
    item: 'group flex gap-3',
    /** The column with the dot and the line to the next item. */
    rail: 'flex w-6 shrink-0 flex-col items-center',
    marker: 'flex h-6 shrink-0 items-center justify-center [&_svg]:size-icon-md',
    dot: 'size-2.5 rounded-full',
    line: 'flex-1 border-l border-strong group-last:hidden',
    content: 'flex min-w-0 flex-1 flex-col gap-0.5 pb-5 group-last:pb-0',
    header: 'flex min-h-6 flex-wrap items-center justify-between gap-x-3',
    title: 'text-body-strong text-primary',
    time: 'text-body-small text-secondary',
    body: 'text-body text-secondary empty:hidden',
  },
  variants: {
    tone: {
      neutral: { marker: 'text-secondary', dot: 'bg-track' },
      info: { marker: 'text-info-solid', dot: 'bg-info-solid' },
      success: { marker: 'text-success-solid', dot: 'bg-success-solid' },
      warning: { marker: 'text-warning-solid', dot: 'bg-warning-solid' },
      error: { marker: 'text-error-solid', dot: 'bg-error-solid' },
    },
  },
  defaultVariants: { tone: 'neutral' },
});

export type TimelineTone = NonNullable<VariantProps<typeof timeline>['tone']>;
