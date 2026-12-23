'use client';

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CircleCheck, CircleX, Info, TriangleExclamationPoint, X, type LucideIcon } from 'lucide-react';
import { iconButton, toast, toastDuration, toaster, type ToastStatus } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';

export type { ToastStatus };

const icons: Record<ToastStatus, LucideIcon> = {
  success: CircleCheck,
  error: CircleX,
  warning: TriangleExclamationPoint,
  info: Info,
};

export interface ToastProps extends NativeProps<'div', 'title'> {
  /** Default: `info`. */
  status?: ToastStatus;
  title: string;
  message?: string;
  /** Shows the close button. */
  onClose?: () => void;
}

/**
 * One toast. Usually shown through `useToast()`; render it directly only for a static example.
 * Spec: design-system/components/toast.md
 */
export function Toast({ status = 'info', title, message, onClose, className, ...props }: ToastProps) {
  const messages = useMessages();
  const styles = toast({ status });
  const Icon = icons[status];
  return (
    // Errors interrupt (alert); the rest wait for a pause (the toaster is a polite live region).
    <div role={status === 'error' ? 'alert' : undefined} className={styles.root({ class: className })} {...props}>
      <Icon className={styles.icon()} aria-hidden />
      <div className={styles.body()}>
        <p className={styles.title()}>{title}</p>
        {message && <p className={styles.message()}>{message}</p>}
      </div>
      {onClose && (
        <button type="button" aria-label={messages.close} className={iconButton({ size: 'sm' })} onClick={onClose}>
          <X aria-hidden />
        </button>
      )}
    </div>
  );
}

export interface ToastOptions {
  status?: ToastStatus;
  title: string;
  message?: string;
  /** Milliseconds before it closes by itself; 0 keeps it open. Default: 5 s, warnings 8 s, errors stay. */
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: number;
}

interface ToastApi {
  /** Shows a toast; returns its id. */
  show: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

/**
 * Shows toasts anywhere below it. Put it once around the app; it renders the corner the toasts stack in.
 *
 * ```tsx
 * <ToastProvider><App /></ToastProvider>
 * // in a component:
 * const toast = useToast();
 * toast.show({ status: 'success', title: 'Configuration applied' });
 * ```
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const messages = useMessages();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const show = useCallback(
    (options: ToastOptions) => {
      const id = nextId.current++;
      setToasts((current) => [...current, { ...options, id }]);
      const duration = options.duration ?? toastDuration[options.status ?? 'info'];
      if (duration > 0)
        timers.current.set(
          id,
          setTimeout(() => dismiss(id), duration),
        );
      return id;
    },
    [dismiss],
  );

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const api = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext value={api}>
      {children}
      <section aria-label={messages.notifications} aria-live="polite" className={toaster()}>
        {toasts.map(({ id, status, title, message }) => (
          <Toast key={id} status={status} title={title} message={message} onClose={() => dismiss(id)} />
        ))}
      </section>
    </ToastContext>
  );
}

/** Shows and closes toasts. Needs a ToastProvider above it. */
export function useToast(): ToastApi {
  const api = use(ToastContext);
  if (!api) throw new Error('useToast needs a <ToastProvider> around the app.');
  return api;
}
