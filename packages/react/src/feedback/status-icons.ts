import { CircleCheck, CircleX, Info, TriangleExclamationPoint, type LucideIcon } from 'lucide-react';
import type { ToastStatus } from '@frankframework/ui-styles/internal';

/** The icon of a message, by its status: the same in a toast and a page banner. */
export const statusIcons: Record<ToastStatus, LucideIcon> = {
  success: CircleCheck,
  error: CircleX,
  warning: TriangleExclamationPoint,
  info: Info,
};
