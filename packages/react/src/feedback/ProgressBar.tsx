import { progressBar, type ProgressTone } from '@frankframework/ui-styles/internal';
import type { NativeProps } from '../native-props.js';
import { clampPercent, Gauge } from './Gauge.js';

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
export function ProgressBar({ value, valueText, tone, ...props }: ProgressBarProps) {
  const percent = value === undefined ? undefined : clampPercent(value);
  return (
    <Gauge
      {...props}
      role="progressbar"
      percent={percent}
      text={valueText ?? (percent === undefined ? undefined : `${Math.round(percent)}%`)}
      styles={progressBar({ tone, indeterminate: percent === undefined })}
    />
  );
}
