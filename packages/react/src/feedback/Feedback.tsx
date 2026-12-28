'use client';

import type { ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
import {
  emptyState,
  meterLevel,
  progressMeter,
  spinner,
  type MeterLevel,
  type SpinnerSize,
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';
import { clampPercent, Gauge } from './Gauge.js';

export type { MeterLevel, SpinnerSize };

export interface ProgressMeterProps extends NativeProps<'div'> {
  /** What is measured, like "Processor (CPU)". */
  label: string;
  /** How full, in percent (0–100). */
  value: number;
  /** The value in words, like "45% of 500m". Default: "45%". */
  valueText?: string;
  /** Default: from the value (70% busy, 85% near limit, 100% at limit). */
  level?: MeterLevel;
}

/**
 * How full a resource is: CPU, memory, storage. Spec: design-system/components/progress-meter.md
 *
 * ```tsx
 * <ProgressMeter label="Processor (CPU)" value={45} valueText="45% of 500m" />
 * ```
 */
export function ProgressMeter({ value, valueText, level, ...props }: ProgressMeterProps) {
  const messages = useMessages();
  const percent = clampPercent(value);
  const currentLevel = level ?? meterLevel(percent);
  const text = valueText ?? `${Math.round(percent)}%`;
  const styles = progressMeter({ level: currentLevel });
  return (
    <Gauge
      {...props}
      role="meter"
      percent={percent}
      text={text}
      spokenText={`${text}, ${messages.meterLevels[currentLevel]}`}
      styles={styles}
    >
      <span className={styles.level()}>{messages.meterLevels[currentLevel]}</span>
    </Gauge>
  );
}

export interface EmptyStateProps extends NativeProps<'div', 'title'> {
  /** A Lucide icon. */
  icon?: ReactNode;
  title: string;
  /** Heading level of the title (2 … 6). Pick the one that fits the page's outline. Default: 3. */
  level?: number;
  description?: string;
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
export function EmptyState({ icon, title, level, description, className, children, ...props }: EmptyStateProps) {
  const styles = emptyState();
  return (
    <div {...props} className={styles.root({ class: className })}>
      {icon && (
        <div className={styles.icon()} aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 aria-level={level} className={styles.title()}>
        {title}
      </h3>
      {description && <p className={styles.description()}>{description}</p>}
      {children && <div className={styles.action()}>{children}</div>}
    </div>
  );
}

export interface SpinnerProps extends NativeProps<'span'> {
  /** Default: `md`. */
  size?: SpinnerSize;
  /** Read by screen readers. Default: "Loading". */
  label?: string;
}

/** Something is loading. Screen readers hear the label. */
export function Spinner({ size, label, className, ...props }: SpinnerProps) {
  const messages = useMessages();
  return (
    <span {...props} role="status" className="inline-flex">
      <LoaderCircle className={spinner({ size, class: className })} aria-hidden />
      <span className="sr-only">{label ?? messages.loading}</span>
    </span>
  );
}
