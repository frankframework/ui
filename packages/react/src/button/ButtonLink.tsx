'use client';

import type { ReactNode } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import {
  button,
  iconButton,
  type ButtonSize,
  type ButtonVariant,
  type IconButtonSize,
  type IconButtonVariant,
} from '@frankframework/ui-styles/internal';
import type { LinkProps } from '../code/Link.js';

export interface ButtonLinkProps extends Omit<LinkProps, 'external' | 'href'> {
  href: string;
  /** Visual style. Default: `primary`. */
  variant?: ButtonVariant;
  /** Height and padding. Default: `md`. */
  size?: ButtonSize;
}

/**
 * A link that looks like a Button: it goes to another page, so it opens in a new tab and shows its address. For an
 * action, use Button. React Aria's `RouterProvider` lets it navigate inside the app.
 *
 * ```tsx
 * <ButtonLink href="/instances/new"><Plus /> New instance</ButtonLink>
 * ```
 */
export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <AriaLink {...props} className={button({ variant, size, class: className })} />;
}

export interface IconButtonLinkProps extends Omit<LinkProps, 'external' | 'href' | 'aria-label'> {
  href: string;
  /** Where it goes, for screen readers (it has no visible text). */
  label: string;
  /** Visual style. Default: `ghost`. */
  variant?: IconButtonVariant;
  /** Default: `md`. */
  size?: IconButtonSize;
  /** The icon. */
  children: ReactNode;
}

/**
 * A link that looks like an IconButton.
 *
 * ```tsx
 * <IconButtonLink href="/settings" label="Settings"><Settings /></IconButtonLink>
 * ```
 */
export function IconButtonLink({ label, variant, size, className, ...props }: IconButtonLinkProps) {
  return <AriaLink {...props} aria-label={label} className={iconButton({ variant, size, class: className })} />;
}
