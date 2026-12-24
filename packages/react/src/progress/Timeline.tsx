import type { ReactNode } from 'react';
import { timeline, type TimelineTone } from '@frankframework/ui-styles/internal';
import type { NativeProps } from '../native-props.js';

export type { TimelineTone };

export interface TimelineProps extends NativeProps<'ol'> {
  /** TimelineItem elements, in the order they should be read. */
  children: ReactNode;
}

/**
 * What happened, in order: the history of a deployment. For items that keep coming while scrolling, use Feed.
 *
 * ```tsx
 * <Timeline aria-label="History">
 *   <TimelineItem title="Deployed to Test" time="Today, 14:30" tone="success" />
 * </Timeline>
 * ```
 */
export function Timeline({ className, ...props }: TimelineProps) {
  return <ol {...props} className={timeline().root({ class: className })} />;
}

export interface TimelineItemProps extends NativeProps<'li', 'title'> {
  title: string;
  /** When, as text for the reader: "Today, 14:30". */
  time?: string;
  /** The colour of the dot or icon. It is not read out: the title says what happened. Default: `neutral`. */
  tone?: TimelineTone;
  /** A Lucide icon in place of the dot. */
  icon?: ReactNode;
  /** Details below the title. */
  children?: ReactNode;
}

/** One thing that happened, in a Timeline. */
export function TimelineItem({ title, time, tone, icon, className, children, ...props }: TimelineItemProps) {
  const styles = timeline({ tone });
  return (
    <li {...props} className={styles.item({ class: className })}>
      <span aria-hidden="true" className={styles.rail()}>
        <span className={styles.marker()}>{icon ?? <span className={styles.dot()} />}</span>
        <span className={styles.line()} />
      </span>
      <div className={styles.content()}>
        <div className={styles.header()}>
          <span className={styles.title()}>{title}</span>
          {time && <span className={styles.time()}>{time}</span>}
        </div>
        {children && <div className={styles.body()}>{children}</div>}
      </div>
    </li>
  );
}
