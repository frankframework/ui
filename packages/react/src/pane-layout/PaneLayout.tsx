'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen } from 'lucide-react';
import {
  browserStorage,
  hasModifier,
  iconButton,
  pane,
  paneDefaults,
  paneDistance,
  paneDragAt,
  paneDragThreshold,
  paneHeader,
  paneKeyAction,
  paneLayout,
  paneStorageKey,
  parsePaneMemory,
  readPaneText,
  writePaneMemory,
  type PaneChange,
  type PaneCollapsed,
  type PaneSide,
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';

export type { PaneCollapsed, PaneSide };

/** What a pane tells the layout, for a `PaneToggle` elsewhere on the page. */
interface PaneHandle {
  label: string;
  panelId: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}

interface LayoutContextValue {
  storageKey?: string;
  panes: Partial<Record<PaneSide, PaneHandle>>;
  register: (side: PaneSide, handle: PaneHandle | undefined) => void;
}

const LayoutContext = createContext<LayoutContextValue | undefined>(undefined);

interface PaneContextValue extends PaneHandle {
  side: PaneSide;
  /** The header's collapse button, which gets focus when the pane opens. */
  registerCollapse: (button: HTMLButtonElement | null) => void;
}

const PaneContext = createContext<PaneContextValue | undefined>(undefined);

export interface PaneLayoutProps extends ComponentProps<'div'> {
  /** Remembers each pane's width and whether it is open, in localStorage under this name ("studio"). */
  storageKey?: string;
  /** In this order: `<Pane side="start">`, `<PaneMain>`, `<Pane side="end">`. Either pane can be left out. */
  children: ReactNode;
}

/**
 * A page with resizable content panes on the left and/or right and the main area in between, like an editor
 * with a tree on the left and properties on the right. Not the navigation: that is the AppLayout's sidebar.
 * No design yet (extrapolated, open for WUIDS in https://github.com/frankframework/ui/issues/35#issuecomment-7947240759): width 300 (200 to 500, 16 per arrow key), snaps
 * closed below half the minimum, 40px strip and header, icons `panel-right-*` not in the Penpot icon list.
 *
 * A pane is resized by dragging or with the arrow keys on its separator. Dragged far enough, it snaps closed to a
 * strip along the edge; click the strip or drag it out to open it again. Our own code in both frameworks, on the
 * shared model in @frankframework/ui-styles (ADR 0003).
 *
 * ```tsx
 * <PaneLayout storageKey="studio" className="h-full">
 *   <Pane side="start" label="Adapters">
 *     <PaneHeader title="Adapters" />
 *     <AdapterTree />
 *   </Pane>
 *   <PaneMain><Canvas /></PaneMain>
 *   <Pane side="end" label="Properties">
 *     <PaneHeader title="Properties" />
 *     <PropertyForm />
 *   </Pane>
 * </PaneLayout>
 * ```
 */
export function PaneLayout({ storageKey, className, children, ...props }: PaneLayoutProps) {
  const [panes, setPanes] = useState<Partial<Record<PaneSide, PaneHandle>>>({});
  // Stable: panes register in an effect that depends on it, so a new function each render would loop.
  const register = useCallback(
    (side: PaneSide, handle: PaneHandle | undefined) => setPanes((current) => ({ ...current, [side]: handle })),
    [],
  );
  return (
    <LayoutContext.Provider value={{ storageKey, panes, register }}>
      <div {...props} className={paneLayout().root({ class: className })}>
        {children}
      </div>
    </LayoutContext.Provider>
  );
}

/** The main area between the panes; it takes the width they leave. */
export function PaneMain({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={paneLayout().main({ class: className })} />;
}

export interface PaneProps extends NativeProps<'section', 'id' | 'ref'> {
  /** `start`: left. `end`: right. */
  side: PaneSide;
  /** Name of the pane: its landmark, its separator and its strip ("Adapters"). */
  label: string;
  children?: ReactNode;
  /** Width in px (controlled). */
  size?: number;
  /** Default: 300. */
  defaultSize?: number;
  onSizeChange?: (size: number) => void;
  /** Whether the pane is open (controlled). */
  open?: boolean;
  /** Default: true. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Smallest width while open, in px. Dragged below half of it, the pane closes. Default: 200. */
  min?: number;
  /** Default: 500. */
  max?: number;
  /** Px per arrow key. Default: 16. */
  step?: number;
  /** What a closed pane leaves: `strip` (default), a strip to open it again; `hidden`, nothing. */
  collapsed?: PaneCollapsed;
}

/** Nothing to listen to: only this pane changes its memory. */
const noSubscription = () => () => undefined;

/** A drag in progress: from the separator, or from the strip (a click until the pointer moves). */
type Drag = { from: 'separator'; startSize: number } | { from: 'strip'; startX: number; moved: boolean };

/** A content pane of a `PaneLayout`. Put a `PaneHeader` first for its title and collapse button. */
export function Pane({
  side,
  label,
  children,
  size: sizeProp,
  defaultSize = paneDefaults.size,
  onSizeChange,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  min = paneDefaults.min,
  max = paneDefaults.max,
  step = paneDefaults.step,
  collapsed = 'strip',
  className,
  ...props
}: PaneProps) {
  const messages = useMessages();
  const layout = useContext(LayoutContext);
  const storageKey = layout?.storageKey === undefined ? undefined : paneStorageKey(layout.storageKey, side);
  // What the last visit left. The server has no storage: it renders the defaults, and so does the browser while it
  // hydrates; React then renders again with what is stored.
  const stored = useSyncExternalStore(
    noSubscription,
    () => (storageKey ? readPaneText(browserStorage(), storageKey) : null),
    () => null,
  );
  const memory = useMemo(() => parsePaneMemory(stored, { min, max }), [stored, min, max]);
  const [defaults] = useState({ size: defaultSize, open: defaultOpen });
  // Undefined until the user changes them.
  const [ownSize, setOwnSize] = useState<number>();
  const [ownOpen, setOwnOpen] = useState<boolean>();
  const size = sizeProp ?? ownSize ?? memory?.size ?? defaults.size;
  const open = openProp ?? ownOpen ?? memory?.open ?? defaults.open;

  const panelId = `${useId()}-pane`;
  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLButtonElement>(null);
  const separator = useRef<HTMLDivElement>(null);
  const collapseButton = useRef<HTMLButtonElement>(null);
  const registerCollapse = useCallback((button: HTMLButtonElement | null) => {
    collapseButton.current = button;
  }, []);
  const drag = useRef<Drag | undefined>(undefined);
  const [dragging, setDragging] = useState<Drag['from'] | undefined>();
  // Where focus goes after this pane opens or closes, when the change came from inside it.
  const focusNext = useRef<'open' | 'closed' | undefined>(undefined);
  const styles = pane({ side, open });

  const setSize = (next: number) => {
    if (next === size) return;
    setOwnSize(next);
    onSizeChange?.(next);
  };

  const setOpen = (next: boolean) => {
    if (next === open) return;
    if (root.current?.contains(document.activeElement)) focusNext.current = next ? 'open' : 'closed';
    setOwnOpen(next);
    onOpenChange?.(next);
  };

  const apply = (change: PaneChange) => {
    if (change.open) setSize(change.size);
    setOpen(change.open);
  };

  useEffect(() => {
    // Only what the user changed: on the first render this would overwrite the memory with the defaults.
    if (storageKey && (ownSize !== undefined || ownOpen !== undefined))
      writePaneMemory(browserStorage(), storageKey, { size, open });
  }, [storageKey, ownSize, ownOpen, size, open]);

  // A PaneToggle keeps its handle over many renders; through the ref it always calls the latest `onOpenChange`.
  const latestSetOpen = useRef(setOpen);
  useEffect(() => {
    latestSetOpen.current = setOpen;
  });
  const register = layout?.register;
  useEffect(() => {
    register?.(side, { label, panelId, open, setOpen: (next) => latestSetOpen.current(next) });
    return () => register?.(side, undefined);
  }, [register, side, label, panelId, open]);

  // Focus follows the control: closed, to the strip; open, to the collapse button (or the separator).
  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = undefined;
    if (target === 'closed') strip.current?.focus();
    if (target === 'open') (collapseButton.current ?? separator.current)?.focus();
  }, [open]);

  const onSeparatorKeyDown = (event: KeyboardEvent) => {
    if (hasModifier(event)) return;
    const change = paneKeyAction(event.key, side, size, { min, max, step });
    if (!change) return;
    event.preventDefault();
    apply(change);
  };

  // The root captures the pointer: the separator or strip under it may go away mid-drag (snap closed, open).
  const startDrag = (event: PointerEvent, next: Drag) => {
    if (event.button !== 0 || !root.current) return;
    event.preventDefault();
    if (next.from === 'separator') separator.current?.focus();
    root.current.setPointerCapture(event.pointerId);
    drag.current = next;
    if (next.from === 'separator') setDragging('separator');
  };

  const onPointerMove = (event: PointerEvent) => {
    const current = drag.current;
    if (!current || !root.current) return;
    if (current.from === 'strip' && !current.moved) {
      if (Math.abs(event.clientX - current.startX) < paneDragThreshold) return;
      current.moved = true;
      setDragging('strip');
    }
    const change = paneDragAt(paneDistance(side, event.clientX, root.current.getBoundingClientRect()), {
      min,
      max,
    });
    apply(change);
    // Snapped closed while dragging: it opens again at the width it had, not at the minimum.
    if (!change.open && current.from === 'separator') setSize(current.startSize);
  };

  const endDrag = () => {
    const current = drag.current;
    drag.current = undefined;
    setDragging(undefined);
    // A press on the strip without moving is a click.
    if (current?.from === 'strip' && !current.moved) setOpen(true);
  };

  const showStrip = collapsed === 'strip' && !open;
  const showSeparator = open || dragging === 'separator';
  const Expand = side === 'start' ? PanelLeftOpen : PanelRightOpen;

  const stripButton = showStrip && (
    <button
      ref={strip}
      type="button"
      aria-label={messages.showPane(label)}
      aria-expanded={false}
      aria-controls={panelId}
      data-dragging={dragging === 'strip' || undefined}
      className={styles.strip()}
      onPointerDown={(event) => startDrag(event, { from: 'strip', startX: event.clientX, moved: false })}
      // Keyboard only: a pointer press is handled as a drag that did not move.
      onClick={(event) => event.detail === 0 && setOpen(true)}
    >
      <span className={styles.stripIcon()}>
        <Expand aria-hidden="true" />
      </span>
      <span className={styles.stripLabel()}>{label}</span>
    </button>
  );

  const separatorElement = showSeparator && (
    // A focusable separator is a widget (WAI-ARIA window splitter); the rule only knows the line.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={separator}
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-controls={panelId}
      aria-orientation="vertical"
      aria-valuenow={size}
      aria-valuemin={min}
      aria-valuemax={max}
      data-dragging={dragging !== undefined || undefined}
      className={styles.separator()}
      onKeyDown={onSeparatorKeyDown}
      onPointerDown={(event) => startDrag(event, { from: 'separator', startSize: size })}
    />
  );

  const panel = (
    <section {...props} id={panelId} aria-label={label} className={styles.panel()}>
      {children}
    </section>
  );

  return (
    <PaneContext.Provider
      value={{
        side,
        label,
        panelId,
        open,
        setOpen,
        registerCollapse,
      }}
    >
      <div
        ref={root}
        data-side={side}
        data-open={open}
        className={styles.root({ class: className })}
        style={{ '--ff-pane-size': `${size}px` } as CSSProperties}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {/* In the order they show, from the page's edge inwards, so Tab follows what you see. */}
        {side === 'start' ? (
          <>
            {stripButton}
            {panel}
            {separatorElement}
          </>
        ) : (
          <>
            {separatorElement}
            {panel}
            {stripButton}
          </>
        )}
      </div>
    </PaneContext.Provider>
  );
}

