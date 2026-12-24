'use client';

import { useId } from 'react';
import { progressBar, type ProgressTone } from '@frankframework/ui-styles/internal';
import type { NativeProps } from '../native-props.js';

export type { ProgressTone };

export interface ProgressBarProps extends NativeProps<'div'> {
  /** The task, like "Uploading configuration". */
  label: string;
  /** How far, in percent (0–100). Leave it out when that is not known. */
  value?: number;
  /** The value in words, like "3 of 8 files". Default: "45%". */
  valueText?: string;
  /** Colour. Never the only sign: say in the label or `valueText` too that it is done, or failed. Default: `action`. */
  tone?: ProgressTone;
}

/**
 * How far a task is: an upload, a deployment. For how full something is (memory, storage), use ProgressMeter; for a
 * short wait, Spinner.
 *
 * ```tsx
 * <ProgressBar label="Uploading configuration" value={45} />
 * ```
 */
export function ProgressBar({ label, value, valueText, tone, className, ...props }: ProgressBarProps) {
  const labelId = useId();
  const percent = value === undefined ? undefined : Math.min(100, Math.max(0, value));
  const text = valueText ?? (percent === undefined ? undefined : `${Math.round(percent)}%`);
  const styles = progressBar({ tone, indeterminate: percent === undefined });
  return (
    <div className={styles.root({ class: className })} {...props}>
      <div className={styles.header()}>
        <span id={labelId} className={styles.label()}>
          {label}
        </span>
        {text && <span className={styles.value()}>{text}</span>}
      </div>
      <div
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={text}
        className={styles.track()}
      >
        <div className={styles.fill()} style={percent === undefined ? undefined : { width: `${percent}%` }} />
      </div>
    </div>
  );
}
