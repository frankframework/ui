'use client';

import { useId, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Dialog, Heading, Modal as AriaModal, ModalOverlay } from 'react-aria-components';
import { iconButton, modal, type ModalLayout } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { AriaNativeProps } from '../native-props.js';

export type { ModalLayout };

export interface ModalProps extends AriaNativeProps {
  open: boolean;
  /** Called when the modal wants to close: Escape, the close button, or a click on the backdrop (`dismissable`). */
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  /** `form` has lines between header, body and footer; `confirm` is a question and its buttons. Default: `form`. */
  layout?: ModalLayout;
  /** The buttons, right-aligned: Cancel first, the main action last. */
  footer: ReactNode;
  /** `alertdialog` for questions that need an answer, like confirming a delete. */
  role?: 'dialog' | 'alertdialog';
  /**
   * A click on the backdrop closes it. Default: true, but not for an `alertdialog`. Turn it off for a form that would
   * lose what was typed. Escape and the close button always work.
   */
  dismissable?: boolean;
  className?: string;
  children?: ReactNode;
}

/**
 * A dialog on top of the page. Behaviour from React Aria: focus stays inside, Escape and the backdrop
 * close it, focus returns to where it was, the page does not scroll. Spec: design-system/components/modal.md
 *
 * ```tsx
 * <Modal open={open} onOpenChange={setOpen} title="Restart Test?" layout="confirm"
 *   footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={restart}>Restart</Button></>}>
 *   The app is unavailable for about a minute.
 * </Modal>
 * ```
 */
export function Modal({
  open,
  onOpenChange,
  title,
  subtitle,
  layout,
  footer,
  role,
  dismissable = role !== 'alertdialog',
  className,
  children,
  ...props
}: ModalProps) {
  const messages = useMessages();
  const subtitleId = useId();
  const styles = modal({ layout });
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
          <div className={styles.footer()}>{footer}</div>
        </Dialog>
      </AriaModal>
    </ModalOverlay>
  );
}
