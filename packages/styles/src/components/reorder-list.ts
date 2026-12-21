import { tv } from '../tv.js';

/**
 * Reorderable list: rows with a grip handle. A picked-up row (keyboard or pointer) is lifted: an indigo border and
 * a shadow. No design yet: extrapolated from the card and the file row (#35).
 */
export const reorderList = tv({
  slots: {
    root: 'flex flex-col gap-2',
    item: [
      'relative flex min-h-11 items-center gap-2 rounded-md border border-default bg-surface py-1 pr-4 pl-1',
      'text-body text-primary',
      'data-grabbed:z-10 data-grabbed:border-action data-grabbed:shadow-overlay',
    ],
    handle: [
      'flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-sm text-muted outline-none',
      'hover:bg-hover hover:text-primary [&_svg]:size-icon-md',
      'focus-visible:outline-2 focus-visible:outline-focus',
      'aria-pressed:cursor-grabbing aria-pressed:text-link',
    ],
    content: 'min-w-0 flex-1 truncate',
  },
});
