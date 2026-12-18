import { tv } from '../tv.js';

/**
 * Tabs: switch between views of the same thing. No design yet: extrapolated from the page header
 * and the sidebar (selected = primary text with an indigo line). See #35.
 */
export const tabs = tv({
  slots: {
    root: 'flex flex-col',
    list: 'flex gap-6 border-b border-default',
    tab: [
      '-mb-px flex h-control-md cursor-pointer items-center gap-2 border-b-2 border-transparent outline-none',
      'text-body-strong text-secondary hover:text-primary',
      'focus-visible:rounded-t-sm focus-visible:outline-2 focus-visible:outline-focus',
      'aria-disabled:cursor-not-allowed aria-disabled:text-muted',
      '[&_svg]:size-icon-md',
    ],
    panel: 'pt-4 outline-none focus-visible:outline-2 focus-visible:outline-focus',
  },
  variants: {
    selected: { true: { tab: 'border-action text-primary' } },
  },
});
