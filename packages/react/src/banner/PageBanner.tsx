'use client';

import type { ReactNode } from 'react';
import { CircleCheck, CircleX, Info, TriangleExclamationPoint, type LucideIcon } from 'lucide-react';
import {
  pageBanner,
  pageBannerGrouped,
  type BannerIssueSeverity,
  type BannerTone,
} from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';

export type { BannerIssueSeverity, BannerTone };

const icons: Record<BannerTone, LucideIcon> = {
  warning: TriangleExclamationPoint,
  error: CircleX,
  info: Info,
  success: CircleCheck,
};

export interface PageBannerProps extends NativeProps<'div', 'title'> {
  /** Default: `info`. */
  tone?: BannerTone;
  title: string;
  /** The message. */
  children?: ReactNode;
}

/**
 * A message about the whole page, below the page header. Spec: design-system/components/page-banner.md
 * Errors and warnings are announced by screen readers when they appear (role="alert").
 *
 * ```tsx
 * <PageBanner tone="error" title="Certificate expired">Renew it before the next deployment.</PageBanner>
 * ```
 */
export function PageBanner({ tone = 'info', title, className, children, ...props }: PageBannerProps) {
  const styles = pageBanner({ tone });
  const Icon = icons[tone];
  return (
    <div
      role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}
      className={styles.root({ class: className })}
      {...props}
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
  severity: BannerIssueSeverity;
  title: string;
  detail?: string;
}

export interface PageBannerGroupedProps extends NativeProps<'div', 'title'> {
  /** Default: `error`. Use the most severe issue's tone. */
  tone?: Extract<BannerTone, 'error' | 'warning'>;
  title: string;
  /** Short count on the right, like "1 error · 2 warnings". */
  summary?: string;
  issues: BannerIssue[];
}

/**
 * Several issues in one banner, each with its own severity.
 * Spec: design-system/components/page-banner-grouped.md
 */
export function PageBannerGrouped({
  tone = 'error',
  title,
  summary,
  issues,
  className,
  ...props
}: PageBannerGroupedProps) {
  const messages = useMessages();
  const styles = pageBannerGrouped({ tone });
  return (
    <div role="alert" className={styles.root({ class: className })} {...props}>
      <div className={styles.header()}>
        <div className={styles.heading()}>
          <TriangleExclamationPoint className={styles.icon()} aria-hidden />
          <p className={styles.title()}>{title}</p>
        </div>
        {summary && <p className={styles.summary()}>{summary}</p>}
      </div>
      <ul className={styles.issues()}>
        {issues.map((issue, index) => {
          const Icon = issue.severity === 'error' ? CircleX : TriangleExclamationPoint;
          return (
            <li key={index} className={styles.issue()}>
              <Icon className={styles.issueIcon({ severity: issue.severity })} aria-hidden />
              <span className={styles.issueTitle()}>
                <span className="sr-only">
                  {issue.severity === 'error' ? messages.errorPrefix : messages.warningPrefix}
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
