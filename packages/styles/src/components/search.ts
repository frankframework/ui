import { tv } from '../tv.js';
import { textBoxAround, textBoxInput } from './text-field.js';

/**
 * Search: an input with a search icon and, once there is text, a clear button.
 * Spec: design-system/components/search.md
 *
 * The border lives on the root, so focus shows there.
 */
export const search = tv({
  slots: {
    root: [
      'group/search flex h-control-md w-full items-center gap-2 px-inset-sm',
      ...textBoxAround,
      'has-[input[aria-invalid=true]:not(:focus)]:border-error-solid',
      'has-disabled:cursor-not-allowed has-disabled:border-default has-disabled:bg-subtle has-disabled:text-muted',
    ],
    icon: 'size-icon-md shrink-0 text-muted group-has-[input:not(:placeholder-shown)]/search:text-secondary',
    input: [
      ...textBoxInput,
      'h-full',
      // The browser's own clear button: we draw our own.
      '[&::-webkit-search-cancel-button]:appearance-none',
    ],
    clear: [
      'relative flex size-icon-md shrink-0 cursor-pointer items-center justify-center rounded-sm text-secondary hover:text-primary',
      // At least 24 by 24 to click on, without taking more room (WCAG 2.5.8).
      'after:absolute after:-inset-1 [&_svg]:size-icon-md',
    ],
  },
});
