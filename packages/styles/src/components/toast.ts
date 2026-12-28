import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/**
 * Toast: a short message about something that just happened. Spec: design-system/components/toast.md
 * `toaster` is the fixed corner where toasts stack.
 */
export const toast = tv({
  slots: {
    root: 'pointer-events-auto flex w-90 items-start gap-3 rounded-lg border border-default bg-surface py-3 pr-3 pl-4 shadow-overlay',
    icon: 'size-5 shrink-0',
    body: 'flex min-w-0 flex-1 flex-col gap-0.5',
    title: 'text-body-strong text-primary',
    message: 'text-body-small text-secondary',
    /** A button below the text, its label in line with it. Not in the design yet: extrapolated (#35). */
    action: '-ml-inset-sm self-start',
  },
  variants: {
    status: {
      success: { icon: 'text-success-solid' },
      error: { icon: 'text-error-solid' },
      warning: { icon: 'text-warning-solid' },
      info: { icon: 'text-info-solid' },
    },
  },
  defaultVariants: { status: 'info' },
});

export type ToastStatus = NonNullable<VariantProps<typeof toast>['status']>;

export const toaster = tv({
  // Above modals (z-50). Angular shows it as a `popover`, for the browser's top layer: hence the resets.
  base: [
    'pointer-events-none fixed inset-auto right-4 bottom-4 z-60 flex flex-col-reverse items-end gap-2',
    'm-0 overflow-visible border-0 bg-transparent p-0',
  ],
});

/** How long a toast stays, in ms. Errors stay until closed: there is time to read them. */
export const toastDuration: Record<ToastStatus, number> = {
  success: 5000,
  info: 5000,
  warning: 8000,
  error: 0,
};
