import type { ComponentProps } from 'react';
import { button, type ButtonSize, type ButtonVariant } from '@frankframework/ui-styles';

export type { ButtonSize, ButtonVariant };

export interface ButtonProps extends ComponentProps<'button'> {
  /** Visual style. Default: `primary`. */
  variant?: ButtonVariant;
  /** Height and padding. Default: `md`. */
  size?: ButtonSize;
}

/** A native `<button>` with the design-system styles. Spec: design-system/components/button.md */
export function Button({ variant, size, className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={button({ variant, size, class: className })} {...props} />;
}
