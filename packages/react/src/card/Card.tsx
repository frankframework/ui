import type { ComponentProps, ReactNode } from 'react';
import { card } from '@frankframework/ui-styles/internal';

export interface CardProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: string;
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
export function Card({ title, meta, description, action, footer, flush, className, children, ...props }: CardProps) {
  const styles = card({ flush });
  return (
    <div className={styles.root({ class: className })} {...props}>
      <div className={styles.header()}>
        <div className={styles.titles()}>
          <h3 className={styles.title()}>{title}</h3>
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
