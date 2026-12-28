'use client';

import type { ReactNode } from 'react';
import { drawer, type DrawerSide, type DrawerSize } from '@frankframework/ui-styles/internal';
import { DialogFrame, type DialogFrameProps } from './DialogFrame.js';

export type { DrawerSide, DrawerSize };

export interface DrawerProps extends DialogFrameProps {
  /** The side of the window: `end` is the right in left-to-right languages. Default: `end`. */
  side?: DrawerSide;
  /** The width. Default: `md`, as wide as a modal. */
  size?: DrawerSize;
  /** The buttons, right-aligned: Cancel first, the main action last. */
  footer?: ReactNode;
}

/**
 * A dialog along the side of the window, as high as the window: the details of a row, or a form too long for a Modal.
 * Behaves like Modal. It covers the page: for details that stay next to the page while working, use SplitView.
 *
 * ```tsx
 * <Drawer open={open} onOpenChange={setOpen} title="Message 4f2a">…</Drawer>
 * ```
 */
export function Drawer({ side, size, dismissable = true, ...props }: DrawerProps) {
  return <DialogFrame {...props} role="dialog" dismissable={dismissable} styles={drawer({ side, size })} />;
}
