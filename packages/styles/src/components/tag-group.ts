import { tv } from '../tv.js';

/**
 * Tag group: tags that can be selected (filters) or removed (labels on an item). The tags look like the Tag
 * (design-system/components/tag.md), but are 24px high, the smallest target for a pointer (WCAG 2.5.8).
 * Selected: indigo, as the tag's indigo tone. No design for the interactive tag yet: extrapolated (#35).
 */
export const tagGroup = tv({
  slots: {
    root: 'flex flex-col gap-1.5',
    label: 'text-label text-secondary',
    list: 'flex flex-wrap gap-2 outline-none',
    tag: [
      'inline-flex h-6 cursor-default items-center gap-1 rounded-full border border-transparent bg-subtle px-2.5',
      'text-label whitespace-nowrap text-secondary select-none not-data-focus-visible:outline-none',
      // Keyboard focus: data-focus-visible, as in menus (React Aria's mark; FfTagGroup sets it in Angular).
      'data-focus-visible:outline-2 data-focus-visible:outline-offset-1 data-focus-visible:outline-focus',
      'aria-disabled:cursor-not-allowed aria-disabled:text-muted',
    ],
    remove: [
      'relative -me-1 flex size-4 cursor-pointer items-center justify-center rounded-full text-current',
      // 24 by 24 to click on, as high as the tag (WCAG 2.5.8).
      'after:absolute after:-inset-1',
      // A tint of the text: bg-hover is the colour of the tag itself, so it would not show.
      'hover:bg-current/20 [&_svg]:size-3',
    ],
    empty: 'text-body-small text-muted',
  },
  variants: {
    selectable: { true: { tag: 'cursor-pointer hover:bg-hover hover:text-primary' } },
    selected: { true: { tag: 'border-action bg-action-subtle text-link hover:bg-action-subtle hover:text-link' } },
  },
});
