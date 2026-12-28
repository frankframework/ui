'use client';

import type { ComponentProps } from 'react';
import { LoaderCircle } from 'lucide-react';
import { button, spinner, type ButtonSize, type ButtonVariant } from '@frankframework/ui-styles/internal';

export type { ButtonSize, ButtonVariant };

export interface ButtonProps extends ComponentProps<'button'> {
  /** Visual style. Default: `primary`. */
  variant?: ButtonVariant;
  /** Height and padding. Default: `md`. */
  size?: ButtonSize;
  /** Shows a spinner and ignores clicks, without greying out. A menu or popover it is the trigger of stays closed. */
  loading?: boolean;
}

/**
 * A native `<button>` with the design-system styles. Spec: design-system/components/button.md
 *
 * ```tsx
 * <Button variant="secondary"><Upload /> Upload</Button>
 * <Button loading={saving}>Save</Button>
 * ```
 */
export function Button({
  variant,
  size,
  loading = false,
  className,
  type = 'button',
  children,
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      {...(loading ? withoutPress(props) : props)}
      type={type}
      className={button({ variant, size, loading, class: className })}
      aria-disabled={loading || props['aria-disabled']}
      aria-busy={loading || props['aria-busy']}
      // While loading, clicks (also Enter and Space) do nothing, and a submit button does not submit.
      onClick={loading ? (event) => event.preventDefault() : onClick}
    >
      {loading && <LoaderCircle className={spinner()} aria-hidden />}
      {children}
    </button>
  );
}

/** Without the handlers for the start and end of a press: a menu opens with those, before there is a click. */
function withoutPress<P extends object>(props: P): P {
  const isPress = (name: string) => /^on(Pointer|Mouse|Touch|Key)(Down|Up|Start|End)$/.test(name);
  return Object.fromEntries(Object.entries(props).filter(([name]) => !isPress(name))) as P;
}
