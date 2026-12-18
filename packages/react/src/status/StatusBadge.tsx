import type { ReactNode } from 'react';
import {
  fileTypeTag,
  statusBadge,
  statuses,
  tag,
  type Status,
  type StatusBadgeSize,
  type TagTone,
} from '@frankframework/ui-styles';

export type { Status, StatusBadgeSize, TagTone };

export interface StatusBadgeProps {
  status: Status;
  /** Default: `sm`. `md` adds a border. */
  size?: StatusBadgeSize;
  /** Replaces the standard label ("Healthy" …). Keep it short. */
  label?: string;
  className?: string;
}

/**
 * The status of an app or environment: colour, glyph and label, never colour alone.
 * Spec: design-system/components/status-badge.md
 *
 * ```tsx
 * <StatusBadge status="needs-attention" />
 * ```
 */
export function StatusBadge({ status, size, label, className }: StatusBadgeProps) {
  const { tone, glyph, label: standardLabel } = statuses[status];
  const styles = statusBadge({ tone, size });
  return (
    <span className={styles.root({ class: className })}>
      <span className={styles.glyph()} aria-hidden="true">
        {glyph}
      </span>
      <span className={styles.label()}>{label ?? standardLabel}</span>
    </span>
  );
}

export interface TagProps {
  /** Default: `neutral`. */
  tone?: TagTone;
  className?: string;
  /** Text, optionally with a leading Lucide icon. */
  children: ReactNode;
}

/**
 * A short label: a property, a category, a check result. Spec: design-system/components/tag.md
 *
 * ```tsx
 * <Tag tone="success"><Check /> Format valid</Tag>
 * ```
 */
export function Tag({ tone, className, children }: TagProps) {
  return <span className={tag({ tone, class: className })}>{children}</span>;
}

/** The type of a file, like JAR or PEM. Spec: design-system/components/file-type-tag.md */
export function FileTypeTag({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={fileTypeTag({ class: className })}>{children}</span>;
}