export interface PaneHeaderProps extends NativeProps<'div', 'title'> {
  /** The pane's title. */
  title: string;
  /** Heading level of the title (2 … 6). Pick the one that fits the page's outline. Default: 2. */
  level?: number;
  /** Buttons at the other end. */
  actions?: ReactNode;
}

/**
 * The top of a pane: its title, and the collapse button at the page's edge. That is where the strip's open
 * button shows when the pane is closed, so the control stays in one place.
 */
export function PaneHeader({ title, level, actions, className, ...props }: PaneHeaderProps) {
  const messages = useMessages();
  const context = useContext(PaneContext);
  if (!context) throw new Error('PaneHeader must be inside a Pane');
  const { side, label, panelId, setOpen, registerCollapse } = context;
  const styles = paneHeader({ side });
  const Collapse = side === 'start' ? PanelLeftClose : PanelRightClose;
  return (
    <div {...props} className={styles.root({ class: className })}>
      <button
        ref={registerCollapse}
        type="button"
        aria-label={messages.hidePane(label)}
        aria-expanded={true}
        aria-controls={panelId}
        className={iconButton({ variant: 'ghost', size: 'md' })}
        onClick={() => setOpen(false)}
      >
        <Collapse aria-hidden="true" />
      </button>
      <h2 aria-level={level} className={styles.title()}>
        {title}
      </h2>
      <div className={styles.actions()}>{actions}</div>
    </div>
  );
}

export interface PaneToggleProps extends NativeProps<'button'> {
  side: PaneSide;
}

/**
 * Shows and hides a pane of the `PaneLayout` around it, from elsewhere on the page (a toolbar). Needed for a
 * pane with `collapsed="hidden"`, which leaves no strip.
 */
export function PaneToggle({ side, className, onClick, ...props }: PaneToggleProps) {
  const messages = useMessages();
  const handle = useContext(LayoutContext)?.panes[side];
  if (!handle) return null;
  const Icon =
    side === 'start' ? (handle.open ? PanelLeftClose : PanelLeftOpen) : handle.open ? PanelRightClose : PanelRightOpen;
  return (
    <button
      {...props}
      type="button"
      aria-label={handle.open ? messages.hidePane(handle.label) : messages.showPane(handle.label)}
      aria-expanded={handle.open}
      aria-controls={handle.panelId}
      className={iconButton({ variant: 'ghost', size: 'md', class: className })}
      onClick={(event) => {
        onClick?.(event);
        handle.setOpen(!handle.open);
      }}
    >
      <Icon aria-hidden="true" />
    </button>
  );
}
