'use client';

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { GripVertical } from 'lucide-react';
import {
  announce,
  hasModifier,
  moveItem,
  reorderIndexAt,
  reorderKeyAction,
  reorderList,
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';

export interface ReorderItem {
  id: string;
  label: string;
}

export interface ReorderListProps<T extends ReorderItem> extends NativeProps<'ul', 'ref'> {
  'aria-label': string;
  items: readonly T[];
  /** The new order, after a drop. The app updates `items`. */
  onReorder: (items: T[]) => void;
  /** Row content. Default: the label. */
  renderItem?: (item: T) => ReactNode;
}

interface Drag {
  id: string;
  /** The order before the drag, to put back on cancel. */
  original: readonly ReorderItem[];
  pointer: boolean;
}

/**
 * A list to put in order. Drag a row by its handle; or with the keyboard: Space or Enter on the handle picks the
 * row up, Up and Down (Home, End) move it, Space or Enter drops it and Escape or Tab puts it back. Every step is
 * announced. Our own code in both frameworks, on the shared model in @frankframework/ui-styles (ADR 0003).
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
  ...props
}: ReorderListProps<T>) {
  const id = useId();
  const messages = useMessages();
  const [drag, setDrag] = useState<Drag | null>(null);
  const [preview, setPreview] = useState<T[] | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const shown = preview ?? [...items];
  const styles = reorderList();
  // The listeners of a pointer drag, removed when it ends or when the list goes away during it.
  const listeners = useRef<AbortController>(undefined);
  useEffect(() => () => listeners.current?.abort(), []);
  // The latest state, for window listeners during a pointer drag and for keys pressed before a render.
  const latest = useRef({ shown, drag, items });
  useLayoutEffect(() => {
    latest.current = { shown, drag, items };
  });

  const handle = (itemId: string) =>
    list.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(itemId)}"] button`);
  const position = (order: readonly ReorderItem[], itemId: string) => order.findIndex((item) => item.id === itemId) + 1;

  const pickUp = (item: T, pointer: boolean) => {
    const { shown } = latest.current;
    const next = { id: item.id, original: shown, pointer };
    latest.current = { ...latest.current, drag: next };
    setDrag(next);
    setPreview(shown);
    announce(messages.reorderPickedUp(item.label, position(shown, item.id), shown.length), 'assertive');
  };

  const move = (item: T, to: number) => {
    const { shown } = latest.current;
    const from = position(shown, item.id) - 1;
    if (to === from) return;
    const next = moveItem(shown, from, to);
    latest.current = { ...latest.current, shown: next };
    setPreview(next);
    announce(messages.reorderMoved(item.label, to + 1, next.length), 'assertive');
    // The row's element moved in the DOM, which can take focus from its handle: give it back.
    requestAnimationFrame(() => handle(item.id)?.focus());
  };

  const end = (item: T, commit: boolean) => {
    const { shown, drag, items } = latest.current;
    if (!drag) return;
    const order = commit ? shown : (drag.original as T[]);
    latest.current = { ...latest.current, drag: null };
    setDrag(null);
    setPreview(null);
    const at = position(order, item.id);
    announce((commit ? messages.reorderDropped : messages.reorderCancelled)(item.label, at, order.length), 'assertive');
    if (commit && order.some((other, index) => other.id !== items[index]?.id)) onReorder([...order]);
    requestAnimationFrame(() => handle(item.id)?.focus());
  };

  const onKeyDown = (event: KeyboardEvent, item: T) => {
    if (hasModifier(event)) return;
    const { shown, drag } = latest.current;
    const grabbed = drag?.id === item.id;
    const action = reorderKeyAction(event.key, position(shown, item.id) - 1, shown.length, grabbed);
    if (!action) return;
    // Tab still moves focus on, after putting the row back.
    if (event.key !== 'Tab') event.preventDefault();
    if (action.type === 'pickUp') pickUp(item, false);
    else if (action.type === 'move') move(item, action.to);
    else end(item, action.type === 'drop');
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>, item: T) => {
    if (event.button !== 0 || latest.current.drag) return;
    event.preventDefault();
    event.currentTarget.focus();
    pickUp(item, true);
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
    };
    window.addEventListener('pointermove', onMove, { signal });
    window.addEventListener('pointerup', stop(true), { signal });
    window.addEventListener('pointercancel', stop(false), { signal });
  };

  return (
    <>
      <ul ref={list} className={styles.root({ class: className })} {...props}>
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
