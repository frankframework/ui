'use client';

import {
  createContext,
  use,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuTrigger as AriaMenuTrigger,
  Popover as AriaPopover,
  Pressable,
  Separator,
  Header,
  MenuSection as AriaMenuSection,
  SubmenuTrigger as AriaSubmenuTrigger,
  type Key,
} from 'react-aria-components';
import { createPortal } from 'react-dom';
import { Check, ChevronRight } from 'lucide-react';
import { menu, submenuOffset } from '@frankframework/ui-styles/internal';
import type { AriaNativeProps } from '../native-props.js';
import { asDomElement } from './as-dom-element.js';

/** The menu's onAction, for the items in its submenus: React Aria only calls it for the menu's own items. */
const ActionContext = createContext<((id: string) => void) | undefined>(undefined);

export interface DropdownMenuProps {
  /** The element that opens the menu, usually a Button or IconButton. */
  trigger: ReactElement;
  /** Called with the id of the chosen item. Items can also have their own onAction. */
  onAction?: (id: string) => void;
  /** Accessible name of the menu. Default: the trigger's text. */
  'aria-label'?: string;
  /** MenuItem, MenuGroup, Submenu and MenuSeparator elements. */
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
        <ActionContext value={onAction}>
          <AriaMenu
            {...aria}
            autoFocus="first"
            className={styles.root()}
            onAction={(key: Key) => onAction?.(String(key))}
          >
            {children}
          </AriaMenu>
        </ActionContext>
      </AriaPopover>
    </AriaMenuTrigger>
  );
}

export interface MenuItemProps extends Omit<AriaNativeProps, 'id' | 'onClick'> {
  /** Passed to the menu's onAction. */
  id: string;
  /** A Lucide icon before the label. */
  icon?: ReactNode;
  /** Red: for actions that delete or cannot be undone. */
  destructive?: boolean;
  disabled?: boolean;
  /** The keys that do the same, like "Ctrl+S". Only shows them: the app handles the keys. */
  shortcut?: string;
  onAction?: () => void;
  className?: string;
  children: ReactNode;
}

/** One action in a DropdownMenu. Spec: design-system/components/menu-item.md */
export function MenuItem({
  id,
  icon,
  destructive,
  disabled,
  shortcut,
  onAction,
  className,
  children,
  ...props
}: MenuItemProps) {
  const styles = menu({ destructive });
  return (
    <AriaMenuItem
      {...props}
      id={id}
      isDisabled={disabled}
      onAction={onAction}
      textValue={typeof children === 'string' ? children : undefined}
      className={styles.item({ class: className })}
    >
      {({ selectionMode, isSelected, hasSubmenu }) => (
        <>
          {selectionMode !== 'none' && (
            <span aria-hidden="true" className={styles.check()}>
              {isSelected && <Check />}
            </span>
          )}
          {icon}
          {children}
          {shortcut && <kbd className={styles.shortcut()}>{shortcut}</kbd>}
          {hasSubmenu && <ChevronRight aria-hidden="true" className={styles.chevron()} />}
        </>
      )}
    </AriaMenuItem>
  );
}

export interface SubmenuProps extends Omit<MenuItemProps, 'destructive' | 'shortcut' | 'onAction' | 'children'> {
  /** The text of the item that opens the submenu. */
  label: string;
  /** MenuItem, MenuGroup, Submenu and MenuSeparator elements. Choosing one calls the outer menu's onAction. */
  children: ReactNode;
}

/**
 * An item that opens another menu beside it: with the pointer, Enter or the right arrow key; the left arrow key closes
 * it. One level is enough for most menus.
 *
 * ```tsx
 * <Submenu id="export" label="Export as">
 *   <MenuItem id="csv">CSV</MenuItem>
 * </Submenu>
 * ```
 */
export function Submenu({ label, children, ...item }: SubmenuProps) {
  const onAction = use(ActionContext);
  return (
    <AriaSubmenuTrigger>
      <MenuItem {...item}>{label}</MenuItem>
      <AriaPopover offset={0} crossOffset={submenuOffset}>
        <AriaMenu className={menu().root()} onAction={(key: Key) => onAction?.(String(key))}>
          {children}
        </AriaMenu>
      </AriaPopover>
    </AriaSubmenuTrigger>
  );
}

interface MenuGroupBase extends AriaNativeProps<HTMLElement> {
  /** A heading above the items. */
  label: string;
  className?: string;
  /** MenuItem elements. */
  children: ReactNode;
}

export type MenuGroupProps = MenuGroupBase &
  (
    | { selectionMode?: undefined; selected?: undefined; onSelectedChange?: undefined }
    | {
        /** The items are on or off: any number of them (`multiple`), or exactly one (`single`). */
        selectionMode: 'single' | 'multiple';
        /** The ids of the items that are on. */
        selected: readonly string[];
        onSelectedChange: (selected: string[]) => void;
      }
  );

/**
 * Items under a heading. With a `selectionMode` the items show a check mark while they are on. The menu stays open
 * while switching several items (Enter closes it), and closes after choosing one of `single`.
 *
 * ```tsx
 * <MenuGroup label="Columns" selectionMode="multiple" selected={columns} onSelectedChange={setColumns}>
 *   <MenuItem id="name">Name</MenuItem>
 * </MenuGroup>
 * ```
 */
export function MenuGroup({
  label,
  selectionMode,
  selected,
  onSelectedChange,
  className,
  children,
  ...props
}: MenuGroupProps) {
  return (
    <AriaMenuSection
      {...props}
      className={className}
      selectionMode={selectionMode ?? 'none'}
      selectedKeys={selected}
      disallowEmptySelection={selectionMode === 'single'}
      onSelectionChange={(keys) => keys !== 'all' && onSelectedChange?.([...keys].map(String))}
    >
      <Header className={menu().groupLabel()}>{label}</Header>
      {children}
    </AriaMenuSection>
  );
}

/** A line between groups of menu items. */
export function MenuSeparator({ className, ...props }: AriaNativeProps<HTMLElement> & { className?: string }) {
  return <Separator {...props} className={menu().separator({ class: className })} />;
}

export interface ContextMenuProps {
  /** MenuItem, MenuGroup, Submenu and MenuSeparator elements. */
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
    // Another one inside this area has opened, or the app did something of its own. Or it comes from a dialog that is
    // rendered inside the area, but is elsewhere on the page.
    if (event.defaultPrevented || !event.currentTarget.contains(event.target as Node)) return;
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
        <ActionContext value={onAction}>
          <AriaMenu
            {...aria}
            autoFocus="first"
            className={styles.root()}
            onAction={(key: Key) => onAction?.(String(key))}
            onClose={() => setPoint(undefined)}
          >
            {items}
          </AriaMenu>
        </ActionContext>
      </AriaPopover>
    </>
  );
}
