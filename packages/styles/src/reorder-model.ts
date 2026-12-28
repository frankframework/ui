/**
 * Reorderable list model, shared by the React and Angular ReorderList so dragging, the keys and what screen
 * readers hear are the same in both (ADR 0003). With a pointer the handle drags; with the keyboard Space or Enter
 * on the handle picks the item up, the arrow keys move it, Space or Enter drops it and Escape puts it back.
 */

/** A copy of `items` with the item at `from` moved to `to`. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const result = [...items];
  const [item] = result.splice(from, 1);
  result.splice(Math.min(Math.max(to, 0), result.length), 0, item);
  return result;
}

export type ReorderAction = { type: 'pickUp' } | { type: 'move'; to: number } | { type: 'drop' } | { type: 'cancel' };

/** What a key on a handle does: `grabbed` when its item is picked up. `undefined`: not the list's key. */
export function reorderKeyAction(
  key: string,
  index: number,
  count: number,
  grabbed: boolean,
): ReorderAction | undefined {
  if (!grabbed) return key === ' ' || key === 'Enter' ? { type: 'pickUp' } : undefined;
  switch (key) {
    case 'ArrowUp':
      return { type: 'move', to: Math.max(index - 1, 0) };
    case 'ArrowDown':
      return { type: 'move', to: Math.min(index + 1, count - 1) };
    case 'Home':
      return { type: 'move', to: 0 };
    case 'End':
      return { type: 'move', to: count - 1 };
    case ' ':
    case 'Enter':
      return { type: 'drop' };
    case 'Escape':
    case 'Tab':
      return { type: 'cancel' };
    default:
      return undefined;
  }
}

/**
 * Where a dragged item goes for a pointer at `y`: the index among the items whose vertical middles it has passed.
 * `middles` are the middles of the items as they are laid out now, the dragged one included at `from`.
 */
export function reorderIndexAt(y: number, middles: readonly number[], from: number): number {
  let to = from;
  for (let index = 0; index < middles.length; index++) {
    if (index < from && y < middles[index]) return index;
    if (index > from && y > middles[index]) to = index;
  }
  return to;
}

/**
 * Where an item is while it is dragged. Not a copy of the whole order: the app can add or remove items during a drag,
 * and the item then goes into the list as it is at that moment.
 */
export interface Place {
  /** The id of the item before it; null at the start. */
  after: string | null;
  /** Its index, for when the item before it goes away. */
  index: number;
}

/** The place of the item at `index`. */
export function placeAt(items: readonly { id: string }[], index: number): Place {
  return { after: items[index - 1]?.id ?? null, index };
}

/** `items` with the item `id` at `place`; as they are without a place or without that item. */
export function placeItem<T extends { id: string }>(
  items: readonly T[],
  id: string,
  place: Place | null,
): readonly T[] {
  const item = items.find((other) => other.id === id);
  if (!place || !item) return items;
  const rest = items.filter((other) => other !== item);
  const before = rest.findIndex((other) => other.id === place.after);
  const index = place.after === null ? 0 : before < 0 ? place.index : before + 1;
  return [...rest.slice(0, index), item, ...rest.slice(index)];
}

/** Whether both have the same items in the same order. */
export function sameOrder(a: readonly { id: string }[], b: readonly { id: string }[]): boolean {
  return a.length === b.length && a.every((item, index) => item.id === b[index].id);
}
