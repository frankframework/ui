'use client';

import { useId, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Dialog, Heading, Modal as AriaModal, ModalOverlay } from 'react-aria-components';
import { iconButton, type drawer, type modal } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { AriaNativeProps } from '../native-props.js';

/** What a modal and a drawer have in common. */
export interface DialogFrameProps extends AriaNativeProps {
  open: boolean;
  /** Called when it wants to close: Escape, the close button, or a click on the backdrop (`dismissable`). */
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  /**
   * A click on the backdrop closes it. Default: true, but not for an `alertdialog`. Turn it off for a form that would
   * lose what was typed. Escape and the close button always work.
   */
  dismissable?: boolean;
  /** Classes for the panel. */
  className?: string;
  children?: ReactNode;
}

/** The dialog of Modal and Drawer: header, body and footer on a backdrop. Not exported. */
export function DialogFrame({
  open,
  onOpenChange,
  title,
  subtitle,
  footer,
  role,
  dismissable,
  className,
  children,
  styles,
  ...props
}: DialogFrameProps & {
  footer?: ReactNode;
  role?: 'dialog' | 'alertdialog';
  styles: ReturnType<typeof modal> | ReturnType<typeof drawer>;
}) {
  const messages = useMessages();
  const subtitleId = useId();
  return (
    <ModalOverlay isOpen={open} onOpenChange={onOpenChange} isDismissable={dismissable} className={styles.overlay()}>
      <AriaModal className="max-w-full outline-none">
        <Dialog
          {...props}
          role={role}
          aria-describedby={subtitle ? subtitleId : undefined}
          className={styles.dialog({ class: className })}
        >
          <div className={styles.header()}>
            <div className={styles.titles()}>
              <Heading slot="title" className={styles.title()}>
                {title}
              </Heading>
              {subtitle && (
                <p id={subtitleId} className={styles.subtitle()}>
                  {subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label={messages.close}
              className={iconButton({ size: 'sm' })}
              onClick={() => onOpenChange(false)}
            >
              <X aria-hidden />
            </button>
          </div>
          <div className={styles.body()}>{children}</div>
          {footer && <div className={styles.footer()}>{footer}</div>}
        </Dialog>
      </AriaModal>
    </ModalOverlay>
  );
}
