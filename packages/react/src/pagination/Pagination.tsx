'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { pageRange, pagination } from '@frankframework/ui-styles/internal';
import { IconButton } from '../icon-button/IconButton.js';
import { useMessages } from '../messages/Messages.js';
import type { NativeProps } from '../native-props.js';
import { useControlled } from '../use-controlled.js';

export interface PaginationProps extends NativeProps<'nav'> {
  /** The current page, counted from 1 (controlled). Past the last page, the last one shows. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Rows per page. */
  pageSize: number;
  /** Rows in all pages. */
  total: number;
  /** Default: "Pagination". */
  label?: string;
}

/**
 * Which rows are shown, with buttons to the previous and next page. No design yet: extrapolated (#35).
 * At the first or last page the button stays focusable (`aria-disabled`), so focus is not lost.
 *
 * ```tsx
 * <Pagination page={page} onPageChange={setPage} pageSize={25} total={312} />
 * ```
 */
export function Pagination({
  page,
  defaultPage = 1,
  onPageChange,
  pageSize,
  total,
  label,
  className,
  ...props
}: PaginationProps) {
  const messages = useMessages();
  const [wanted, setPage] = useControlled(page, defaultPage, onPageChange);
  const { from, to, current, pages } = pageRange(wanted, pageSize, total);
  const styles = pagination();

  function go(next: number) {
    if (next >= 1 && next <= pages) setPage(next);
  }

  return (
    <nav
      {...props}
      aria-label={label ?? props['aria-label'] ?? messages.pagination}
      className={styles.root({ class: className })}
    >
      <p className={styles.range()} aria-live="polite">
        {messages.rowsOf(from, to, total)}
      </p>
      <div className={styles.controls()}>
        <IconButton
          size="sm"
          label={messages.previousPage}
          aria-disabled={current <= 1 || undefined}
          onClick={() => go(current - 1)}
        >
          <ChevronLeft aria-hidden />
        </IconButton>
        <span className={styles.page()}>{messages.pageOf(current, pages)}</span>
        <IconButton
          size="sm"
          label={messages.nextPage}
          aria-disabled={current >= pages || undefined}
          onClick={() => go(current + 1)}
        >
          <ChevronRight aria-hidden />
        </IconButton>
      </div>
    </nav>
  );
}
