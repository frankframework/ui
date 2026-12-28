import type { ComponentProps, ReactNode } from 'react';
import { card } from '@frankframework/ui-styles/internal';

export interface CardProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: string;
  /** Heading level of the title (2 … 6). Pick the one that fits the page's outline. Default: 3. */
  level?: number;
  /** Small grey text next to the title, like "Updated 9 Oct 2026". */
  meta?: string;
  /** A line below the title. */
  description?: string;
  /** A button next to the title (instead of `meta`). */
  action?: ReactNode;
  /** Buttons below a line. */
  footer?: ReactNode;
  /** Content edge to edge below a line (Section card), for a table or a list. */
  flush?: boolean;
}

/**
 * A titled block of content. Spec: design-system/components/card.md
 *
 * ```tsx
 * <Card title="Versions" meta="Updated 9 Oct 2026">…</Card>
 * <Card title="Configuration" action={<Button variant="secondary" size="sm">Edit</Button>}
 *   footer={<Button>Apply configuration</Button>}>…</Card>
 * <Card title="Secrets" description="Values per environment." flush><Table>…</Table></Card>
 * ```
 */
export function Card({
  title,
  level,
  meta,
  description,
  action,
  footer,
  flush,
  className,
  children,
  ...props
}: CardProps) {
  const styles = card({ flush });
  return (
    <div {...props} className={styles.root({ class: className })}>
      <div className={styles.header()}>
        <div className={styles.titles()}>
          <h3 aria-level={level} className={styles.title()}>
            {title}
          </h3>
          {description && <p className={styles.description()}>{description}</p>}
        </div>
        {meta && <span className={styles.meta()}>{meta}</span>}
        {action && (
          <div data-card-action className={styles.action()}>
            {action}
          </div>
        )}
      </div>
      <div className={styles.body()}>{children}</div>
      {footer && <div className={styles.footer()}>{footer}</div>}
    </div>
  );
}
