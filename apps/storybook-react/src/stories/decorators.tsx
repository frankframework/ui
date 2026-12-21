import type { Decorator } from '@storybook/react-vite';
import { ToastProvider } from '@frankframework/ui-react';

/** Puts the story in a box, for components that take the width of their parent. */
export function inBox(className: string): Decorator {
  return (Story) => (
    <div className={className}>
      <Story />
    </div>
  );
}

/** Toasts need the provider, once at the root of an app. */
export const withToasts: Decorator = (Story) => (
  <ToastProvider>
    <Story />
  </ToastProvider>
);
