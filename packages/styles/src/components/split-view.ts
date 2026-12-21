import { tv } from '../tv.js';

/**
 * Split view: two panes with a separator to resize them, by pointer or keyboard. No design yet: extrapolated from
 * the borders and focus ring (#35). The first pane's size comes from `--ff-split-size` (percent), set by the
 * component. The separator is a 1 px line with a wider grab area.
 */
export const splitView = tv({
  slots: {
    root: 'flex min-h-0 min-w-0 overflow-hidden',
    start: 'min-h-0 min-w-0 shrink-0 basis-(--ff-split-size) overflow-auto',
    end: 'min-h-0 min-w-0 flex-1 overflow-auto',
    separator: [
      'relative z-10 shrink-0 bg-(--ff-color-border-default) outline-none',
      'before:absolute before:content-[""] hover:bg-action data-dragging:bg-action',
      'focus-visible:bg-action focus-visible:outline-2 focus-visible:outline-focus',
    ],
  },
  variants: {
    orientation: {
      horizontal: {
        root: 'flex-row',
        separator: 'w-px cursor-col-resize before:-inset-x-1 before:inset-y-0',
      },
      vertical: {
        root: 'flex-col',
        separator: 'h-px cursor-row-resize before:inset-x-0 before:-inset-y-1',
      },
    },
  },
  defaultVariants: { orientation: 'horizontal' },
});
