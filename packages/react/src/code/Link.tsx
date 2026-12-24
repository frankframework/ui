'use client';

import type { ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import { Link as AriaLink, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { link } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';

export interface LinkProps extends Omit<AriaLinkProps, 'className' | 'children'> {
  /** Opens in a new tab, with an icon that shows it; screen readers hear it. */
  external?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * A link in a text. React Aria's `RouterProvider` lets it navigate inside the app. For a link that looks like a
 * button, use a Button's classes; for navigation, NavItem.
 *
 * ```tsx
 * Read the <Link href="https://frankdoc.frankframework.org" external>Frank!Doc</Link>.
 * ```
 */
export function Link({ external, className, children, ...props }: LinkProps) {
  const messages = useMessages();
  return (
    <AriaLink
      {...(external && { target: '_blank', rel: 'noreferrer' })}
      {...props}
      className={link({ class: className })}
    >
      {children}
      {external && (
        <>
          <ExternalLink aria-hidden="true" />
          <span className="sr-only"> {messages.opensInNewTab}</span>
        </>
      )}
    </AriaLink>
  );
}
