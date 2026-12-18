import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/**
 * Spinner: something is loading. Lucide's loader-circle, turning. Not in Penpot yet (#18).
 * Respects reduced motion: then it stands still.
 */
export const spinner = tv({
  base: 'shrink-0 animate-spin motion-reduce:animate-none',
  variants: {
    size: {
      sm: 'size-icon-sm',
      md: 'size-icon-md',
      lg: 'size-icon-lg',
    },
  },
  defaultVariants: { size: 'md' },
});

export type SpinnerSize = NonNullable<VariantProps<typeof spinner>['size']>;
