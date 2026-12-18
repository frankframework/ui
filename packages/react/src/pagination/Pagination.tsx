import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { pageRange, pagination } from '@frankframework/ui-styles';
import { IconButton } from '../icon-button/IconButton.js';

export interface PaginationProps {
  /** The current page, counted from 1 (controlled). */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Rows per page. */
  pageSize: number;
  /** Rows in all pages. */
  total: number;
  /** Default: "Pagination". */
  label?: string;
  className?: string;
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
  label = 'Pagination',
  className,
}: PaginationProps) {
  const [ownPage, setOwnPage] = useState(defaultPage);
  const currentPage = page ?? ownPage;
  const range = pageRange(currentPage, pageSize, total);
  const current = Math.min(Math.max(1, currentPage), range.pages);
  const styles = pagination();

  function go(next: number) {
    if (next < 1 || next > range.pages) return;
    setOwnPage(next);
    onPageChange?.(next);
  }

  return (
    <nav aria-label={label} className={styles.root({ class: className })}>
      <p className={styles.range()} aria-live="polite">
        {range.from}–{range.to} of {total}
      </p>
      <div className={styles.controls()}>
        <IconButton
          size="sm"
          label="Previous page"
          aria-disabled={currentPage <= 1 || undefined}
          onClick={() => go(currentPage - 1)}
        >
          <ChevronLeft aria-hidden />
        </IconButton>
        <span className={styles.page()}>
          Page {current} of {range.pages}
        </span>
        <IconButton
          size="sm"
          label="Next page"
          aria-disabled={currentPage >= range.pages || undefined}
          onClick={() => go(currentPage + 1)}
        >
          <ChevronRight aria-hidden />
        </IconButton>
      </div>
    </nav>
  );
}
