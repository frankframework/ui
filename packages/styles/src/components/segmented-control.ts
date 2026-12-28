import { tv } from '../tv.js';

/**
 * Segmented control: pick one of a few options, shown side by side.
 * Spec: design-system/components/segmented-control.md and segment.md
 *
 * Built like a radio group (a label around a hidden native radio per segment), so the browser
 * handles arrow keys, forms and screen readers. Selected and focus styles follow the radio.
 */
export const segmentedControl = tv({
  slots: {
    // The ring inside: the background hardly differs from the page (1.1).
    root: 'inline-flex items-center gap-0.5 rounded-md bg-subtle p-0.5 inset-ring inset-ring-(color:--ff-color-border-strong)',
    segment: [
      'flex h-control-sm cursor-pointer items-center justify-center gap-1.5 px-inset-sm whitespace-nowrap select-none',
      // 2px less than the control so the corners stay parallel to the outer ones.
      'rounded-[calc(var(--radius-md)-2px)] border border-transparent text-body text-secondary hover:text-primary',
      'has-checked:border-default has-checked:bg-surface has-checked:text-body-strong has-checked:text-primary',
      'has-focus-visible:outline-2 has-focus-visible:outline-focus',
      'has-disabled:cursor-not-allowed has-disabled:text-muted',
    ],
    input: 'sr-only',
  },
});
