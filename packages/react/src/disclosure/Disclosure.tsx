'use client';

import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import {
  Button as AriaButton,
  Disclosure as AriaDisclosure,
  DisclosureGroup as AriaDisclosureGroup,
  DisclosurePanel as AriaDisclosurePanel,
  Heading,
} from 'react-aria-components';
import { accordion, disclosure } from '@frankframework/ui-styles/internal';
import type { AriaNativeProps } from '../native-props.js';

export interface DisclosureProps extends Omit<AriaNativeProps, 'id'> {
  /** The text of the button that opens and closes it. */
  title: ReactNode;
  /** Heading level of the title (h2 … h6). Pick the one that fits the page's outline. Default: 3. */
  level?: 2 | 3 | 4 | 5 | 6;
  /** Open (controlled). In an accordion, use the accordion's `expanded` instead. */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Its name in the accordion's `expanded` list. */
  value?: string;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
}

/**
 * A heading that shows and hides the content below it. Behaviour from React Aria: the title is a button in a
 * heading, with `aria-expanded`; Enter and Space toggle it. The closed content is `hidden="until-found"`, so the
 * browser's find-in-page still finds it and opens it. No design yet: styles are extrapolated (#35).
 *
 * ```tsx
 * <Disclosure title="Advanced settings">…</Disclosure>
 * ```
 */
export function Disclosure({
  title,
  level = 3,
  expanded,
  defaultExpanded,
  onExpandedChange,
  value,
  disabled,
  className,
  children,
  ...props
}: DisclosureProps) {
  return (
    <AriaDisclosure
      {...props}
      id={value}
      isExpanded={expanded}
      defaultExpanded={defaultExpanded}
      onExpandedChange={onExpandedChange}
      isDisabled={disabled}
      className={disclosure().root({ class: className })}
    >
      {({ isExpanded }) => {
        const styles = disclosure({ expanded: isExpanded });
        return (
          <>
            <Heading level={level} className={styles.heading()}>
              <AriaButton slot="trigger" className={styles.trigger()}>
                <ChevronRight aria-hidden="true" className={styles.chevron()} />
                {title}
              </AriaButton>
            </Heading>
            <AriaDisclosurePanel className={styles.panel()}>{children}</AriaDisclosurePanel>
          </>
        );
      }}
    </AriaDisclosure>
  );
}

export interface AccordionProps extends AriaNativeProps {
  /** More than one open at a time. Default: opening one closes the others. */
  multiple?: boolean;
  /** The `value`s of the open disclosures (controlled). */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  className?: string;
  /** Disclosure elements, each with a `value`. */
  children?: ReactNode;
}

/**
 * A stack of disclosures, by default one open at a time.
 *
 * ```tsx
 * <Accordion defaultExpanded={['general']}>
 *   <Disclosure value="general" title="General">…</Disclosure>
 *   <Disclosure value="network" title="Network">…</Disclosure>
 * </Accordion>
 * ```
 */
export function Accordion({
  multiple,
  expanded,
  defaultExpanded,
  onExpandedChange,
  className,
  children,
  ...props
}: AccordionProps) {
  return (
    <AriaDisclosureGroup
      {...props}
      allowsMultipleExpanded={multiple}
      expandedKeys={expanded}
      defaultExpandedKeys={defaultExpanded}
      onExpandedChange={(keys) => onExpandedChange?.([...keys].map(String))}
      className={accordion({ class: className })}
    >
      {children}
    </AriaDisclosureGroup>
  );
}
