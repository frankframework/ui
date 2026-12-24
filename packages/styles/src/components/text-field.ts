import { tv } from '../tv.js';

/**
 * Text input and textarea. Spec: design-system/components/text-input.md and textarea.md
 *
 * Both style the native element, so every native attribute works and Angular forms bind to it directly.
 * All states come from the element itself, the same in every framework:
 *   :focus            → indigo border
 *   [aria-invalid]    → red border, except while focused, so keyboard users always see where they are
 *   :disabled         → grey
 */
const box = [
  'w-full rounded-md border border-control bg-surface text-body text-primary outline-none',
  'placeholder:text-muted',
  'focus:border-action aria-invalid:not-focus:border-error-solid',
  'disabled:cursor-not-allowed disabled:border-default disabled:bg-subtle disabled:text-muted',
];

export const textInput = tv({
  // Room on the right for the error icon that a form field shows inside the input.
  base: [...box, 'h-control-md px-inset-sm aria-invalid:pr-10'],
});

export const textarea = tv({
  base: [...box, 'block min-h-22 resize-y px-inset-sm py-inset-y'],
});
