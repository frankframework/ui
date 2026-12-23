import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/**
 * Button styles. Spec: design-system/components/button.md
 *
 * States like hover, active, focus and disabled come from CSS pseudo-classes,
 * so they work the same in every framework without extra code.
 *
 * Icons: put a Lucide icon before or after the text; it gets the icon size and the text colour.
 * Loading: the button shows a spinner and ignores clicks, but keeps its colours.
 */
export const button = tv({
  base: [
    'inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap select-none',
    'rounded-md border border-transparent text-body-strong transition-colors',
    '[&_svg]:size-icon-md [&_svg]:shrink-0',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
    'disabled:cursor-not-allowed disabled:border-transparent disabled:bg-subtle disabled:text-muted',
  ],
  variants: {
    variant: {
      primary: 'bg-action text-on-action hover:bg-action-hover active:bg-action-pressed',
      secondary: 'border-strong bg-surface text-primary hover:bg-hover',
      ghost: 'bg-transparent text-link hover:bg-action-subtle',
      danger: 'bg-error-solid text-on-action hover:bg-error-strong',
      'danger-outline': 'border-error bg-surface text-error hover:bg-error',
    },
    loading: {
      // aria-disabled, not disabled: the button stays focusable and keeps its look.
      true: 'pointer-events-none cursor-wait',
    },
    size: {
      sm: 'h-control-sm gap-1.5 px-inset-sm',
      md: 'h-control-md gap-2 px-inset-md',
      lg: 'h-control-lg gap-2 px-inset-lg',
    },
  },
  defaultVariants: {
    loading: false,
    variant: 'primary',
    size: 'md',
  },
});

export type ButtonVariants = VariantProps<typeof button>;
export type ButtonVariant = NonNullable<ButtonVariants['variant']>;
export type ButtonSize = NonNullable<ButtonVariants['size']>;
