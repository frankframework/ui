import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/**
 * Layout primitives: the boxes a page is built from. None of them is drawn in Penpot; they use the
 * spacing scale, the section gap of the density (24 compact, 40 comfortable) and Tailwind's default
 * breakpoints (sm 640, md 768, lg 1024, xl 1280).
 */

/** Gaps from the 4px spacing scale. `section` follows the density. */
const gap = {
  none: 'gap-0',
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8',
  section: 'gap-section',
};

/** Backgrounds, theme aware. `surface` takes the warm tint of the comfortable density. */
const background = {
  canvas: 'bg-canvas',
  surface: 'bg-surface',
  subtle: 'bg-subtle',
};

/** Centres the content with a maximum width and padding on the sides that grows with the screen. */
export const container = tv({
  base: 'mx-auto w-full px-4 sm:px-6 lg:px-8',
  variants: {
    size: {
      /** About 75 characters a line: for text to read. */
      narrow: 'max-w-3xl',
      default: 'max-w-7xl',
      wide: 'max-w-[96rem]',
      full: 'max-w-none',
    },
  },
  defaultVariants: { size: 'default' },
});

/** Children in a column or a row, with a gap between them. */
export const stack = tv({
  base: 'flex',
  variants: {
    direction: { vertical: 'flex-col', horizontal: 'flex-row' },
    gap,
    align: {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      stretch: 'items-stretch',
      baseline: 'items-baseline',
    },
    justify: { start: 'justify-start', center: 'justify-center', end: 'justify-end', between: 'justify-between' },
    wrap: { true: 'flex-wrap' },
  },
  defaultVariants: { direction: 'vertical', gap: 'md' },
});

/**
 * Children in columns. A number gives that many columns on a wide screen and fewer on a narrow one;
 * `auto` fits as many columns as there is room for, each at least `--ff-grid-min` (16rem) wide.
 * `12` is the 12-column page grid: children choose their width with `col-span-*`.
 */
export const grid = tv({
  base: 'grid',
  variants: {
    columns: {
      auto: 'grid-cols-[repeat(auto-fill,minmax(min(var(--ff-grid-min,16rem),100%),1fr))]',
      1: 'grid-cols-1',
      2: 'grid-cols-1 sm:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
      6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
      12: 'grid-cols-12',
    },
    gap,
  },
  defaultVariants: { columns: 'auto', gap: 'md' },
});

/**
 * A part of a page: an optional title, description and actions, then the content. Sections on a
 * page sit `gap-section` apart (a vertical Stack with `gap="section"`). With a background the
 * section gets room above and below; to run it across the whole width, put it outside the
 * Container and a Container inside it.
 */
export const pageSection = tv({
  slots: {
    root: 'flex flex-col gap-4',
    // Hidden when it holds nothing: no title, no description, no actions.
    header: 'flex flex-wrap items-end justify-between gap-x-4 gap-y-2 not-has-[>:not(:empty)]:hidden',
    titles: 'flex min-w-0 flex-col gap-1',
    title: 'font-heading text-title-section text-primary',
    description: 'text-body text-secondary',
    actions: 'flex shrink-0 items-center gap-2 empty:hidden',
  },
  variants: {
    background: {
      none: {},
      canvas: { root: 'bg-canvas py-section' },
      surface: { root: 'bg-surface py-section' },
      subtle: { root: 'bg-subtle py-section' },
    },
  },
  defaultVariants: { background: 'none' },
});

/** A bordered surface around content. Card is a Panel with a title. */
export const panel = tv({
  base: 'rounded-lg border border-default',
  variants: {
    padding: { none: 'p-0', sm: 'p-3', md: 'px-5 py-4', lg: 'p-6' },
    background,
  },
  defaultVariants: { padding: 'md', background: 'surface' },
});

/** A line between content. Vertical in a row, where it stretches to the row's height. */
export const divider = tv({
  base: 'm-0 shrink-0 border-0 border-default',
  variants: {
    orientation: { horizontal: 'w-full border-t', vertical: 'h-auto self-stretch border-l' },
  },
  defaultVariants: { orientation: 'horizontal' },
});

export type ContainerSize = NonNullable<VariantProps<typeof container>['size']>;
export type LayoutGap = keyof typeof gap;
export type LayoutBackground = keyof typeof background;
export type StackDirection = NonNullable<VariantProps<typeof stack>['direction']>;
export type StackAlign = NonNullable<VariantProps<typeof stack>['align']>;
export type StackJustify = NonNullable<VariantProps<typeof stack>['justify']>;
export type GridColumns = 'auto' | 1 | 2 | 3 | 4 | 6 | 12;
export type PanelPadding = NonNullable<VariantProps<typeof panel>['padding']>;
export type DividerOrientation = NonNullable<VariantProps<typeof divider>['orientation']>;
