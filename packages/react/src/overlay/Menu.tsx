import type { ReactElement, ReactNode } from 'react';
import {
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuTrigger as AriaMenuTrigger,
  Popover as AriaPopover,
  Pressable,
  Separator,
  type Key,
} from 'react-aria-components';
import { menu } from '@frankframework/ui-styles';
import { asDomElement } from './as-dom-element.js';

export interface DropdownMenuProps {
  /** The element that opens the menu, usually a Button or IconButton. */
  trigger: ReactElement;
  /** Called with the id of the chosen item. Items can also have their own onAction. */
  onAction?: (id: string) => void;
  /** Accessible name of the menu. Default: the trigger's text. */
  'aria-label'?: string;
  /** MenuItem and MenuSeparator elements. */
  children: ReactNode;
}

/**
 * A list of actions that opens from a button. Behaviour from React Aria: arrow keys, typeahead,
 * Escape and focus return. Spec: design-system/components/dropdown-menu.md
 *
 * ```tsx
 * <DropdownMenu trigger={<Button variant="secondary">Actions</Button>} onAction={run}>
 *   <MenuItem id="download" icon={<Download />}>Download configuration</MenuItem>
 *   <MenuSeparator />
 *   <MenuItem id="delete" destructive>Delete version</MenuItem>
 * </DropdownMenu>
 * ```
 */
export function DropdownMenu({ trigger, onAction, children, ...aria }: DropdownMenuProps) {
  const styles = menu();
  return (
    <AriaMenuTrigger>
      <Pressable>{asDomElement(trigger)}</Pressable>
      <AriaPopover offset={4} placement="bottom start">
        {/* First item focused also after a click, like the Angular CDK menu: arrow keys then start there. */}
        <AriaMenu
          {...aria}
          autoFocus="first"
          className={styles.root()}
          onAction={(key: Key) => onAction?.(String(key))}
        >
          {children}
        </AriaMenu>
      </AriaPopover>
    </AriaMenuTrigger>
  );
}

export interface MenuItemProps {
  /** Passed to the menu's onAction. */
  id: string;
  /** A Lucide icon before the label. */
  icon?: ReactNode;
  /** Red: for actions that delete or cannot be undone. */
  destructive?: boolean;
  disabled?: boolean;
  onAction?: () => void;
  children: ReactNode;
}

/** One action in a DropdownMenu. Spec: design-system/components/menu-item.md */
export function MenuItem({ id, icon, destructive, disabled, onAction, children }: MenuItemProps) {
  return (
    <AriaMenuItem
      id={id}
      isDisabled={disabled}
      onAction={onAction}
      textValue={typeof children === 'string' ? children : undefined}
      className={menu({ destructive }).item()}
    >
      {icon}
      {children}
    </AriaMenuItem>
  );
}

/** A line between groups of menu items. */
export function MenuSeparator() {
  return <Separator className={menu().separator()} />;
}
