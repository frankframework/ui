import { useId, type ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import {
  emptyState,
  meterLevel,
  meterLevelLabels,
  progressMeter,
  spinner,
  type MeterLevel,
  type SpinnerSize,
} from '@frankframework/ui-styles';

export type { MeterLevel, SpinnerSize };

export interface ProgressMeterProps {
  /** What is measured, like "Processor (CPU)". */
  label: string;
  /** How full, in percent (0–100). */
  value: number;
  /** The value in words, like "45% of 500m". Default: "45%". */
  valueText?: string;
  /** Default: from the value (70% busy, 85% near limit, 100% at limit). */
  level?: MeterLevel;
  className?: string;
}

/**
 * How full a resource is: CPU, memory, storage. Spec: design-system/components/progress-meter.md
 *
 * ```tsx
 * <ProgressMeter label="Processor (CPU)" value={45} valueText="45% of 500m" />
 * ```
 */
export function ProgressMeter({ label, value, valueText, level, className }: ProgressMeterProps) {
  const labelId = useId();
  const percent = Math.min(100, Math.max(0, value));
  const currentLevel = level ?? meterLevel(percent);
  const text = valueText ?? `${Math.round(percent)}%`;
  const styles = progressMeter({ level: currentLevel });
  return (
    <div className={styles.root({ class: className })}>
      <div className={styles.header()}>
        <span id={labelId} className={styles.label()}>
          {label}
        </span>
        <span className={styles.value()}>{text}</span>
      </div>
      <div
        role="meter"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${text}, ${meterLevelLabels[currentLevel]}`}
        className={styles.track()}
      >
        <div className={styles.fill()} style={{ width: `${percent}%` }} />
      </div>
      <span className={styles.level()}>{meterLevelLabels[currentLevel]}</span>
    </div>
  );
}

export interface EmptyStateProps {
  /** A Lucide icon. */
  icon?: ReactNode;
  title: string;
  description?: string;
  className?: string;
  /** Actions, usually one Button. */
  children?: ReactNode;
}

/**
 * Shown where content will appear, with what to do next. Spec: design-system/components/empty-state.md
 *
 * ```tsx
 * <EmptyState icon={<Inbox />} title="No configuration yet" description="Upload a .jar to Test.">
 *   <Button><Upload /> Upload configuration</Button>
 * </EmptyState>
 * ```
 */
export function EmptyState({ icon, title, description, className, children }: EmptyStateProps) {
  const styles = emptyState();
  return (
    <div className={styles.root({ class: className })}>
      {icon && (
        <div className={styles.icon()} aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 className={styles.title()}>{title}</h3>
      {description && <p className={styles.description()}>{description}</p>}
      {children && <div className={styles.action()}>{children}</div>}
    </div>
  );
}

export interface SpinnerProps {
  /** Default: `md`. */
  size?: SpinnerSize;
  /** Read by screen readers. Default: "Loading". */
  label?: string;
  className?: string;
}

/** Something is loading. Screen readers hear the label. */
export function Spinner({ size, label = 'Loading', className }: SpinnerProps) {
  return (
    <span role="status" className="inline-flex">
      <LoaderCircle className={spinner({ size, class: className })} aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  );
}
