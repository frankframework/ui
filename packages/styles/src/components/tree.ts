import { tv } from '../tv.js';

/**
 * Tree: nested items that open and close, such as adapters, folders or configurations. Rows look like the
 * sidebar's nav items; the selected or current one is marked the same way.
 * Each row gets `--ff-tree-level` (1 for the top) from the component, for its indent.
 * Behaviour: tree-model.ts, shared by both frameworks. No design yet: extrapolated from the nav item (#35).
 */
export const tree = tv({
  slots: {
    root: 'flex flex-col outline-none',
    row: [
      'flex h-control-md cursor-pointer items-center gap-2 rounded-md pe-3 text-body text-secondary outline-none select-none',
      'ps-[calc((var(--ff-tree-level,1)-1)*1.25rem+0.25rem)]',
      'hover:bg-hover hover:text-primary [&_svg]:size-icon-md [&_svg]:shrink-0',
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
      'aria-selected:bg-nav-selected aria-selected:text-body-strong aria-selected:text-nav-selected',
      'aria-[current=page]:bg-nav-selected aria-[current=page]:text-body-strong aria-[current=page]:text-nav-selected',
      'aria-disabled:cursor-not-allowed aria-disabled:bg-transparent aria-disabled:text-muted',
    ],
    /** The chevron that opens and closes a row; rows without children keep the room for it. */
    toggle: 'flex size-5 shrink-0 items-center justify-center text-muted [&_svg]:size-icon-sm',
    chevron: 'transition-transform motion-reduce:transition-none',
    label: 'min-w-0 flex-1 truncate',
    group: 'flex flex-col',
  },
  variants: {
    expanded: { true: { chevron: 'rotate-90' } },
  },
});
