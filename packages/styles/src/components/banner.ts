import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/**
 * Page banner: a message about the whole page, below the page header.
 * Spec: design-system/components/page-banner.md
 */
export const pageBanner = tv({
  slots: {
    root: 'flex items-start gap-3 rounded-md border px-4 py-3',
    icon: 'mt-0.5 size-icon-md shrink-0',
    body: 'flex min-w-0 flex-1 flex-col gap-0.5',
    title: 'text-body-strong',
    message: 'text-body text-primary',
  },
  variants: {
    tone: {
      warning: { root: 'border-warning bg-warning', icon: 'text-warning-solid', title: 'text-warning' },
      error: { root: 'border-error bg-error', icon: 'text-error-solid', title: 'text-error' },
      info: { root: 'border-info bg-info', icon: 'text-info-solid', title: 'text-info' },
      success: { root: 'border-success bg-success', icon: 'text-success-solid', title: 'text-success' },
    },
  },
  defaultVariants: { tone: 'info' },
});

export type BannerTone = NonNullable<VariantProps<typeof pageBanner>['tone']>;

/**
 * Page banner grouped: several issues in one banner, each with its own severity.
 * Spec: design-system/components/page-banner-grouped.md
 */
export const pageBannerGrouped = tv({
  slots: {
    root: 'flex flex-col gap-2.5 rounded-md border px-4 py-3',
    header: 'flex items-center justify-between gap-4',
    heading: 'flex items-center gap-2.5',
    icon: 'size-icon-md shrink-0',
    title: 'text-body-strong',
    summary: 'text-body-small-strong',
    issues: 'flex flex-col divide-y divide-default rounded-md bg-surface',
    issue: 'flex items-center gap-2.5 px-3 py-2.5',
    issueIcon: 'size-3.5 shrink-0',
    issueTitle: 'shrink-0 text-body-strong text-primary',
    issueDetail: 'min-w-0 truncate text-body-small text-secondary',
  },
  variants: {
    tone: {
      error: { root: 'border-error bg-error', icon: 'text-error-solid', title: 'text-error', summary: 'text-error' },
      warning: {
        root: 'border-warning bg-warning',
        icon: 'text-warning-solid',
        title: 'text-warning',
        summary: 'text-warning',
      },
    },
    // Per issue: pass it to styles.issueIcon({ severity }).
    severity: {
      error: { issueIcon: 'text-error-solid' },
      warning: { issueIcon: 'text-warning-solid' },
    },
  },
  defaultVariants: { tone: 'error' },
});

export type BannerIssueSeverity = 'error' | 'warning';
