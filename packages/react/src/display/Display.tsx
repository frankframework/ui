'use client';

import { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react';
import {
  avatar,
  countBadge,
  countText,
  initials,
  skeleton,
  stat,
  type AvatarSize,
  type CountBadgeTone,
  type SkeletonShape,
  type StatTone,
  type StatTrend,
} from '@frankframework/ui-styles/internal';
import type { NativeProps } from '../native-props.js';

export type { AvatarSize, CountBadgeTone, SkeletonShape, StatTone, StatTrend };

export interface SkeletonProps extends NativeProps<'span'> {
  /** A line of text, a circle or a block. Default: `text`. Set another size with a class. */
  shape?: SkeletonShape;
}

/**
 * A grey shape where content will come, so the page does not jump when it does. Screen readers do not hear it: put
 * `aria-busy` on the part of the page that loads.
 *
 * ```tsx
 * <div aria-busy={loading}>{loading ? <Skeleton className="w-40" /> : name}</div>
 * ```
 */
export function Skeleton({ shape, className, ...props }: SkeletonProps) {
  return <span aria-hidden="true" className={skeleton({ shape, class: className })} {...props} />;
}

export interface AvatarProps extends NativeProps<'span'> {
  /** The person: their initials show when there is no picture, and screen readers hear the name. */
  name: string;
  /** Address of the picture. When it does not load, the initials show. */
  src?: string;
  /** Default: `md`. */
  size?: AvatarSize;
}

/**
 * A person: their picture, or their initials. When the name is next to it, add `aria-hidden`, or it is read twice.
 *
 * ```tsx
 * <Avatar name="Frank de Vries" src={user.avatarUrl} />
 * ```
 */
export function Avatar({ name, src, size, className, ...props }: AvatarProps) {
  const [failed, setFailed] = useState<string>();
  const styles = avatar({ size });
  return (
    <span role="img" aria-label={name} className={styles.root({ class: className })} {...props}>
      {src && src !== failed ? (
        <img src={src} alt="" className={styles.image()} onError={() => setFailed(src)} />
      ) : (
        initials(name)
      )}
    </span>
  );
}

export interface CountBadgeProps extends NativeProps<'span'> {
  count: number;
  /** What is counted, for screen readers, like "3 unread messages". */
  label: string;
  /** Above this it shows "99+". Default: 99. */
  max?: number;
  /** Default: `neutral`. */
  tone?: CountBadgeTone;
}

/**
 * A number on or next to something: unread messages, open errors. For a word, use Tag.
 *
 * ```tsx
 * <CountBadge count={errors} label={`${errors} errors`} tone="error" />
 * ```
 */
export function CountBadge({ count, label, max = 99, tone, className, ...props }: CountBadgeProps) {
  return (
    <span className={countBadge({ tone, class: className })} {...props}>
      <span aria-hidden="true">{countText(count, max)}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

export interface StatProps extends NativeProps<'div'> {
  label: string;
  /** The number, already formatted. */
  value: string | number;
  /** Shown small after the value, like "ms". */
  unit?: string;
  /** How it changed, in words, like "12% more than yesterday". */
  change?: string;
  /** An arrow before the change. */
  trend?: StatTrend;
  /** Whether the change is good or bad: more errors go up, and are bad. Default: `neutral`. */
  tone?: StatTone;
}

const trendIcons = { up: ArrowUp, down: ArrowDown, flat: ArrowRight };

/**
 * One number that matters, with its name and how it changed. Put a few next to each other in a Grid of Panels.
 *
 * ```tsx
 * <Stat label="Messages today" value="12,480" change="8% more than yesterday" trend="up" />
 * ```
 */
export function Stat({ label, value, unit, change, trend, tone, className, ...props }: StatProps) {
  const styles = stat({ tone });
  const Icon = trend && trendIcons[trend];
  return (
    <div className={styles.root({ class: className })} {...props}>
      <span className={styles.label()}>{label}</span>
      <span className={styles.value()}>
        {value}
        {unit && <span className={styles.unit()}>{unit}</span>}
      </span>
      {change && (
        <span className={styles.change()}>
          {Icon && <Icon aria-hidden="true" />}
          {change}
        </span>
      )}
    </div>
  );
}
