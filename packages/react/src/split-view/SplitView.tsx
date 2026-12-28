'use client';

import {
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  hasModifier,
  splitKeyAction,
  splitSizeAt,
  splitView,
  type SplitOrientation,
} from '@frankframework/ui-styles/internal';
import { mergeRefs } from '../merge-props.js';
import type { NativeProps } from '../native-props.js';
import { useControlled } from '../use-controlled.js';

export interface SplitViewProps extends NativeProps<'div'> {
  /** Name of the separator, after the first pane: "Sidebar", "Adapter list". */
  label: string;
  /** The first pane: left, or top when `vertical`. Its size is what the separator controls. */
  start: ReactNode;
  /** The second pane; takes the rest. */
  end: ReactNode;
  /** `horizontal` (default): side by side. `vertical`: stacked. */
  orientation?: SplitOrientation;
  /** Size of the first pane in percent (controlled). */
  size?: number;
  /** Default: 30. */
  defaultSize?: number;
  onSizeChange?: (size: number) => void;
  /** Default: 10. */
  min?: number;
  /** Default: 90. */
  max?: number;
  /** Percent per arrow key. Default: 5. */
  step?: number;
}

/**
 * Two panes with a separator between them, as the WAI-ARIA window splitter: the separator is focusable and its
 * value is the first pane's size in percent. Arrow keys along the split resize, Home and End go to the limits,
 * Enter collapses the first pane and restores it; the separator can be dragged. Our own code in both frameworks,
 * on the shared model in @frankframework/ui-styles (ADR 0003).
 *
 * ```tsx
 * <SplitView label="Adapters" start={<AdapterList />} end={<AdapterDetails />} />
 * ```
 */
export function SplitView({
  label,
  start,
  end,
  orientation = 'horizontal',
  size: sizeProp,
  defaultSize = 30,
  onSizeChange,
  min = 10,
  max = 90,
  step = 5,
  className,
  style,
  ref,
  ...props
}: SplitViewProps) {
  const id = useId();
  const [size, changeSize] = useControlled(sizeProp, defaultSize, onSizeChange);
  const restore = useRef(size > min ? size : defaultSize);
  const root = useRef<HTMLDivElement>(null);
  const rootRef = useMemo(() => mergeRefs(root, ref), [ref]);
  const [dragging, setDragging] = useState(false);
  const styles = splitView({ orientation });
  const horizontal = orientation === 'horizontal';

  const setSize = (next: number) => {
    if (next === size) return;
    if (next > min) restore.current = next;
    changeSize(next);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (hasModifier(event)) return;
    const next = splitKeyAction(event.key, orientation, size, { min, max, step }, restore.current);
    if (next === undefined) return;
    event.preventDefault();
    // Collapsing keeps the size to restore: only sizes above the minimum are remembered.
    if (event.key === 'Enter' && size > min) restore.current = size;
    setSize(next);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging || !root.current) return;
    const rect = root.current.getBoundingClientRect();
    setSize(
      horizontal
        ? splitSizeAt(event.clientX - rect.left, rect.width, { min, max })
        : splitSizeAt(event.clientY - rect.top, rect.height, { min, max }),
    );
  };

  return (
    <div
      {...props}
      ref={rootRef}
      className={styles.root({ class: className })}
      style={{ ...style, '--ff-split-size': `${size}%` } as CSSProperties}
    >
      <div id={`${id}-start`} className={styles.start()}>
        {start}
      </div>
      {/* A focusable separator is a widget (WAI-ARIA window splitter); the rule only knows the line. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <div
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-controls={`${id}-start`}
        aria-orientation={horizontal ? 'vertical' : 'horizontal'}
        aria-valuenow={Math.round(size)}
        aria-valuemin={min}
        aria-valuemax={max}
        data-dragging={dragging || undefined}
        className={styles.separator()}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
      />
      <div className={styles.end()}>{end}</div>
    </div>
  );
}
