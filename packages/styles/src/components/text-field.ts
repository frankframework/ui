import { tv } from '../tv.js';

/**
 * The box of every control you type in, on the element that draws the border: the input itself (`textBox`), or the
 * element around an input with buttons or icons (`textBoxAround`, with `textBoxInput` on the input). One place, so all
 * of them show focus, errors and disabled the same way. Focus is one 2px edge in the focus colour, drawn over the border: the field
 * does not grow, and there is no ring next to a border that changes too. On `:focus`: a field you type in shows it after
 * a click too, and the parts of a time input never match `:focus-visible`. Extrapolated: the design has a 1px edge (#35).
 */
const boxLook = 'rounded-md border border-control bg-surface text-body text-primary';

const textBox = [
  boxLook,
  'w-full placeholder:text-muted',
  'focus:outline-2 focus:-outline-offset-2 focus:outline-focus',
  'aria-invalid:not-focus:border-error-solid',
  'disabled:cursor-not-allowed disabled:border-default disabled:bg-subtle disabled:text-muted',
];

// The input, not anything in the box: a button in it has a ring of its own.
export const textBoxAround = [
  boxLook,
  'has-[input:focus]:outline-2 has-[input:focus]:-outline-offset-2 has-[input:focus]:outline-focus',
];

export const textBoxInput = [
  'min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted disabled:cursor-not-allowed',
];

/**
 * Text input and textarea. Spec: design-system/components/text-input.md and textarea.md
 *
 * Both style the native element, so every native attribute works and Angular forms bind to it directly.
 * All states come from the element itself, the same in every framework:
 *   :focus            → 2px edge in the focus colour, over the border
 *   [aria-invalid]    → red border, except while focused, so keyboard users always see where they are
 *   :disabled         → grey
 */
export const textInput = tv({
  // Room on the right for the error icon that a form field shows inside the input.
  base: [...textBox, 'h-control-md px-inset-sm aria-invalid:pr-10'],
});

export const textarea = tv({
  base: [...textBox, 'block min-h-22 resize-y px-inset-sm py-inset-y'],
});

/** Time field: a native time input, styled like the text input. The browser draws its own button in it. */
export const timeField = tv({
  base: [
    ...textBox,
    'h-control-md px-inset-sm tabular-nums',
    // Also while that button has the focus: then the input itself does not match :focus.
    'focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-focus',
  ],
});
