import type { ComponentProps } from 'react';
import { iconButton, type IconButtonSize, type IconButtonVariant } from '@frankframework/ui-styles/internal';

export type { IconButtonSize, IconButtonVariant };

export interface IconButtonProps extends Omit<ComponentProps<'button'>, 'aria-label'> {
  /** What the button does, for screen readers (it has no visible text). */
  label: string;
  /** Visual style. Default: `ghost`. */
  variant?: IconButtonVariant;
  /** Default: `md`. */
  size?: IconButtonSize;
}

/**
 * A square button with only an icon. Spec: design-system/components/icon-button.md
 *
 * ```tsx
 * <IconButton label="Delete" variant="danger"><Trash /></IconButton>
 * ```
 */
export function IconButton({ label, variant, size, className, type = 'button', ...props }: IconButtonProps) {
  return (
    <button type={type} aria-label={label} className={iconButton({ variant, size, class: className })} {...props} />
  );
}
