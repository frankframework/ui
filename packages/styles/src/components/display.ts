import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/*
 * Small things that show data: skeleton, avatar, count badge and stat. No design yet: extrapolated from the tag, the
 * card and the tokens (#35).
 */

/** Grey shapes where content will come. The size comes from the shape, or from a class on the element. */
export const skeleton = tv({
  base: 'block animate-pulse bg-skeleton motion-reduce:animate-none forced-colors:border',
  variants: {
    shape: {
      /** A line of text. */
      text: 'h-4 w-full rounded-sm',
      circle: 'size-control-md shrink-0 rounded-full',
      block: 'h-24 w-full rounded-md',
    },
  },
  defaultVariants: { shape: 'text' },
});

export type SkeletonShape = NonNullable<VariantProps<typeof skeleton>['shape']>;

/** A person: their picture, or their initials. */
export const avatar = tv({
  slots: {
    root: [
      'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-default',
      'bg-action-subtle text-link select-none',
    ],
    image: 'size-full object-cover',
  },
  variants: {
    size: {
      sm: { root: 'size-6 text-label' },
      md: { root: 'size-8 text-body-small-strong' },
      lg: { root: 'size-12 text-title-card' },
    },
  },
  defaultVariants: { size: 'md' },
});

export type AvatarSize = NonNullable<VariantProps<typeof avatar>['size']>;

/** "Frank de Vries" → "FV", "frank" → "F": the first letter of the first and the last word. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = (word: string | undefined) => (word ? [...word][0].toUpperCase() : '');
  return first(words[0]) + (words.length > 1 ? first(words.at(-1)) : '');
}

/** A number on or next to something: unread messages, open errors. */
export const countBadge = tv({
  base: 'inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-label whitespace-nowrap tabular-nums',
  variants: {
    tone: {
      neutral: 'bg-subtle text-secondary',
      action: 'bg-action text-on-action',
      error: 'bg-error-solid text-on-action',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

export type CountBadgeTone = NonNullable<VariantProps<typeof countBadge>['tone']>;

/** 128 with a maximum of 99 → "99+". */
export function countText(count: number, max: number): string {
  return count > max ? `${max}+` : String(count);
}

/** One number that matters, with its name and how it changed. */
export const stat = tv({
  slots: {
    root: 'flex min-w-0 flex-col gap-1',
    label: 'text-body-small text-secondary',
    value: 'flex items-baseline gap-1 font-heading text-title-page text-primary tabular-nums',
    unit: 'font-sans text-body text-secondary',
    change: 'inline-flex items-center gap-1 text-body-small-strong [&_svg]:size-icon-sm [&_svg]:shrink-0',
  },
  variants: {
    tone: {
      neutral: { change: 'text-secondary' },
      good: { change: 'text-success' },
      bad: { change: 'text-error' },
    },
  },
  defaultVariants: { tone: 'neutral' },
});

export type StatTone = NonNullable<VariantProps<typeof stat>['tone']>;
export type StatTrend = 'up' | 'down' | 'flat';
