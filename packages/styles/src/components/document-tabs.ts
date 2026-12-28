import { tv } from '../tv.js';

/**
 * Document tabs: the open documents of an editor, like a browser's tabs. Closable, and the strip scrolls when
 * they don't fit. Not for views of one thing: that is `tabs`. No design yet: extrapolated from Flow's tabs and
 * our own tabs, with the selected tab marked by a line in the primary colour (#35).
 */
export const documentTabs = tv({
  slots: {
    root: 'flex min-h-0 flex-col',
    bar: 'relative flex shrink-0 border-b border-default bg-canvas',
    list: [
      'flex min-w-0 [scrollbar-width:none] overflow-x-auto overscroll-x-contain [&::-webkit-scrollbar]:hidden',
      // Firefox puts what scrolls in the Tab order.
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
    ],
    // Shadows at an edge where more tabs are scrolled out of view.
    fade: 'pointer-events-none absolute inset-y-0 z-10 w-4 from-(--ff-color-text-primary)/15 to-transparent transition-opacity',
    tab: [
      'group relative -mb-px flex h-10 max-w-60 shrink-0 cursor-pointer items-center gap-2 pr-1.5 pl-3 select-none',
      'border-t-2 border-r border-b border-t-transparent border-r-default border-b-default',
      'text-body text-secondary hover:bg-hover hover:text-primary',
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
      '[&_svg]:size-icon-sm [&_svg]:shrink-0',
    ],
    label: 'min-w-0 truncate',
    // Mouse only (aria-hidden, not focusable): from the keyboard, Delete closes the tab.
    close: [
      'flex size-5 shrink-0 items-center justify-center rounded-sm text-muted',
      'hover:bg-(--ff-color-border-default) hover:text-primary',
    ],
    panel:
      'min-h-0 flex-1 overflow-auto bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
  },
  variants: {
    selected: {
      // The tab joins the document below it: the strip's border stops under it.
      true: { tab: 'border-t-action border-b-transparent bg-surface text-body-strong text-primary hover:bg-surface' },
      // Unselected tabs show their close button on hover or keyboard focus only, as in most editors.
      false: { close: 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100' },
    },
    // Being dragged to a new place: lifted, with the grabbing cursor.
    dragging: {
      true: { tab: 'z-20 cursor-grabbing bg-surface text-primary shadow-overlay' },
    },
    edge: {
      before: { fade: 'left-0 bg-linear-to-r' },
      after: { fade: 'right-0 bg-linear-to-l' },
    },
    visible: {
      true: { fade: 'opacity-100' },
      false: { fade: 'opacity-0' },
    },
  },
  defaultVariants: { selected: false },
});
