import type { ComponentProps } from 'react';
import { filterToolbar } from '@frankframework/ui-styles';

export interface FilterToolbarProps extends ComponentProps<'div'> {
  /** Default: "Filters". */
  label?: string;
}

/**
 * Search and filters above a table or list. The first element (a search) takes the remaining
 * width; the rest (one to three selects) are 160 px. Spec: design-system/components/filter-toolbar.md
 *
 * ```tsx
 * <FilterToolbar>
 *   <Search aria-label="Search logs" />
 *   <Select aria-label="Time range" options={ranges} value={range} onChange={setRange} />
 * </FilterToolbar>
 * ```
 */
export function FilterToolbar({ label = 'Filters', className, ...props }: FilterToolbarProps) {
  return <div role="group" aria-label={label} className={filterToolbar({ class: className })} {...props} />;
}
