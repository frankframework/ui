import { tv } from '../tv.js';

/**
 * Pagination: which rows are shown, and buttons to the previous and next page.
 * No design yet: extrapolated (#35).
 */
export const pagination = tv({
  slots: {
    root: 'flex flex-wrap items-center justify-between gap-4',
    range: 'text-body-small text-secondary',
    controls: 'flex items-center gap-1',
    page: 'px-2 text-body-small text-secondary',
  },
});

export interface PageRange {
  /** First row on the page, counted from 1; 0 when there are no rows. */
  from: number;
  /** Last row on the page. */
  to: number;
  /** The page shown: the one asked for, or the nearest that exists (after filtering there can be fewer). */
  current: number;
  /** Number of pages, at least 1. */
  pages: number;
}

/** The rows on `page` (counted from 1). */
export function pageRange(page: number, pageSize: number, total: number): PageRange {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), pages);
  return {
    from: total === 0 ? 0 : (current - 1) * pageSize + 1,
    to: Math.min(current * pageSize, total),
    current,
    pages,
  };
}
