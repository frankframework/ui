import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/**
 * Progress bar: how far a task is (an upload, a deployment). Not the progress meter, which shows how full something is.
 * No design yet: the progress meter's look in the action colour (#35).
 */
export const progressBar = tv({
  slots: {
    root: 'flex flex-col gap-1.5',
    header: 'flex items-center justify-between gap-4',
    label: 'text-body-strong text-primary',
    value: 'text-body-small text-secondary',
    track: 'h-2 overflow-hidden rounded-full bg-track-quiet forced-colors:border',
    fill: 'h-full rounded-full transition-[width] motion-reduce:transition-none forced-colors:border-4',
  },
  variants: {
    tone: {
      action: { fill: 'bg-action' },
      success: { fill: 'bg-success-solid' },
      error: { fill: 'bg-error-solid' },
    },
    /** How far is not known: a piece that runs along the track; with reduced motion it stands still, half as strong. */
    indeterminate: {
      true: {
        fill: 'w-1/3 animate-indeterminate motion-reduce:w-full motion-reduce:animate-none motion-reduce:opacity-50',
      },
    },
  },
  defaultVariants: { tone: 'action' },
});

export type ProgressTone = NonNullable<VariantProps<typeof progressBar>['tone']>;
