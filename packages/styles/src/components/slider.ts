import { tv } from '../tv.js';

/**
 * Slider: one value, or a range with two thumbs, on a horizontal track. No design yet: extrapolated from the
 * form controls (#35). The thumb is a 16 px indigo circle; the filled part of the track is indigo.
 * Positions come from `--ff-slider-start` and `--ff-slider-end` (0–100 %), set by the component.
 */
export const slider = tv({
  slots: {
    root: 'flex w-full flex-col gap-2',
    header: 'flex items-center justify-between gap-3',
    label: 'text-body-strong text-primary',
    output: 'text-body text-secondary tabular-nums',
    track: 'relative h-4 w-full cursor-pointer touch-none',
    rail: 'absolute top-1/2 h-1 w-full -translate-y-1/2 rounded-full bg-track forced-colors:border',
    fill: [
      'absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-action forced-colors:border-2',
      'start-(--ff-slider-start) end-[calc(100%-var(--ff-slider-end))]',
    ],
    thumb: [
      'absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-action shadow-overlay',
      'cursor-grab data-dragging:cursor-grabbing',
      'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
    ],
  },
  variants: {
    disabled: {
      true: {
        label: 'text-muted',
        track: 'cursor-not-allowed',
        fill: 'bg-subtle',
        rail: 'bg-subtle',
        thumb: 'cursor-not-allowed border-default bg-subtle shadow-none',
      },
    },
  },
});
