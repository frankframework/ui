import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/*
 * Overlays: dropdown menu, modal, popover and tooltip.
 * Spec: design-system/components/dropdown-menu.md, menu-item.md, modal.md (popover and tooltip have no design yet)
 *
 * The frameworks' own libraries do the behaviour (React Aria; Angular CDK menu, dialog and overlay):
 * positioning, focus, keyboard, closing with Escape. These recipes only style them.
 */

export const menu = tv({
  slots: {
    root: 'min-w-55 rounded-lg border border-default bg-surface py-1 shadow-overlay outline-none',
    item: [
      'flex h-option w-full cursor-pointer items-center gap-2.5 px-inset-sm text-left text-body text-primary outline-none select-none',
      '[&_svg]:size-icon-md [&_svg]:shrink-0 [&_svg]:text-secondary',
      // Hover and keyboard focus look the same. Opening the menu focuses the first item, also after a click, so
      // keyboard focus is marked with data-focus-visible (React Aria; FfMenuItem in Angular), not :focus-visible.
      'hover:bg-hover hover:[&_svg]:text-primary',
      'data-focus-visible:bg-hover data-focus-visible:[&_svg]:text-primary',
      // An item whose submenu is open stays marked while the pointer or focus is in the submenu.
      'aria-expanded:bg-hover',
      'aria-disabled:cursor-not-allowed aria-disabled:bg-transparent aria-disabled:text-muted aria-disabled:[&_svg]:text-muted',
    ],
    /** Room for the check mark of an item that can be on or off, also while it is off. */
    check: 'flex size-icon-md shrink-0',
    /** At the end of the item. The label is bare text before it. */
    shortcut: 'ml-auto pl-6 font-sans text-body-small text-secondary',
    chevron: 'ml-auto',
    groupLabel: 'px-inset-sm py-1 text-body-small text-secondary',
    separator: 'my-1 border-t border-default',
  },
  variants: {
    destructive: {
      true: {
        item: 'text-error [&_svg]:text-error-solid hover:[&_svg]:text-error-solid data-focus-visible:[&_svg]:text-error-solid',
      },
    },
  },
});

/** Where a submenu opens: beside its item, first item level with it (the menu's own border and padding). */
export const submenuOffset = -5;

export const modal = tv({
  slots: {
    // React: ModalOverlay. Angular: the CDK backdrop gets `backdrop`, the pane is centred by the CDK.
    overlay: 'fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4',
    backdrop: 'bg-scrim',
    dialog: [
      'flex max-h-[calc(100vh-2rem)] w-120 max-w-full flex-col rounded-lg border border-default bg-surface shadow-overlay',
      'outline-none',
    ],
    header: 'flex items-start justify-between gap-4 px-6 py-5',
    titles: 'flex min-w-0 flex-col gap-0.5',
    title: 'font-heading text-title-section text-primary',
    subtitle: 'text-body text-secondary',
    body: 'flex min-h-0 flex-col gap-4 overflow-y-auto px-6 text-body text-primary',
    footer: 'flex items-center justify-end gap-2 px-6 py-4',
  },
  variants: {
    layout: {
      // Lines between header, body and footer: for forms.
      form: { header: 'border-b border-default', body: 'py-5', footer: 'border-t border-default' },
      // A question and its answer buttons, no lines.
      confirm: { body: 'py-1' },
    },
  },
  defaultVariants: { layout: 'form' },
});

export type ModalLayout = NonNullable<VariantProps<typeof modal>['layout']>;

/**
 * Drawer: a modal along the side of the window, for details or a longer form next to what they belong to. No design yet:
 * the modal's frame at full height (#35).
 */
export const drawer = tv({
  extend: modal,
  slots: {
    overlay: 'items-stretch p-0',
    // Its own layer (will-change), like the tooltip: the text then looks the same in both frameworks.
    dialog: 'h-full max-h-none rounded-none border-y-0 will-change-transform',
    body: 'flex-1',
    // Without buttons there is no footer.
    footer: 'empty:hidden',
  },
  variants: {
    side: {
      start: { overlay: 'justify-start', dialog: 'border-l-0' },
      end: { overlay: 'justify-end', dialog: 'border-r-0' },
    },
    size: {
      sm: { dialog: 'w-90' },
      md: { dialog: 'w-120' },
      lg: { dialog: 'w-180' },
    },
  },
  defaultVariants: { side: 'end', size: 'md' },
});

export type DrawerSide = NonNullable<VariantProps<typeof drawer>['side']>;
export type DrawerSize = NonNullable<VariantProps<typeof drawer>['size']>;

/** A floating panel next to its trigger, for extra details or a small form. Extrapolated: no design yet. */
export const popover = tv({
  base: 'max-w-80 rounded-lg border border-default bg-surface p-4 text-body text-primary shadow-overlay outline-none',
});

/** A short hint on hover or keyboard focus. Extrapolated: no design yet (#19). */
export const tooltip = tv({
  // Its own layer (will-change): Chrome then draws the text the same inside the CDK's fixed overlay
  // container (Angular) and in React Aria's absolutely positioned one.
  base: 'max-w-60 rounded-md bg-inverse px-2 py-1 text-body-small text-inverse shadow-overlay will-change-transform',
});

/** Milliseconds a tooltip stays after the pointer leaves its element, to move onto the tooltip. */
export const tooltipHideDelay = 300;
