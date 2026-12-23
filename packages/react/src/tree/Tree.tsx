'use client';

import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import {
  hasModifier,
  tree,
  treeKeyAction,
  treePath,
  Typeahead,
  visibleTreeItems,
  type TreeNode,
} from '@frankframework/ui-styles/internal';
import type { NativeProps } from '../native-props.js';

export type { TreeNode } from '@frankframework/ui-styles/internal';

export interface TreeProps<T extends TreeNode> extends NativeProps<'div'> {
  /** What the tree shows, for screen readers ("Adapters", "Files"). */
  'aria-label': string;
  /** The items; `children` makes an item open and close. Ids are unique in the whole tree. */
  items: readonly T[];
  /** Id of the selected item (controlled). */
  selected?: string;
  defaultSelected?: string;
  onSelectedChange?: (id: string) => void;
  /** Ids of the open items (controlled). Default: closed, except the path to the selected item. */
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** Content of a row, instead of its label: for an icon or a badge. Keep the label as its text. */
  renderItem?: (item: T) => ReactNode;
}

/**
 * Nested items that open and close, such as adapters, folders or configurations. One Tab stop; the arrow keys
 * move, open and close, Enter and Space select, typing goes to an item by its name. The behaviour is shared with
 * Angular (tree-model.ts in the styles package; ADR 0003). No design yet: styles are extrapolated (#35).
 *
 * ```tsx
 * <Tree aria-label="Adapters" items={adapters} selected={id} onSelectedChange={open} />
 * ```
 */
export function Tree<T extends TreeNode>({
  items,
  selected: selectedProp,
  defaultSelected,
  onSelectedChange,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  renderItem,
  className,
  ...props
}: TreeProps<T>) {
  const [ownSelected, setOwnSelected] = useState(defaultSelected);
  const selected = selectedProp ?? ownSelected;
  const [ownExpanded, setOwnExpanded] = useState<string[]>(() => {
    if (defaultExpanded) return defaultExpanded;
    const path = selected ? treePath(items, selected) : undefined;
    return path ? path.slice(0, -1) : [];
  });
  const expanded = expandedProp ?? ownExpanded;
  const visible = useMemo(() => visibleTreeItems(items, new Set(expanded)), [items, expanded]);
  const [focusedId, setFocusedId] = useState<string>();
  const elements = useRef(new Map<string, HTMLElement>());
  const typeahead = useRef(new Typeahead());

  // The Tab stop: the focused item, else the selected one if it shows, else the first that is not disabled.
  const tabStop =
    visible.find((item) => item.node.id === focusedId) ??
    visible.find((item) => item.node.id === selected) ??
    visible.find((item) => !item.node.disabled);

  const setExpanded = (next: string[]) => {
    if (expandedProp === undefined) setOwnExpanded(next);
    onExpandedChange?.(next);
  };
  const select = (id: string) => {
    if (selectedProp === undefined) setOwnSelected(id);
    onSelectedChange?.(id);
  };
  const focus = (id: string) => {
    setFocusedId(id);
    elements.current.get(id)?.focus();
  };
  const toggle = (id: string) => {
    if (!expanded.includes(id)) return setExpanded([...expanded, id]);
    setExpanded(expanded.filter((open) => open !== id));
    // Focus inside the closed item moves to it.
    if (focusedId && focusedId !== id && treePath(items, focusedId)?.includes(id)) focus(id);
  };

  const onKeyDown = (event: KeyboardEvent, id: string) => {
    if (hasModifier(event)) return;
    const action = treeKeyAction(visible, id, event.key, typeahead.current.type(event.key));
    if (!action) return;
    event.preventDefault();
    if (action.type === 'focus') focus(action.id);
    else if (action.type === 'select') select(action.id);
    else toggle(action.id);
  };

  const styles = tree();
  return (
    <div role="tree" className={styles.root({ class: className })} {...props}>
      {visible.map(({ node, level, setSize, posInSet, hasChildren, expanded: open }) => (
        <div
          key={node.id}
          ref={(element) => {
            if (element) elements.current.set(node.id, element);
            else elements.current.delete(node.id);
          }}
          role="treeitem"
          aria-level={level}
          aria-setsize={setSize}
          aria-posinset={posInSet}
          aria-expanded={hasChildren ? open : undefined}
          aria-selected={node.id === selected}
          aria-disabled={node.disabled || undefined}
          tabIndex={node.id === tabStop?.node.id ? 0 : -1}
          style={{ '--ff-tree-level': level } as CSSProperties}
          className={styles.row()}
          onFocus={() => setFocusedId(node.id)}
          onKeyDown={(event) => onKeyDown(event, node.id)}
          onClick={() => !node.disabled && select(node.id)}
        >
          <span
            aria-hidden="true"
            className={styles.toggle()}
            onClick={(event) => {
              if (!hasChildren || node.disabled) return;
              event.stopPropagation();
              toggle(node.id);
            }}
          >
            {hasChildren && <ChevronRight className={tree({ expanded: open }).chevron()} />}
          </span>
          <span className={styles.label()}>{renderItem ? renderItem(node) : node.label}</span>
        </div>
      ))}
    </div>
  );
}
