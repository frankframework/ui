import { tv } from '../tv.js';

/**
 * Filter toolbar: a search that takes the remaining width, then one to three selects of 160 px.
 * Spec: design-system/components/filter-toolbar.md
 */
export const filterToolbar = tv({
  base: 'flex flex-wrap items-center gap-3 *:not-first:w-40 *:first:min-w-60 *:first:flex-1',
});
