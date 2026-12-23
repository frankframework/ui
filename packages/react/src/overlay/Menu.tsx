'use client';

import { useRef, useState, type CSSProperties, type MouseEvent, type ReactElement, type ReactNode } from 'react';
import {
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuTrigger as AriaMenuTrigger,
  Popover as AriaPopover,
  Pressable,
  Separator,
  type Key,
} from 'react-aria-components';
import { createPortal } from 'react-dom';
import { menu } from '@frankframework/ui-styles/internal';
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

export interface ContextMenuProps {
  /** MenuItem and MenuSeparator elements. */
  menu: ReactNode;
  /** Called with the id of the chosen item. Items can also have their own onAction. */
  onAction?: (id: string) => void;
  /** Accessible name of the menu, for example "Actions for Orders". */
  'aria-label': string;
  /** The area that has the menu. Make it focusable, so the keyboard can open it too (Shift+F10, the menu key). */
  children: ReactNode;
}

/**
 * A menu that opens with a right-click (or Shift+F10 or the menu key) on an area, where the pointer is.
 * It works like the dropdown menu: the first item is focused, arrow keys, typeahead, Escape, and focus returns.
 *
 * ```tsx
 * <ContextMenu aria-label="Actions for Orders" menu={<MenuItem id="rename">Rename</MenuItem>} onAction={run}>
 *   <div tabIndex={0}>Orders</div>
 * </ContextMenu>
 * ```
 */
export function ContextMenu({ menu: items, onAction, children, ...aria }: ContextMenuProps) {
  const [point, setPoint] = useState<{ x: number; y: number }>();
  const anchor = useRef<HTMLDivElement>(null);
  const styles = menu();
  const open = (event: MouseEvent) => {
    event.preventDefault();
    setPoint({ x: event.clientX, y: event.clientY });
  };
  // The menu opens at a point, the same as the CDK's context menu in Angular: an empty element there is its anchor.
  // It goes in the body: inside a transformed ancestor (a Storybook docs page, an animated drawer) `fixed` would be
  // relative to that ancestor, not the window, and the menu would open away from the pointer.
  const at: CSSProperties = { position: 'fixed', left: point?.x, top: point?.y, width: 0, height: 0 };
  return (
    <>
      <div className="contents" onContextMenu={open}>
        {children}
      </div>
      {point && createPortal(<div ref={anchor} style={at} />, document.body)}
      <AriaPopover
        triggerRef={anchor}
        isOpen={!!point}
        onOpenChange={(isOpen) => !isOpen && setPoint(undefined)}
        offset={0}
        placement="bottom start"
      >
        <AriaMenu
          {...aria}
          autoFocus="first"
          className={styles.root()}
          onAction={(key: Key) => onAction?.(String(key))}
          onClose={() => setPoint(undefined)}
        >
          {items}
        </AriaMenu>
      </AriaPopover>
    </>
  );
}
