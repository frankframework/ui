import { tv } from '../tv.js';

/*
 * Checkbox, radio and toggle. Spec: design-system/components/checkbox.md, radio.md, radio-group.md, toggle.md
 *
 * Each is a <label> around a real, visually hidden <input> and a drawn box:
 *
 *   <label class={root}>
 *     <input type="checkbox" class={input} />
 *     <span class={box}> <Check class={check} /> <Minus class={dash} /> </span>
 *     text
 *   </label>
 *
 * The browser does keyboard, forms and screen readers. The drawing follows the input's state through
 * `group-has-[…]`: checked, indeterminate, disabled and keyboard focus need no code in any framework.
 */

const root = 'group/choice inline-flex cursor-pointer items-center gap-2 text-body text-primary select-none';
const label = 'has-disabled:cursor-not-allowed has-disabled:text-muted';
const input = 'peer sr-only';
const focus =
  'group-has-focus-visible/choice:outline-2 group-has-focus-visible/choice:outline-offset-2 group-has-focus-visible/choice:outline-focus';

export const checkbox = tv({
  slots: {
    root: [root, label],
    input,
    box: [
      'flex size-choice shrink-0 items-center justify-center rounded-sm border-(length:--ff-border-choice) border-control bg-surface text-on-action',
      'group-has-checked/choice:border-transparent group-has-checked/choice:bg-action',
      'group-has-indeterminate/choice:border-transparent group-has-indeterminate/choice:bg-action',
      // Disabled wins over checked: a grey box, with a grey mark if it is checked.
      'group-has-disabled/choice:border-default group-has-disabled/choice:bg-subtle group-has-disabled/choice:text-muted',
      focus,
    ],
    // Lucide's stroke scales with the icon; 3 keeps the mark bold at 12px like the design.
    check: 'hidden size-3/4 stroke-3 group-has-checked/choice:block group-has-indeterminate/choice:hidden',
    dash: 'hidden size-3/4 stroke-3 group-has-indeterminate/choice:block',
  },
});

export const radio = tv({
  slots: {
    root: [root, label],
    input,
    // Selected is a thick indigo ring: the white centre is the dot.
    box: [
      'size-choice shrink-0 rounded-full border-(length:--ff-border-choice) border-control bg-surface',
      'group-has-checked/choice:border-(length:--ff-radio-ring) group-has-checked/choice:border-action',
      'group-has-disabled/choice:border-default group-has-disabled/choice:bg-subtle',
      focus,
    ],
  },
});

export const radioGroup = tv({
  base: 'flex',
  variants: {
    orientation: {
      horizontal: 'flex-row flex-wrap gap-x-5 gap-y-2',
      vertical: 'flex-col gap-2',
    },
  },
  defaultVariants: { orientation: 'vertical' },
});

export const toggle = tv({
  slots: {
    root: [root, label],
    input,
    // The knob sits at the start; when on, the track pushes it to the end.
    track: [
      'flex h-toggle-h w-toggle-w shrink-0 items-center rounded-full border border-transparent bg-track',
      'px-[calc((var(--spacing-toggle-h)-var(--spacing-toggle-knob))/2-1px)] transition-colors',
      'group-has-checked/choice:justify-end group-has-checked/choice:bg-action',
      'group-has-disabled/choice:justify-start group-has-disabled/choice:bg-subtle',
      focus,
    ],
    // High contrast (Windows) removes backgrounds and shows borders: the track's outline, and a knob that is all border.
    knob: 'size-toggle-knob rounded-full bg-surface forced-colors:border-8',
  },
});
