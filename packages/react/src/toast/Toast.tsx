'use client';

import { createContext, use, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CircleCheck, CircleX, Info, TriangleExclamationPoint, X, type LucideIcon } from 'lucide-react';
import {
  connectToaster,
  iconButton,
  toast,
  toaster,
  ToastQueue,
  type ToastOptions,
  type ToastStatus,
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';

export type { ToastOptions, ToastStatus };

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

interface ToastApi {
  /** Shows a toast; returns its id. */
  show: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

/**
 * Shows toasts anywhere below it. Put it once around the app; it renders the corner the toasts stack in, at the
 * end of <body> and above modals. A toast stays while the pointer or the focus is on it; the newest five show, older
 * ones wait for their turn.
 *
 * ```tsx
 * <ToastProvider><App /></ToastProvider>
 * // in a component:
 * const toast = useToast();
 * toast.show({ status: 'success', title: 'Configuration applied' });
 * ```
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [queue] = useState(() => new ToastQueue());
  // Not on the server, which has no <body> to render it in.
  const inBrowser = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  return (
    <ToastContext value={queue}>
      {children}
      {inBrowser && createPortal(<Toaster queue={queue} />, document.body)}
    </ToastContext>
  );
}

const noSubscription = () => () => undefined;

function Toaster({ queue }: { queue: ToastQueue }) {
  const messages = useMessages();
  const toasts = useSyncExternalStore(queue.subscribe, queue.get, queue.get);
  const region = useRef<HTMLElement>(null);
  useEffect(() => connectToaster(region.current!, queue), [queue]);
  return (
    // The data attribute: React Aria's modals leave it usable, and a click on it does not close them.
    <section
      ref={region}
      aria-label={messages.notifications}
      aria-live="polite"
      data-react-aria-top-layer="true"
      className={toaster()}
    >
      {toasts.map(({ id, status, title, message }) => (
        <Toast key={id} status={status} title={title} message={message} onClose={() => queue.dismiss(id)} />
      ))}
    </section>
  );
}

/** Shows and closes toasts. Needs a ToastProvider above it. */
export function useToast(): ToastApi {
  const api = use(ToastContext);
  if (!api) throw new Error('useToast needs a <ToastProvider> around the app.');
  return api;
}
