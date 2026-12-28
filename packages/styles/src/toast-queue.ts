import { toastDuration, type ToastStatus } from './components/toast.js';

/** Toasts on the screen at once: more would run off it. */
export const toastLimit = 5;

export interface ToastOptions {
  status?: ToastStatus;
  title: string;
  message?: string;
  /** A button in the toast, like Undo. It also closes the toast. */
  action?: { label: string; onAction: () => void };
  /** Milliseconds before it closes by itself; 0 keeps it open. Default: 5 s, warnings 8 s, errors and toasts with an action stay. */
  duration?: number;
}

export interface ToastItem extends ToastOptions {
  id: number;
}

interface Timer {
  /** Milliseconds still to go. */
  left: number;
  startedAt: number;
  handle?: ReturnType<typeof setTimeout>;
}

/** Why the time stands still: the pointer or the focus is on the toasts, or there is no toaster. */
type PauseReason = 'hover' | 'focus' | 'gone';

/**
 * The toasts of an app, shared by the React provider and the Angular service. Only the newest few show; older ones
 * wait and come back when those close, so an error is never lost. Time stands still while the pointer or the focus is
 * on the toasts, and for toasts that wait.
 */
export class ToastQueue {
  private items: readonly ToastItem[] = [];
  private visible: readonly ToastItem[] = [];
  private nextId = 0;
  private readonly timers = new Map<number, Timer>();
  private readonly paused = new Set<PauseReason>();
  private readonly listeners = new Set<() => void>();

  /** The toasts that show, oldest first. */
  readonly get = (): readonly ToastItem[] => this.visible;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  readonly show = (options: ToastOptions): number => {
    const id = this.nextId++;
    const duration = options.duration ?? (options.action ? 0 : toastDuration[options.status ?? 'info']);
    if (duration > 0) this.timers.set(id, { left: duration, startedAt: 0 });
    this.update([...this.items, { ...options, id }]);
    return id;
  };

  readonly dismiss = (id: number): void => {
    clearTimeout(this.timers.get(id)?.handle);
    this.timers.delete(id);
    this.update(this.items.filter((item) => item.id !== id));
  };

  /** Stops the time, until `resume` with the same reason. */
  readonly pause = (reason: PauseReason): void => {
    this.paused.add(reason);
    this.run();
  };

  readonly resume = (reason: PauseReason): void => {
    this.paused.delete(reason);
    this.run();
  };

  private update(items: readonly ToastItem[]): void {
    this.items = items;
    this.visible = items.slice(-toastLimit);
    this.run();
    for (const listener of this.listeners) listener();
  }

  /** Starts or stops each timer, by whether its toast shows and nothing pauses. */
  private run(): void {
    for (const [id, timer] of this.timers) {
      const shouldRun = this.paused.size === 0 && this.visible.some((item) => item.id === id);
      if (shouldRun && timer.handle === undefined) {
        timer.startedAt = Date.now();
        timer.handle = setTimeout(() => this.dismiss(id), timer.left);
      } else if (!shouldRun && timer.handle !== undefined) {
        clearTimeout(timer.handle);
        timer.handle = undefined;
        timer.left = Math.max(timer.left - (Date.now() - timer.startedAt), 0);
      }
    }
  }
}

/**
 * What the toaster element does besides showing the toasts, the same in both frameworks: the time stands still while
 * the pointer or the focus is on it, and focus does not get lost with a toast that closes. Returns the clean-up.
 */
export function connectToaster(element: HTMLElement, queue: ToastQueue): () => void {
  const listeners = new AbortController();
  const { signal } = listeners;
  const document = element.ownerDocument;
  /** Where the focus was before it came to the toasts. */
  let before: HTMLElement | null = null;

  element.addEventListener('pointerenter', () => queue.pause('hover'), { signal });
  element.addEventListener('pointerleave', () => queue.resume('hover'), { signal });
  const onFocusIn = ({ relatedTarget }: FocusEvent) => {
    if (relatedTarget instanceof HTMLElement && !element.contains(relatedTarget)) before = relatedTarget;
    queue.pause('focus');
  };
  const onFocusOut = ({ relatedTarget }: FocusEvent) => {
    if (!element.contains(relatedTarget as Node | null)) queue.resume('focus');
  };
  element.addEventListener('focusin', onFocusIn, { signal });
  element.addEventListener('focusout', onFocusOut, { signal });
  // A close button: before its toast goes, focus moves to the next one (with the keyboard) or back to the page.
  const onClick = (event: MouseEvent) => {
    const active = document.activeElement;
    if (!element.contains(active) || !(event.target as Element).closest('button')) return;
    const buttons = [...element.querySelectorAll('button')];
    const next = event.detail === 0 && buttons[(buttons.indexOf(active as HTMLButtonElement) + 1) % buttons.length];
    if (next && next !== active) next.focus();
    else if (before?.isConnected) before.focus();
  };
  element.addEventListener('click', onClick, { signal });
  // A toast that goes away under the pointer or with the focus: browsers do not always report that.
  const unsubscribe = queue.subscribe(() =>
    requestAnimationFrame(() => {
      if (!element.matches(':hover')) queue.resume('hover');
      if (!element.contains(document.activeElement)) queue.resume('focus');
    }),
  );
  queue.resume('gone');
  return () => {
    listeners.abort();
    unsubscribe();
    queue.pause('gone');
  };
}
