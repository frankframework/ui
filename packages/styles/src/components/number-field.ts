import { tv } from '../tv.js';

/**
 * Number field: a text input for a number, with − and + buttons inside the box. Looks like the text input
 * (design-system/components/text-input.md); the buttons are an extrapolation (#35).
 * States: `focus-within` → indigo border; `invalid` → red border except while focused; `disabled` → grey.
 */
export const numberField = tv({
  slots: {
    group: [
      'flex h-control-md w-full items-stretch overflow-hidden rounded-md border border-control bg-surface',
      'focus-within:border-action',
    ],
    input: [
      'min-w-0 flex-1 bg-transparent px-inset-sm text-body text-primary tabular-nums outline-none',
      'placeholder:text-muted disabled:cursor-not-allowed',
    ],
    button: [
      'flex w-8 shrink-0 cursor-pointer items-center justify-center border-l border-default text-secondary outline-none',
      'hover:bg-hover hover:text-primary [&_svg]:size-icon-sm',
      'disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted',
    ],
  },
  variants: {
    invalid: { true: { group: 'not-focus-within:border-error-solid' } },
    disabled: { true: { group: 'cursor-not-allowed border-default bg-subtle', input: 'text-muted' } },
  },
});
