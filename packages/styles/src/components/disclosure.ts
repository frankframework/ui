import { tv } from '../tv.js';

const focusRing = 'focus-visible:outline-2 focus-visible:outline-focus';

/**
 * Disclosure: a heading that shows and hides the content below it. An accordion is a stack of them.
 * No design yet: extrapolated from the card and the table's row details (#35).
 */
export const disclosure = tv({
  slots: {
    root: 'border-b border-default',
    heading: 'm-0',
    trigger: [
      'flex w-full cursor-pointer items-center gap-2 rounded-sm py-3 text-left text-body-strong text-primary',
      'hover:text-link',
      focusRing,
      'disabled:cursor-not-allowed disabled:text-muted aria-disabled:cursor-not-allowed aria-disabled:text-muted',
    ],
    chevron: 'size-icon-md shrink-0 text-secondary transition-transform motion-reduce:transition-none',
    // No room below while closed: the panel is hidden="until-found", which hides what is in it but not its padding.
    panel: 'text-body text-primary not-[[hidden]]:pb-4',
  },
  variants: {
    expanded: { true: { chevron: 'rotate-90' } },
  },
});

/** A stack of disclosures. */
export const accordion = tv({
  base: 'flex flex-col border-t border-default',
});
