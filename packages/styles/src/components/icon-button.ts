import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/**
 * Icon button: a square button with only an icon. Spec: design-system/components/icon-button.md
 * It has no visible text, so it always needs an accessible name (`aria-label`).
 */
export const iconButton = tv({
  base: [
    'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent transition-colors',
    '[&_svg]:size-icon-md',
    'focus-visible:outline-2 focus-visible:outline-focus',
    'disabled:cursor-not-allowed disabled:border-transparent disabled:bg-transparent disabled:text-muted',
    // aria-disabled looks the same, but stays focusable (pagination at its first or last page).
    'aria-disabled:cursor-not-allowed aria-disabled:border-transparent aria-disabled:bg-transparent aria-disabled:text-muted',
  ],
  variants: {
    variant: {
      ghost: 'text-secondary hover:bg-hover hover:text-primary',
      outline: 'border-strong bg-surface text-primary hover:bg-hover',
      danger: 'text-error-solid hover:bg-error hover:text-error',
      primary: 'rounded-full bg-action text-on-action hover:bg-action-hover disabled:bg-subtle',
    },
    size: {
      sm: 'size-control-sm',
      md: 'size-control-md',
    },
  },
  defaultVariants: { variant: 'ghost', size: 'md' },
});

export type IconButtonVariants = VariantProps<typeof iconButton>;
export type IconButtonVariant = NonNullable<IconButtonVariants['variant']>;
export type IconButtonSize = NonNullable<IconButtonVariants['size']>;
