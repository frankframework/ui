'use client';

import { createContext, use, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import {
  connectToaster,
  iconButton,
  toast,
  toaster,
  ToastQueue,
  type ToastOptions,
  type ToastStatus,
} from '@frankframework/ui-styles/internal';
import { Button } from '../button/Button.js';
import { statusIcons } from '../feedback/status-icons.js';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';

export type { ToastOptions, ToastStatus };

export interface ToastProps extends NativeProps<'div', 'title'> {
  /** Default: `info`. */
  status?: ToastStatus;
  title: string;
  message?: string;
  /** Shows a button with this text, like Undo. */
  actionLabel?: string;
  onAction?: () => void;
  /** Shows the close button. */
  onClose?: () => void;
}

/**
 * One toast. Usually shown through `useToast()`; render it directly only for a static example.
 * Spec: design-system/components/toast.md
 */
export function Toast({
  status = 'info',
  title,
  message,
  actionLabel,
  onAction,
  onClose,
  className,
  ...props
}: ToastProps) {
  const messages = useMessages();
  const styles = toast({ status });
  const Icon = statusIcons[status];
  return (
    // Errors interrupt (alert); the rest wait for a pause (the toaster is a polite live region).
    <div {...props} role={status === 'error' ? 'alert' : props.role} className={styles.root({ class: className })}>
      <Icon className={styles.icon()} aria-hidden />
      <div className={styles.body()}>
        <p className={styles.title()}>{title}</p>
        {message && <p className={styles.message()}>{message}</p>}
        {actionLabel && (
          <Button variant="ghost" size="sm" className={styles.action()} onClick={onAction}>
            {actionLabel}
          </Button>
        )}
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
 * toast.show({ title: 'Secret deleted', action: { label: 'Undo', onAction: restore } });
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
      {toasts.map(({ id, status, title, message, action }) => (
        <Toast
          key={id}
          status={status}
          title={title}
          message={message}
          actionLabel={action?.label}
          onAction={() => {
            queue.dismiss(id);
            action?.onAction();
          }}
          onClose={() => queue.dismiss(id)}
        />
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
