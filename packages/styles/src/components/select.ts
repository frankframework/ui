import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/**
 * Select styles. Spec: design-system/components/select.md (trigger)
 * and design-system/components/dropdown-menu.md (popup).
 *
 * Behaviour (keyboard, popup, selection) comes from the headless library of each framework
 * (Angular Aria / React Aria). Those libraries name their states differently, so states are
 * passed in as explicit variants. Usage:
 *
 *   const styles = select({ open, disabled, placeholder });
 *   styles.root()                            // classes for the outer element
 *   styles.trigger()                         // classes for the trigger
 *   styles.option({ active, selected, disabled })  // classes for one option
 */
export const select = tv({
  slots: {
    root: 'block',
    trigger: [
      'flex h-control-md w-full cursor-pointer items-center gap-2 px-inset-sm text-left',
      'rounded-md border border-control bg-surface text-body text-primary',
      // Over the border, as in the text boxes next to it.
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
    ],
    value: 'min-w-0 flex-1 truncate',
    icon: 'size-icon-md shrink-0 text-secondary',
    popup: 'w-full rounded-lg border border-default bg-surface py-1 shadow-overlay outline-none',
    list: 'outline-none',
    // Hover is styled here, not left to `active`: React Aria makes the hovered option active, Angular Aria does not.
    option:
      'flex h-option cursor-pointer items-center gap-2.5 px-inset-sm text-body text-primary outline-none select-none hover:bg-hover',
    check: 'ml-auto size-icon-md shrink-0 text-action',
  },
  variants: {
    open: {
      // The same edge as with focus: after a click the trigger does not match :focus-visible, but it is where you are.
      true: { trigger: 'outline-2 -outline-offset-2 outline-focus', icon: 'rotate-180' },
    },
    placeholder: {
      true: { value: 'text-muted' },
    },
    invalid: {
      true: { trigger: 'border-error-solid' },
    },
    disabled: {
      true: {
        trigger: 'cursor-not-allowed border-default bg-subtle text-muted',
        icon: 'text-muted',
        option: 'cursor-not-allowed text-muted hover:bg-transparent',
      },
    },
    // Per-option states: pass them to styles.option({ … }).
    active: {
      true: { option: 'bg-hover' },
    },
    selected: {
      true: { option: 'text-body-strong' },
    },
  },
});

export type SelectVariants = VariantProps<typeof select>;
