'use client';

import type { ReactNode } from 'react';
import { CircleX, TriangleExclamationPoint } from 'lucide-react';
import {
  pageBanner,
  pageBannerGrouped,
  type BannerIssueSeverity,
  type BannerTone,
} from '@frankframework/ui-styles/internal';
import { statusIcons } from '../feedback/status-icons.js';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';

export type { BannerIssueSeverity, BannerTone };

export interface PageBannerProps extends NativeProps<'div', 'title'> {
  /** Default: `info`. */
  status?: BannerTone;
  title: string;
  /** The message. */
  children?: ReactNode;
}

/**
 * A message about the whole page, below the page header. Spec: design-system/components/page-banner.md
 * Errors and warnings are announced by screen readers when they appear (role="alert").
 *
 * ```tsx
 * <PageBanner status="error" title="Certificate expired">Renew it before the next deployment.</PageBanner>
 * ```
 */
export function PageBanner({ status = 'info', title, className, children, ...props }: PageBannerProps) {
  const styles = pageBanner({ tone: status });
  const Icon = statusIcons[status];
  return (
    <div
      {...props}
      role={status === 'error' || status === 'warning' ? 'alert' : 'status'}
      className={styles.root({ class: className })}
    >
      <Icon className={styles.icon()} aria-hidden />
      <div className={styles.body()}>
        <p className={styles.title()}>{title}</p>
        {children && <div className={styles.message()}>{children}</div>}
      </div>
    </div>
  );
}

export interface BannerIssue {
  status: BannerIssueSeverity;
  title: string;
  detail?: string;
}

export interface PageBannerGroupedProps extends NativeProps<'div', 'title'> {
  /** Default: `error`. Use that of the most severe issue. */
  status?: Extract<BannerTone, 'error' | 'warning'>;
  title: string;
  /** Short count on the right, like "1 error · 2 warnings". */
  summary?: string;
  issues: BannerIssue[];
}

/**
 * Several issues in one banner, each with its own status.
 * Spec: design-system/components/page-banner-grouped.md
 */
export function PageBannerGrouped({
  status = 'error',
  title,
  summary,
  issues,
  className,
  ...props
}: PageBannerGroupedProps) {
  const messages = useMessages();
  const styles = pageBannerGrouped({ tone: status });
  return (
    <div {...props} role="alert" className={styles.root({ class: className })}>
      <div className={styles.header()}>
        <div className={styles.heading()}>
          <TriangleExclamationPoint className={styles.icon()} aria-hidden />
          <p className={styles.title()}>{title}</p>
        </div>
        {summary && <p className={styles.summary()}>{summary}</p>}
      </div>
      <ul className={styles.issues()}>
        {issues.map((issue, index) => {
          const Icon = issue.status === 'error' ? CircleX : TriangleExclamationPoint;
          return (
            <li key={index} className={styles.issue()}>
              <Icon className={styles.issueIcon({ severity: issue.status })} aria-hidden />
              <span className={styles.issueTitle()}>
                <span className="sr-only">
                  {issue.status === 'error' ? messages.errorPrefix : messages.warningPrefix}
                </span>
                {issue.title}
              </span>
              {issue.detail && <span className={styles.issueDetail()}>{issue.detail}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
