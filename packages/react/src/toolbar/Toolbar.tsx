import { createContext, useContext, type ReactNode } from 'react';
import { Separator, Toolbar as AriaToolbar } from 'react-aria-components';
import { toolbar } from '@frankframework/ui-styles';

const OrientationContext = createContext<'horizontal' | 'vertical'>('horizontal');

export interface ToolbarProps {
  /** What the buttons work on, for screen readers ("Canvas", "Text formatting"). */
  'aria-label': string;
  orientation?: 'horizontal' | 'vertical';
  id?: string;
  className?: string;
  /** Buttons, icon buttons and ToolbarSeparators. */
  children?: ReactNode;
}

/**
 * A row of buttons that is one stop for the Tab key. Behaviour from React Aria: the arrow keys move between the
 * buttons (left and right, or up and down when vertical) and stop at the ends; Tab leaves the toolbar; coming
 * back with the keyboard returns to the button used last. No design yet: extrapolated (#35).
 *
 * ```tsx
 * <Toolbar aria-label="Canvas">
 *   <IconButton label="Zoom in"><ZoomIn /></IconButton>
 *   <IconButton label="Zoom out"><ZoomOut /></IconButton>
 *   <ToolbarSeparator />
 *   <Button variant="ghost">Fit</Button>
 * </Toolbar>
 * ```
 */
export function Toolbar({ orientation = 'horizontal', className, children, ...aria }: ToolbarProps) {
  return (
    <AriaToolbar {...aria} orientation={orientation} className={toolbar().root({ class: className })}>
      <OrientationContext.Provider value={orientation}>{children}</OrientationContext.Provider>
    </AriaToolbar>
  );
}

/** A line between groups of buttons in a toolbar. */
export function ToolbarSeparator({ className }: { className?: string }) {
  // Across the toolbar: a vertical line in a horizontal toolbar.
  const across = useContext(OrientationContext) === 'horizontal' ? 'vertical' : 'horizontal';
  return <Separator elementType="div" orientation={across} className={toolbar().separator({ class: className })} />;
}
