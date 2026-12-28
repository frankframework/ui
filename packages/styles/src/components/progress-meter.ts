import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/**
 * Progress meter: how full a resource is (CPU, memory, storage).
 * Spec: design-system/components/progress-meter.md
 */
export const progressMeter = tv({
  slots: {
    root: 'flex flex-col gap-1.5',
    header: 'flex items-center justify-between gap-4',
    label: 'text-body-strong text-primary',
    value: 'text-body-small text-secondary',
    track: 'h-2 overflow-hidden rounded-full bg-track-quiet forced-colors:border',
    fill: 'h-full rounded-full transition-[width] forced-colors:border-4',
    level: 'text-body-small-strong',
  },
  variants: {
    level: {
      comfortable: { fill: 'bg-success-solid', level: 'text-success' },
      busy: { fill: 'bg-info-solid', level: 'text-info' },
      'near-limit': { fill: 'bg-warning-solid', level: 'text-warning' },
      'at-limit': { fill: 'bg-error-solid', level: 'text-error' },
    },
  },
  defaultVariants: { level: 'comfortable' },
});

export type MeterLevel = NonNullable<VariantProps<typeof progressMeter>['level']>;

/** The level for a percentage, when the app does not set one. Thresholds extrapolated from the design examples. */
export function meterLevel(percent: number): MeterLevel {
  if (percent >= 100) return 'at-limit';
  if (percent >= 85) return 'near-limit';
  if (percent >= 70) return 'busy';
  return 'comfortable';
}
