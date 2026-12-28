'use client';

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { GripVertical } from 'lucide-react';
import {
  announce,
  hasModifier,
  placeAt,
  placeItem,
  reorderIndexAt,
  sameOrder,
  type Place,
  reorderKeyAction,
  reorderList,
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import { mergeRefs } from '../merge-props.js';
import type { NativeProps } from '../native-props.js';

export interface ReorderItem {
  id: string;
  label: string;
}

export interface ReorderListProps<T extends ReorderItem> extends NativeProps<'ul'> {
  'aria-label': string;
  items: readonly T[];
  /** The new order, after a drop. The app updates `items`. */
  onReorder: (items: T[]) => void;
  /** Row content. Default: the label. */
  renderItem?: (item: T) => ReactNode;
}

interface Drag {
  id: string;
  /** Where it goes; null while it has not moved. */
  place: Place | null;
}

/**
 * A list to put in order. Drag a row by its handle; or with the keyboard: Space or Enter on the handle picks the
 * row up, Up and Down (Home, End) move it, Space or Enter drops it; Escape, or leaving it, puts it back. Every step is
 * announced. When `items` changes meanwhile, the row goes into the list as it is then. Our own code in both frameworks, on the shared model in @frankframework/ui-styles (ADR 0003).
 *
 * ```tsx
 * <ReorderList aria-label="Pipeline" items={pipes} onReorder={setPipes} />
 * ```
 */
export function ReorderList<T extends ReorderItem>({
  items,
  onReorder,
  renderItem,
  className,
  ref,
  ...props
}: ReorderListProps<T>) {
  const id = useId();
  const messages = useMessages();
  const [drag, setDrag] = useState<Drag | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const root = useMemo(() => mergeRefs(list, ref), [ref]);
  const shown = drag ? placeItem(items, drag.id, drag.place) : items;
  // The row that is moved went away: nothing to drop any more (set while rendering, so it stays so when it comes back).
  if (drag && !items.some((item) => item.id === drag.id)) setDrag(null);
  const styles = reorderList();
  // The listeners of a pointer drag, removed when it ends or when the list goes away during it.
  const listeners = useRef<AbortController>(undefined);
  const byPointer = useRef(false);
  useEffect(() => () => listeners.current?.abort(), []);
  // The latest state, for window listeners during a pointer drag and for keys pressed before a render.
  const latest = useRef({ shown, drag, items, onReorder });
  useLayoutEffect(() => {
    latest.current = { shown, drag, items, onReorder };
  });

  const handle = (itemId: string) =>
    list.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(itemId)}"] button`);
  const position = (order: readonly ReorderItem[], itemId: string) => order.findIndex((item) => item.id === itemId) + 1;

  const pickUp = (item: T) => {
    const { shown } = latest.current;
    const next = { id: item.id, place: null };
    latest.current = { ...latest.current, drag: next };
    setDrag(next);
    announce(messages.reorderPickedUp(item.label, position(shown, item.id), shown.length), 'assertive');
  };

  const move = (item: T, to: number) => {
    const { shown, drag } = latest.current;
    const from = position(shown, item.id) - 1;
    if (!drag || from < 0 || to === from) return;
    const place = placeAt(
      shown.filter((other) => other.id !== item.id),
      to,
    );
    const next = placeItem(shown, item.id, place);
    latest.current = { ...latest.current, shown: next, drag: { ...drag, place } };
    setDrag(latest.current.drag);
    announce(messages.reorderMoved(item.label, to + 1, next.length), 'assertive');
    // The row's element moved in the DOM, which can take focus from its handle: give it back.
    requestAnimationFrame(() => handle(item.id)?.focus());
  };

  const end = (item: T, commit: boolean) => {
    const { shown, drag, items, onReorder } = latest.current;
    if (!drag) return;
    const order = commit ? shown : items;
    latest.current = { ...latest.current, shown: order, drag: null };
    setDrag(null);
    const at = position(order, item.id);
    announce((commit ? messages.reorderDropped : messages.reorderCancelled)(item.label, at, order.length), 'assertive');
    if (!sameOrder(order, items)) onReorder([...order]);
    // Not when the focus has gone on (Tab, a click somewhere else).
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) handle(item.id)?.focus();
    });
  };

  const onKeyDown = (event: KeyboardEvent, item: T) => {
    if (hasModifier(event)) return;
    const { shown, drag } = latest.current;
    const grabbed = drag?.id === item.id;
    const action = reorderKeyAction(event.key, position(shown, item.id) - 1, shown.length, grabbed);
    if (!action) return;
    // Tab still moves focus on, after putting the row back.
    if (event.key !== 'Tab') event.preventDefault();
    if (action.type === 'pickUp') pickUp(item);
    else if (action.type === 'move') move(item, action.to);
    else end(item, action.type === 'drop');
  };

  // Picked up with a key and then left: as Escape, or the row would hang in the air. Another window that gets the focus
  // is no reason: the handle is still the active element then.
  const onBlur = (event: FocusEvent, item: T) => {
    if (byPointer.current || latest.current.drag?.id !== item.id) return;
    if (document.activeElement !== event.currentTarget) end(item, false);
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>, item: T) => {
    if (event.button !== 0 || latest.current.drag) return;
    event.preventDefault();
    event.currentTarget.focus();
    byPointer.current = true;
    pickUp(item);
    // On the window: the row moves in the DOM while dragging, which ends pointer capture on the handle.
    const onMove = (moveEvent: globalThis.PointerEvent) => {
      if (!list.current) return;
      const middles = [...list.current.children].map((row) => {
        const rect = row.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      move(item, reorderIndexAt(moveEvent.clientY, middles, position(latest.current.shown, item.id) - 1));
    };
    const controller = new AbortController();
    listeners.current = controller;
    const { signal } = controller;
    const stop = (commit: boolean) => () => {
      controller.abort();
      end(item, commit);
      byPointer.current = false;
    };
    window.addEventListener('pointermove', onMove, { signal });
    window.addEventListener('pointerup', stop(true), { signal });
    window.addEventListener('pointercancel', stop(false), { signal });
  };

  return (
    <>
      <ul {...props} ref={root} className={styles.root({ class: className })}>
        {shown.map((item) => {
          const grabbed = drag?.id === item.id;
          return (
            <li key={item.id} data-id={item.id} data-grabbed={grabbed || undefined} className={styles.item()}>
              <button
                type="button"
                aria-label={messages.reorder(item.label)}
                aria-describedby={`${id}-instructions`}
                aria-pressed={grabbed}
                className={styles.handle()}
                onKeyDown={(event) => onKeyDown(event, item)}
                onPointerDown={(event) => onPointerDown(event, item)}
                onBlur={(event) => onBlur(event, item)}
              >
                <GripVertical aria-hidden="true" />
              </button>
              <span className={styles.content()}>{renderItem ? renderItem(item) : item.label}</span>
            </li>
          );
        })}
      </ul>
      <span id={`${id}-instructions`} hidden>
        {messages.reorderInstructions}
      </span>
    </>
  );
}
