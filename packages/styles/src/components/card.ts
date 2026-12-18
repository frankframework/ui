import { tv } from '../tv.js';

/**
 * Card: a titled block of content on a page. Spec: design-system/components/card.md
 *
 * - Basic: title and meta text, then the content.
 * - With action: a button next to the title, and buttons in a footer.
 * - Section (`flush`): title and description, a line, then content edge to edge (a table, a list).
 */
export const card = tv({
  slots: {
    root: 'flex flex-col rounded-lg border border-default bg-surface',
    // With a button next to the title the header sits closer to the content (as drawn).
    header: ['flex items-center justify-between gap-3 px-5 py-4', 'has-[>[data-card-action]:not(:empty)]:pb-0'],
    titles: 'flex min-w-0 flex-col gap-0.5',
    title: 'text-title-card text-primary',
    description: 'text-body-small text-secondary',
    meta: 'shrink-0 text-body-small text-muted',
    action: 'flex shrink-0 items-center gap-2 empty:hidden',
    body: 'px-5 py-4',
    footer: 'flex flex-wrap items-center gap-2 border-t border-default px-5 py-4 empty:hidden',
  },
  variants: {
    /** Content edge to edge, below a line (the Section card). */
    flush: {
      true: {
        header: 'border-b border-default has-[>[data-card-action]:not(:empty)]:pb-4',
        body: 'overflow-x-auto p-0',
      },
    },
  },
});
