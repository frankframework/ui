/**
 * The behaviour of the tree (WAI-ARIA tree pattern), without a framework. FfTree (Angular) and Tree (React)
 * render the visible items and pass keys here, so both behave the same (ADR 0003).
 *
 * The tree is one Tab stop: the focused item has tabindex 0. Up and Down go to the previous and next visible
 * item, Right opens a closed item or goes to its first child, Left closes an open item or goes to its parent,
 * Home and End go to the first and last, Enter and Space select, and typing letters goes to the next item that
 * starts with them. Disabled items are skipped.
 */

export interface TreeNode {
  /** Unique in the whole tree. */
  id: string;
  label: string;
  disabled?: boolean;
  children?: TreeNode[];
}

/** An item as rendered: the tree is drawn flat, with its level and position for screen readers. */
export interface VisibleTreeItem<T extends TreeNode = TreeNode> {
  node: T;
  /** 1 for the top level. */
  level: number;
  setSize: number;
  posInSet: number;
  parentId: string | undefined;
  hasChildren: boolean;
  expanded: boolean;
}

/** The items that show, top to bottom: the top level, and the children of every open item. */
export function visibleTreeItems<T extends TreeNode>(
  nodes: readonly T[],
  expanded: ReadonlySet<string>,
  level = 1,
  parentId?: string,
): VisibleTreeItem<T>[] {
  return nodes.flatMap((node, index) => {
    const hasChildren = (node.children?.length ?? 0) > 0;
    const isExpanded = hasChildren && expanded.has(node.id);
    const item: VisibleTreeItem<T> = {
      node,
      level,
      setSize: nodes.length,
      posInSet: index + 1,
      parentId,
      hasChildren,
      expanded: isExpanded,
    };
    return isExpanded ? [item, ...visibleTreeItems(node.children as T[], expanded, level + 1, node.id)] : [item];
  });
}

/** The ids of the item and all its ancestors' ids, to open the path to an item (for example the selected one). */
export function treePath(nodes: readonly TreeNode[], id: string): string[] | undefined {
  for (const node of nodes) {
    if (node.id === id) return [node.id];
    const below = node.children && treePath(node.children, id);
    if (below) return [node.id, ...below];
  }
  return undefined;
}

export type TreeAction =
  | { type: 'focus'; id: string }
  | { type: 'expand'; id: string }
  | { type: 'collapse'; id: string }
  | { type: 'select'; id: string };

/**
 * What a key press on the focused item does, or undefined when the tree does not use the key (then let the
 * browser have it). `typeahead` is the text typed so far, including this key, for printable keys.
 */
export function treeKeyAction(
  items: readonly VisibleTreeItem[],
  focusedId: string,
  key: string,
  typeahead?: string,
): TreeAction | undefined {
  const index = items.findIndex((item) => item.node.id === focusedId);
  const item = items[index];
  if (!item) return undefined;
  const enabled = (candidate: VisibleTreeItem | undefined) => candidate && !candidate.node.disabled;
  const focus = (candidate: VisibleTreeItem | undefined): TreeAction | undefined =>
    candidate ? { type: 'focus', id: candidate.node.id } : undefined;
  const after = items.slice(index + 1);
  const before = items.slice(0, index).reverse();

  switch (key) {
    case 'ArrowDown':
      return focus(after.find(enabled));
    case 'ArrowUp':
      return focus(before.find(enabled));
    case 'Home':
      return focus(items.find(enabled));
    case 'End':
      return focus([...items].reverse().find(enabled));
    case 'ArrowRight':
      if (!item.hasChildren) return undefined;
      if (!item.expanded) return item.node.disabled ? undefined : { type: 'expand', id: item.node.id };
      return focus(
        items[index + 1]?.parentId === item.node.id && enabled(items[index + 1]) ? items[index + 1] : undefined,
      );
    case 'ArrowLeft':
      if (item.expanded && !item.node.disabled) return { type: 'collapse', id: item.node.id };
      return focus(items.find((candidate) => candidate.node.id === item.parentId));
    case 'Enter':
      return item.node.disabled ? undefined : { type: 'select', id: item.node.id };
    case ' ':
      // A space while typing a name is part of the name.
      if (!typeahead || typeahead.length < 2)
        return item.node.disabled ? undefined : { type: 'select', id: item.node.id };
  }

  if (typeahead && key.length === 1) {
    const text = typeahead.toLocaleLowerCase();
    const starts = (candidate: VisibleTreeItem) =>
      enabled(candidate) && candidate.node.label.toLocaleLowerCase().startsWith(text);
    // The same letter again cycles through the items starting with it; more letters refine from here.
    const from = text.length > 1 ? items.slice(index) : after;
    const target = from.find(starts) ?? items.find(starts);
    return target ? focus(target) : { type: 'focus', id: item.node.id };
  }
  return undefined;
}

/** Collects typed letters; after half a second without typing it starts again. */
export class Typeahead {
  private text = '';
  private last = 0;

  constructor(private readonly delay = 500) {}

  /** The text typed so far, including `key`; undefined for keys that are not a single character. */
  type(key: string, now = Date.now()): string | undefined {
    if (key.length !== 1) return undefined;
    if (now - this.last > this.delay) this.text = '';
    // Space selects, unless it is part of a name being typed.
    if (key === ' ' && this.text === '') return undefined;
    this.last = now;
    this.text += key;
    return this.text;
  }
}
