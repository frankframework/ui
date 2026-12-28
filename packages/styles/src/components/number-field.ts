import { tv } from '../tv.js';
import { textBoxAround, textBoxInput } from './text-field.js';

/**
 * Number field: a text input for a number, with − and + buttons inside the box. Looks like the text input
 * (design-system/components/text-input.md); the buttons are an extrapolation (#35).
 * States: focus → 2px edge over the border; `invalid` → red border except while focused; `disabled` → grey.
 */
export const numberField = tv({
  slots: {
    group: [...textBoxAround, 'flex h-control-md w-full items-stretch overflow-hidden'],
    input: [...textBoxInput, 'px-inset-sm tabular-nums'],
    button: [
      'flex w-8 shrink-0 cursor-pointer items-center justify-center border-l border-default text-secondary',
      // The buttons are not in the Tab order, but the date picker's calendar button, which looks the same, is.
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
      'hover:bg-hover hover:text-primary [&_svg]:size-icon-sm',
      'disabled:cursor-not-allowed disabled:bg-transparent disabled:text-muted',
    ],
  },
  variants: {
    invalid: { true: { group: 'not-has-[input:focus]:border-error-solid' } },
    disabled: { true: { group: 'cursor-not-allowed border-default bg-subtle', input: 'text-muted' } },
  },
});
