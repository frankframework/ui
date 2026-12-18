import type { ReactNode } from 'react';
import { CircleCheck, CircleX, Info, TriangleExclamationPoint, type LucideIcon } from 'lucide-react';
import { pageBanner, pageBannerGrouped, type BannerIssueSeverity, type BannerTone } from '@frankframework/ui-styles';

export type { BannerIssueSeverity, BannerTone };

const icons: Record<BannerTone, LucideIcon> = {
  warning: TriangleExclamationPoint,
  error: CircleX,
  info: Info,
  success: CircleCheck,
};

export interface PageBannerProps {
  /** Default: `info`. */
  tone?: BannerTone;
  title: string;
  className?: string;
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
export function PageBanner({ tone = 'info', title, className, children }: PageBannerProps) {
  const styles = pageBanner({ tone });
  const Icon = icons[tone];
  return (
    <div
      role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'}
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
  severity: BannerIssueSeverity;
  title: string;
  detail?: string;
}

export interface PageBannerGroupedProps {
  /** Default: `error`. Use the most severe issue's tone. */
  tone?: Extract<BannerTone, 'error' | 'warning'>;
  title: string;
  /** Short count on the right, like "1 error · 2 warnings". */
  summary?: string;
  issues: BannerIssue[];
  className?: string;
}

/**
 * Several issues in one banner, each with its own severity.
 * Spec: design-system/components/page-banner-grouped.md
 */
export function PageBannerGrouped({ tone = 'error', title, summary, issues, className }: PageBannerGroupedProps) {
  const styles = pageBannerGrouped({ tone });
  return (
    <div role="alert" className={styles.root({ class: className })}>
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
                <span className="sr-only">{issue.severity === 'error' ? 'Error: ' : 'Warning: '}</span>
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
