import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

const focusRing = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus';

/**
 * Pane layout: a page with resizable content panes on the left and/or right and the main area in between.
 * No design yet: extrapolated from the split view, the sidebar
 * and Flow's layout (#35). The pane's width comes from `--ff-pane-size` (px), set by the component.
 */
export const paneLayout = tv({
  slots: {
    root: 'flex min-h-0 min-w-0 overflow-hidden',
    main: 'flex min-h-0 min-w-0 flex-1 flex-col overflow-auto bg-canvas',
  },
});

/**
 * One pane. Open: the panel and its separator. Collapsed: a strip along the page's edge with the button that
 * opens it in the same place as the collapse button in the pane header (`strip`), or nothing (`hidden`).
 */
export const pane = tv({
  slots: {
    root: 'flex min-h-0 shrink-0',
    panel: 'flex min-h-0 w-(--ff-pane-size) min-w-0 flex-col overflow-auto bg-surface',
    separator: [
      'relative z-10 w-px shrink-0 cursor-col-resize bg-(--ff-color-border-default) outline-none',
      'before:absolute before:-inset-x-1 before:inset-y-0 before:content-[""]',
      'hover:bg-action focus-visible:bg-action focus-visible:outline-2 focus-visible:outline-focus data-dragging:bg-action',
    ],
    strip: [
      'relative flex w-10 shrink-0 cursor-pointer touch-none flex-col items-center border-default bg-surface pb-3',
      'text-muted transition-colors hover:bg-hover hover:text-primary data-dragging:bg-hover',
      // The inner edge can be dragged out: it lights up like the separator, with the resize cursor along it.
      'hover:border-action data-dragging:border-action',
      'after:absolute after:inset-y-0 after:w-2 after:cursor-col-resize after:content-[""]',
      focusRing,
    ],
    // The same 40px square as the header's collapse button, so the icon does not move when the pane closes.
    stripIcon: 'flex size-10 shrink-0 items-center justify-center [&_svg]:size-icon-md',
    stripLabel: 'truncate text-body-small-strong [writing-mode:vertical-rl]',
  },
  variants: {
    side: {
      start: { strip: 'border-r after:-right-1' },
      end: { strip: 'border-l after:-left-1' },
    },
    open: {
      true: {},
      false: { panel: 'hidden' },
    },
  },
  // A start pane's label reads bottom to top, as along the left edge of most tools; an end pane's top to bottom.
  compoundVariants: [{ side: 'start', class: { stripLabel: 'rotate-180' } }],
  defaultVariants: { side: 'start', open: true },
});

/** The top of a pane: the collapse button at the page's edge, then the title. */
export const paneHeader = tv({
  slots: {
    root: 'flex h-10 shrink-0 items-center gap-1 border-b border-default px-1',
    title: 'min-w-0 flex-1 truncate px-1 text-title-card text-primary',
    actions: 'flex shrink-0 items-center gap-1',
  },
  variants: {
    side: {
      start: { root: 'flex-row' },
      end: { root: 'flex-row-reverse' },
    },
  },
  defaultVariants: { side: 'start' },
});

export type PaneVariants = VariantProps<typeof pane>;
