import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/*
 * Status badge, tag and file type tag.
 * Spec: design-system/components/status-badge.md, tag.md, file-type-tag.md
 */

/**
 * The canonical statuses (design-system/decisions.md §17), shared by both frameworks.
 * A status is never colour only: always the glyph and the label too. Every status has a glyph of its own. The design has
 * ● for Healthy, Not ready and Starting: only the colour told those apart. ◆ and ◔ are extrapolated (#35).
 */
export const statuses = {
  healthy: { label: 'Healthy', glyph: '●', tone: 'success' },
  'needs-attention': { label: 'Needs attention', glyph: '▲', tone: 'warning' },
  'starting-up': { label: 'Starting up', glyph: '◐', tone: 'info' },
  failed: { label: 'Failed', glyph: '✕', tone: 'error' },
  'nothing-deployed': { label: 'Nothing deployed', glyph: '○', tone: 'neutral' },
  'not-ready': { label: 'Not ready', glyph: '◆', tone: 'warning' },
  starting: { label: 'Starting', glyph: '◔', tone: 'info' },
} as const;

export type Status = keyof typeof statuses;

export const statusBadge = tv({
  slots: {
    root: 'inline-flex shrink-0 items-center rounded-full whitespace-nowrap',
    glyph: 'leading-none font-semibold',
    label: 'text-body-small-strong',
  },
  variants: {
    tone: {
      success: { root: 'border-success bg-success', glyph: 'text-success-solid', label: 'text-success' },
      warning: { root: 'border-warning bg-warning', glyph: 'text-warning-solid', label: 'text-warning' },
      info: { root: 'border-info bg-info', glyph: 'text-info-solid', label: 'text-info' },
      error: { root: 'border-error bg-error', glyph: 'text-error-solid', label: 'text-error' },
      neutral: { root: 'border-default bg-subtle', glyph: 'text-muted', label: 'text-secondary' },
    },
    size: {
      sm: { root: 'h-5 gap-1 px-2', glyph: 'text-glyph-sm' },
      // md adds a border in the tone.
      md: { root: 'h-6 gap-1.5 border px-2.5', glyph: 'text-glyph-md' },
    },
  },
  defaultVariants: { tone: 'success', size: 'sm' },
});

export const tag = tv({
  base: 'inline-flex h-5 shrink-0 items-center gap-1 rounded-full px-2 text-label whitespace-nowrap [&_svg]:size-3',
  variants: {
    tone: {
      neutral: 'bg-subtle text-secondary',
      success: 'bg-success text-success',
      warning: 'bg-warning text-warning',
      error: 'bg-error text-error',
      info: 'bg-info text-info',
      indigo: 'bg-action-subtle text-link',
      brand: 'bg-nav-selected text-primary',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

export type TagTone = NonNullable<VariantProps<typeof tag>['tone']>;
export type StatusBadgeSize = NonNullable<VariantProps<typeof statusBadge>['size']>;

export const fileTypeTag = tv({
  base: 'inline-flex h-5 shrink-0 items-center rounded-sm border border-default bg-subtle px-1.5 text-mono-small text-secondary uppercase',
});
