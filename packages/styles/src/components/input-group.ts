import { tv } from '../tv.js';
import { textBoxAround } from './text-field.js';

/**
 * Input group: something before or after a text input, inside its box: an icon, a unit, a button. No design yet: the
 * search field's box around the text input (#35).
 *
 * The box draws the border and the states; the text input inside gives up its own.
 */
export const inputGroup = tv({
  slots: {
    root: [
      ...textBoxAround,
      'flex h-control-md w-full cursor-text items-center overflow-hidden',
      'has-[input[aria-invalid=true]:not(:focus)]:border-error-solid',
      'has-[input:disabled]:cursor-not-allowed has-[input:disabled]:border-default has-[input:disabled]:bg-subtle',
      '[&_input]:h-full [&_input]:min-w-0 [&_input]:flex-1 [&_input]:rounded-none [&_input]:border-0 [&_input]:bg-transparent',
      '[&_input]:outline-none',
      // Closer to what is next to it than the box's own padding: they belong together.
      '[&_input]:pr-inset-sm [&_input:has(+span:not(:empty))]:pr-2 [&>span:not(:empty)+input]:pl-2',
    ],
    /** Text and icons are quiet; a button brings its own look. */
    start: ['flex shrink-0 items-center gap-1 pl-inset-sm text-body text-secondary empty:hidden [&>svg]:size-icon-md'],
    end: [
      'flex shrink-0 items-center gap-1 pr-inset-sm text-body text-secondary empty:hidden [&>svg]:size-icon-md',
      // A button fits inside the box, right at its edge.
      'has-[button]:pr-1 [&_button]:h-[calc(100%-0.25rem)]',
      'h-full',
    ],
  },
});

/** Password input: the text input with a button that shows what was typed. */
export const passwordInput = tv({
  extend: inputGroup,
  slots: {
    toggle: [
      'flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-secondary hover:text-primary',
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
      'disabled:cursor-not-allowed disabled:text-muted [&_svg]:size-icon-md',
    ],
  },
});
