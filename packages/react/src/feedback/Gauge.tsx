'use client';

import { useId, type ReactNode } from 'react';
import type { progressBar, progressMeter } from '@frankframework/ui-styles/internal';
import type { NativeProps } from '../native-props.js';

/** Percentages outside 0–100 count as the nearest end. */
export const clampPercent = (value: number) => Math.min(100, Math.max(0, value));

export interface GaugeProps extends NativeProps<'div', 'role'> {
  role: 'meter' | 'progressbar';
  label: string;
  /** 0–100; undefined when it is not known. */
  percent: number | undefined;
  /** The value in words, next to the label. */
  text: string | undefined;
  /** What screen readers hear as the value. Default: `text`. */
  spokenText?: string;
  styles: Pick<
    ReturnType<typeof progressBar | typeof progressMeter>,
    'root' | 'header' | 'label' | 'value' | 'track' | 'fill'
  >;
  /** Below the bar. */
  children?: ReactNode;
}

/** What ProgressBar and ProgressMeter share: a label, a value in words and a bar. Not exported. */
export function Gauge({
  role,
  label,
  percent,
  text,
  spokenText = text,
  styles,
  className,
  children,
  ...props
}: GaugeProps) {
  const labelId = useId();
  return (
    <div {...props} className={styles.root({ class: className })}>
      <div className={styles.header()}>
        <span id={labelId} className={styles.label()}>
          {label}
        </span>
        {text && <span className={styles.value()}>{text}</span>}
      </div>
      <div
        role={role}
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={spokenText}
        className={styles.track()}
      >
        <div className={styles.fill()} style={percent === undefined ? undefined : { width: `${percent}%` }} />
      </div>
      {children}
    </div>
  );
}
