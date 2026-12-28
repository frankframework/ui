'use client';

import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { X } from 'lucide-react';
import {
  announce,
  documentTabFallback,
  documentTabDragThreshold,
  documentTabKeyAction,
  documentTabKeyMode,
  documentTabOverflow,
  documentTabScrollBy,
  documentTabs,
  moveItem,
  placeAt,
  placeItem,
  reorderIndexAt,
  sameOrder,
  type Place,
  domId,
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';
import { Tooltip } from '../overlay/Popover.js';
import { useControlled } from '../use-controlled.js';

export interface DocumentTab {
  /** Unique, and stable while the tab is open: a file path, an adapter name. */
  id: string;
  /** The text on the tab. */
  label: string;
  /** A small icon before the label, like `<FileCode />`. */
  icon?: ReactNode;
  /** More about it, as a tooltip: the full path. */
  description?: string;
}

export interface DocumentTabsProps extends NativeProps<'div'> {
  /** What the tabs are ("Open files"). */
  label: string;
  /** The open documents, in order. */
  tabs: readonly DocumentTab[];
  /** Id of the selected tab (controlled). */
  selected?: string;
  /** Default: the first tab. */
  defaultSelected?: string;
  onSelectedChange?: (id: string) => void;
  /**
   * A tab asks to close (close button, middle click, Delete). Remove it from `tabs`; the next one is selected. Without
   * it the tabs have no close button.
   */
  onTabClose?: (id: string) => void;
  /** Tabs can be put in another order: drag one with the mouse, or Ctrl or Cmd with Shift and Left or Right. */
  reorderable?: boolean;
  /** The new order, after a drop or a key. The app updates `tabs`. */
  onReorder?: (tabs: DocumentTab[]) => void;
  /** The selected document. */
  children?: ReactNode;
}

/**
 * The open documents of an editor, like a browser's tabs: closable, and the strip scrolls when they don't fit.
 * For views of one thing, use `Tabs`.
 * No design yet (extrapolated, open for WUIDS in https://github.com/frankframework/ui/issues/35#issuecomment-7947240759): tab 40 high and up to 240 wide, a 2px primary line
 * on the selected tab (Flow uses brand yellow), edge fades 16 wide, drag threshold 4px.
 *
 * The arrow keys move between tabs and open them, Home and End go to the ends, Delete closes; Tab goes to the
 * document. With `reorderable`, a tab can be dragged to another place, or moved with Ctrl or Cmd and Shift with
 * Left or Right. A close button, a middle click and Delete only ask: when the app takes the open tab out of `tabs`, its right
 * neighbour opens (or the left one at the end). Our own code in both
 * frameworks, on the shared model in @frankframework/ui-styles (ADR 0003).
 *
 * ```tsx
 * <DocumentTabs label="Open files" tabs={files} selected={path} onSelectedChange={setPath} onTabClose={closeFile}>
 *   <Editor path={path} />
 * </DocumentTabs>
 * ```
 */
export function DocumentTabs({
  label,
  tabs,
  selected: selectedProp,
  defaultSelected,
  onSelectedChange,
  onTabClose,
  reorderable = false,
  onReorder,
  children,
  className,
  ...props
}: DocumentTabsProps) {
  const messages = useMessages();
  const id = useId();
  const [wanted, setSelected, setOwn] = useControlled(selectedProp, defaultSelected, onSelectedChange);
  const ids = tabs.map((tab) => tab.id);
  // What was open and selected at the last render: when the selected tab is gone, a neighbour takes its place.
  const [last, setLast] = useState<{ ids: string[]; current?: string }>({ ids });
  const current =
    wanted !== undefined && ids.includes(wanted) ? wanted : documentTabFallback(last.ids, ids, last.current);
  if (current !== last.current || ids.join('\n') !== last.ids.join('\n')) {
    setLast({ ids, current });
    if (wanted !== undefined && wanted === last.current && wanted !== current) setOwn(current);
  }
  const list = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState({ before: false, after: false });
  // The tab that is dragged and where it goes; the app only hears of it on a drop.
  const [dragged, setDragged] = useState<{ id: string; place: Place | null } | null>(null);
  // The listeners of a drag, removed when it ends or when the tabs go away during it.
  const drag = useRef<AbortController>(undefined);
  useEffect(() => () => drag.current?.abort(), []);
  const shown = dragged ? placeItem(tabs, dragged.id, dragged.place) : tabs;
  const styles = documentTabs();

  const shortcuts =
    [onTabClose && 'Delete', reorderable && 'Control+Shift+ArrowLeft Control+Shift+ArrowRight']
      .filter(Boolean)
      .join(' ') || undefined;

  const tabId = (tab: string) => `${id}-tab-${domId(tab)}`;
  const focusTab = (tab: string) => document.getElementById(tabId(tab))?.focus();

  const select = (tab: string) => {
    if (tab !== current) setSelected(tab);
    else setOwn(tab);
  };

  // For the listeners of a drag: the tabs can change during it.
  const latest = useRef({ tabs, onReorder, select });
  useLayoutEffect(() => {
    latest.current = { tabs, onReorder, select };
  });

  // The app decides whether the tab closes (it may ask about unsaved changes first). Only when it has left `tabs`,
  // the selection and the focus move on.
  const committed = useRef<string>(undefined);
  const focused = useRef<string>(undefined);
  useEffect(() => {
    const before = committed.current;
    committed.current = current;
    if (current === undefined) return;
    if (before !== undefined && !ids.includes(before) && (selectedProp === undefined || selectedProp === before))
      onSelectedChange?.(current);
    if (focused.current === undefined || ids.includes(focused.current)) return;
    focused.current = undefined;
    // The focus was on the tab that went away; not when the app has put it somewhere else.
    if (document.activeElement === document.body) focusTab(current);
  });

  // Keys: the tab keeps focus, which moving it in the DOM can take away.
  const moveTo = (tab: string, to: number) => {
    const from = ids.indexOf(tab);
    if (to === from) return;
    const next = moveItem(tabs, from, to);
    onReorder?.(next);
    announce(messages.reorderMoved(tabs[from].label, to + 1, next.length), 'assertive');
    requestAnimationFrame(() => focusTab(tab));
  };

  const onKeyDown = (event: KeyboardEvent, tab: string) => {
    const action = documentTabKeyAction(event.key, ids, tab, documentTabKeyMode(event, reorderable));
    if (!action) return;
    event.preventDefault();
    if ('close' in action) {
      onTabClose?.(action.close);
    } else if ('move' in action) {
      moveTo(action.move, action.to);
    } else {
      select(action.select);
      focusTab(action.select);
    }
  };

  // With a mouse or pen, a tab is dragged by its whole body, once the pointer has moved a few pixels; before
  // that a press is a click. Listeners are on the window: the tab moves in the DOM while dragging, which ends
  // pointer capture. Touch scrolls the strip instead.
  const onPointerDown = (event: PointerEvent, tab: DocumentTab) => {
    const target = event.target as Element;
    if (!reorderable || event.button !== 0 || event.pointerType === 'touch' || drag.current) return;
    if (target.closest('[data-tab-close]')) return;
    const startX = event.clientX;
    let place: Place | null = null;
    let started = false;
    const listeners = new AbortController();
    drag.current = listeners;
    const onMove = (move: globalThis.PointerEvent) => {
      const strip = list.current;
      if (!strip) return;
      if (!started) {
        if (Math.abs(move.clientX - startX) < documentTabDragThreshold) return;
        started = true;
        latest.current.select(tab.id);
        setDragged({ id: tab.id, place });
      }
      strip.scrollLeft += documentTabScrollBy(move.clientX, strip.getBoundingClientRect());
      const middles = [...strip.querySelectorAll('[role="tab"]')].map((element) => {
        const rect = element.getBoundingClientRect();
        return rect.left + rect.width / 2;
      });
      const order = placeItem(latest.current.tabs, tab.id, place);
      const from = order.findIndex((item) => item.id === tab.id);
      const to = reorderIndexAt(move.clientX, middles, from);
      if (from < 0 || to === from) return;
      place = placeAt(
        order.filter((item) => item.id !== tab.id),
        to,
      );
      setDragged({ id: tab.id, place });
    };
    const stop = (commit: boolean) => () => {
      listeners.abort();
      drag.current = undefined;
      setDragged(null);
      const { tabs, onReorder } = latest.current;
      const order = placeItem(tabs, tab.id, place);
      if (!commit || sameOrder(order, tabs)) return;
      onReorder?.([...order]);
      const position = order.findIndex((item) => item.id === tab.id) + 1;
      announce(messages.reorderDropped(tab.label, position, order.length), 'assertive');
    };
    window.addEventListener('pointermove', onMove, { signal: listeners.signal });
    window.addEventListener('pointerup', stop(true), { signal: listeners.signal });
    window.addEventListener('pointercancel', stop(false), { signal: listeners.signal });
  };

  const measure = useCallback(() => {
    if (list.current) setOverflow(documentTabOverflow(list.current));
  }, []);

  // Fades follow the strip's size and the tabs in it; the mouse wheel scrolls it sideways.
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    const onWheel = (event: WheelEvent) => {
      if (event.deltaX !== 0 || element.scrollWidth <= element.clientWidth) return;
      event.preventDefault();
      element.scrollLeft += event.deltaY;
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      observer.disconnect();
      element.removeEventListener('wheel', onWheel);
    };
  }, [measure, tabs.length]);

  // The selected tab scrolls into view, also when it was opened from elsewhere.
  useEffect(() => {
    if (!current) return;
    document.getElementById(`${id}-tab-${domId(current)}`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [id, current]);

  return (
    <div {...props} className={styles.root({ class: className })}>
      <div className={styles.bar()}>
        <div aria-hidden="true" className={documentTabs({ edge: 'before', visible: overflow.before }).fade()} />
        <div ref={list} role="tablist" aria-label={label} className={styles.list()} onScroll={measure}>
          {shown.map((tab) => {
            const isSelected = tab.id === current;
            const tabStyles = documentTabs({ selected: isSelected, dragging: tab.id === dragged?.id });
            const element = (
              <div
                id={tabId(tab.id)}
                role="tab"
                aria-selected={isSelected}
                aria-controls={isSelected ? `${id}-panel` : undefined}
                aria-keyshortcuts={shortcuts}
                tabIndex={isSelected ? 0 : -1}
                className={tabStyles.tab()}
                onFocus={() => (focused.current = tab.id)}
                onClick={() => select(tab.id)}
                onKeyDown={(event) => onKeyDown(event, tab.id)}
                onPointerDown={(event) => onPointerDown(event, tab)}
                // Middle click closes, as in browsers; no autoscroll on press.
                onMouseDown={(event: MouseEvent) => event.button === 1 && event.preventDefault()}
                onAuxClick={(event: MouseEvent) => event.button === 1 && onTabClose?.(tab.id)}
              >
                {tab.icon}
                <span className={tabStyles.label()}>{tab.label}</span>
                {onTabClose && (
                  <span
                    aria-hidden="true"
                    data-tab-close=""
                    className={tabStyles.close()}
                    onClick={(event) => {
                      event.stopPropagation();
                      onTabClose(tab.id);
                    }}
                  >
                    <X />
                  </span>
                )}
              </div>
            );
            return tab.description ? (
              <Tooltip key={tab.id} content={tab.description} placement="bottom">
                {element}
              </Tooltip>
            ) : (
              <Fragment key={tab.id}>{element}</Fragment>
            );
          })}
        </div>
        <div aria-hidden="true" className={documentTabs({ edge: 'after', visible: overflow.after }).fade()} />
      </div>
      {current && (
        <div
          id={`${id}-panel`}
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={tabId(current)}
          className={styles.panel()}
        >
          {children}
        </div>
      )}
    </div>
  );
}
