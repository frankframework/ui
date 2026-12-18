import { tv } from '../tv.js';

/**
 * Empty state: shown where content will appear, with what to do next.
 * Spec: design-system/components/empty-state.md
 */
export const emptyState = tv({
  slots: {
    root: 'flex flex-col items-center gap-3 px-6 py-10 text-center',
    icon: 'flex size-12 items-center justify-center rounded-full bg-subtle text-secondary [&_svg]:size-5',
    title: 'text-title-card text-primary',
    description: 'max-w-[432px] text-body text-secondary',
    action: 'mt-1 flex gap-2',
  },
});
