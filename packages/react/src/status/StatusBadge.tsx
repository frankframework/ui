'use client';

import type { ComponentProps } from 'react';
import {
  fileTypeTag,
  statusBadge,
  statuses,
  tag,
  type Status,
  type StatusBadgeSize,
  type TagTone,
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';

export type { Status, StatusBadgeSize, TagTone };

export interface StatusBadgeProps extends NativeProps<'span'> {
  status: Status;
  /** Default: `sm`. `md` adds a border. */
  size?: StatusBadgeSize;
  /** Replaces the standard label ("Healthy" …). Keep it short. */
  label?: string;
}

/**
 * The status of an app or environment: colour, glyph and label, never colour alone.
 * Spec: design-system/components/status-badge.md
 *
 * ```tsx
 * <StatusBadge status="needs-attention" />
 * ```
 */
export function StatusBadge({ status, size, label, className, ...props }: StatusBadgeProps) {
  const messages = useMessages();
  const { tone, glyph } = statuses[status];
  const styles = statusBadge({ tone, size });
  return (
    <span className={styles.root({ class: className })} {...props}>
      <span className={styles.glyph()} aria-hidden="true">
        {glyph}
      </span>
      <span className={styles.label()}>{label ?? messages.statuses[status]}</span>
    </span>
  );
}

export interface TagProps extends ComponentProps<'span'> {
  /** The children are text, optionally with a leading Lucide icon. Default: `neutral`. */
  tone?: TagTone;
}

/**
 * A short label: a property, a category, a check result. Spec: design-system/components/tag.md
 *
 * ```tsx
 * <Tag tone="success"><Check /> Format valid</Tag>
 * ```
 */
export function Tag({ tone, className, ...props }: TagProps) {
  return <span className={tag({ tone, class: className })} {...props} />;
}

/** The type of a file, like JAR or PEM. Spec: design-system/components/file-type-tag.md */
export function FileTypeTag({ className, ...props }: ComponentProps<'span'>) {
  return <span className={fileTypeTag({ class: className })} {...props} />;
}
