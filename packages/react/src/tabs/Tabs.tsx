'use client';

import type { ReactNode } from 'react';
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
} from 'react-aria-components';
import { tabs } from '@frankframework/ui-styles/internal';
import type { AriaNativeProps } from '../native-props.js';

export interface TabsProps extends AriaNativeProps {
  /** Value of the selected tab (controlled). */
  selected?: string;
  defaultSelected?: string;
  onSelectedChange?: (value: string) => void;
  className?: string;
  children?: ReactNode;
}

/**
 * Views of the same thing, one at a time. No design yet: styles are extrapolated (#35).
 * Behaviour from React Aria: arrow keys move between tabs and select them, Tab goes to the panel.
 *
 * ```tsx
 * <Tabs defaultSelected="test">
 *   <TabList aria-label="Environment">
 *     <Tab value="test">Test</Tab>
 *     <Tab value="production">Production</Tab>
 *   </TabList>
 *   <TabPanel value="test">…</TabPanel>
 *   <TabPanel value="production">…</TabPanel>
 * </Tabs>
 * ```
 */
export function Tabs({ selected, defaultSelected, onSelectedChange, className, children, ...props }: TabsProps) {
  return (
    <AriaTabs
      {...props}
      selectedKey={selected}
      defaultSelectedKey={defaultSelected}
      onSelectionChange={(key) => onSelectedChange?.(String(key))}
      className={tabs().root({ class: className })}
    >
      {children}
    </AriaTabs>
  );
}

export interface TabListProps extends AriaNativeProps {
  /** What the tabs switch between. */
  'aria-label': string;
  className?: string;
  children?: ReactNode;
}

/** The row of tabs. */
export function TabList({ className, children, ...props }: TabListProps) {
  return (
    <AriaTabList className={tabs().list({ class: className })} {...props}>
      {children}
    </AriaTabList>
  );
}

export interface TabProps extends Omit<AriaNativeProps<Element>, 'id'> {
  /** Links the tab to the panel with the same value. */
  value: string;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
}

/** One tab. */
export function Tab({ value, disabled, className, children, ...props }: TabProps) {
  return (
    <AriaTab
      {...props}
      id={value}
      isDisabled={disabled}
      className={({ isSelected }) => tabs({ selected: isSelected }).tab({ class: className })}
    >
      {children}
    </AriaTab>
  );
}

export interface TabPanelProps extends Omit<AriaNativeProps, 'id'> {
  /** The value of its tab. */
  value: string;
  className?: string;
  children?: ReactNode;
}

/** The content of the tab with the same value. */
export function TabPanel({ value, className, children, ...props }: TabPanelProps) {
  return (
    <AriaTabPanel {...props} id={value} className={tabs().panel({ class: className })}>
      {children}
    </AriaTabPanel>
  );
}
