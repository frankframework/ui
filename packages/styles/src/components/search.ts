import { tv } from '../tv.js';

/**
 * Search: an input with a search icon and, once there is text, a clear button.
 * Spec: design-system/components/search.md
 *
 * The border lives on the root, so focus is shown with `focus-within`.
 */
export const search = tv({
  slots: {
    root: [
      'group/search flex h-control-md w-full items-center gap-2 px-inset-sm',
      'rounded-md border border-control bg-surface text-body text-primary',
      'focus-within:border-action has-[input[aria-invalid=true]]:not-focus-within:border-error-solid',
      'has-disabled:cursor-not-allowed has-disabled:border-default has-disabled:bg-subtle has-disabled:text-muted',
    ],
    icon: 'size-icon-md shrink-0 text-muted group-has-[input:not(:placeholder-shown)]/search:text-secondary',
    input: [
      'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted disabled:cursor-not-allowed',
      // The browser's own clear button: we draw our own.
      '[&::-webkit-search-cancel-button]:appearance-none',
    ],
    clear: [
      'flex size-icon-md shrink-0 cursor-pointer items-center justify-center rounded-sm text-secondary hover:text-primary',
      '[&_svg]:size-icon-md',
    ],
  },
});
