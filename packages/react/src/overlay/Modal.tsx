'use client';

import type { ReactNode } from 'react';
import { modal, type ModalLayout } from '@frankframework/ui-styles/internal';
import { DialogFrame, type DialogFrameProps } from './DialogFrame.js';

export type { ModalLayout };

export interface ModalProps extends DialogFrameProps {
  /** `form` has lines between header, body and footer; `confirm` is a question and its buttons. Default: `form`. */
  layout?: ModalLayout;
  /** The buttons, right-aligned: Cancel first, the main action last. */
  footer: ReactNode;
  /** `alertdialog` for questions that need an answer, like confirming a delete. */
  role?: 'dialog' | 'alertdialog';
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
export function Modal({ layout, role, dismissable = role !== 'alertdialog', ...props }: ModalProps) {
  return <DialogFrame {...props} role={role} dismissable={dismissable} styles={modal({ layout })} />;
}
