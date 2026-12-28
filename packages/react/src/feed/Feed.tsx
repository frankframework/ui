'use client';

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { feed, feedKeyAction, focusOutside } from '@frankframework/ui-styles/internal';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';

export interface FeedProps<T extends { id: string }> extends NativeProps<'div'> {
  'aria-label': string;
  items: readonly T[];
  /** Name of an article, read when it gets focus: its title. */
  itemLabel: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  /** How many there are in all, when known: screen readers hear "3 of 40". */
  total?: number;
  /** More are being loaded: the feed is busy and says so. */
  loading?: boolean;
  /** Asked when the end of the feed comes into view, or Page Down is pressed on the last article. */
  onLoadMore?: () => void;
}

/**
 * A list that grows while you read it, as the WAI-ARIA feed: each item is an article in the Tab order; Page Down
 * and Page Up move between them, Ctrl+End and Ctrl+Home leave the feed. More loads when its end comes into view.
 * Our own code in both frameworks on the shared model in @frankframework/ui-styles (ADR 0003).
 *
 * ```tsx
 * <Feed aria-label="Activity" items={events} itemLabel={(e) => e.title} renderItem={(e) => <Event {...e} />} />
 * ```
 */
export function Feed<T extends { id: string }>({
  items,
  itemLabel,
  renderItem,
  total,
  loading = false,
  onLoadMore,
  className,
  'aria-label': ariaLabel,
  ...props
}: FeedProps<T>) {
  const messages = useMessages();
  const root = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const latest = useRef(onLoadMore);
  useEffect(() => {
    latest.current = onLoadMore;
  });
  const styles = feed();

  // Load more when the end comes into view, or still is after a load. An observer only reports changes, so each load
  // gets a new one: that reports at once.
  const count = items.length;
  const complete = total !== undefined && count >= total;
  const askedAt = useRef<number>(undefined);
  useEffect(() => {
    if (!end.current || loading || complete || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.at(-1)?.isIntersecting) {
        askedAt.current = undefined;
        return;
      }
      // The last load gave nothing: not again until the end comes into view again.
      if (askedAt.current === count) return;
      askedAt.current = count;
      latest.current?.();
    });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [loading, complete, count]);

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const action = feedKeyAction(event, index, items.length);
    if (!action) return;
    event.preventDefault();
    if (action.type === 'focus') (root.current?.children[action.index] as HTMLElement | undefined)?.focus();
    else if (action.type === 'loadMore') {
      if (!loading) onLoadMore?.();
    } else if (root.current) focusOutside(root.current, action.to);
  };

  return (
    <div {...props} className={className}>
      <div ref={root} role="feed" aria-label={ariaLabel} aria-busy={loading} className={styles.root()}>
        {items.map((item, index) => (
          // Page Up and Page Down on a focusable article: the WAI-ARIA feed.
          // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
          <article
            key={item.id}
            tabIndex={0}
            aria-label={itemLabel(item)}
            aria-posinset={index + 1}
            aria-setsize={total ?? -1}
            className={styles.article()}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {renderItem(item)}
          </article>
        ))}
      </div>
      <div ref={end} role="status" className={styles.status()}>
        {loading ? messages.loadingMore : complete ? messages.allLoaded(total) : ''}
      </div>
    </div>
  );
}
