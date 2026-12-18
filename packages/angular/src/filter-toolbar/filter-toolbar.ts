import { Component, input } from '@angular/core';
import { filterToolbar } from '@frankframework/ui-styles';

/**
 * Search and filters above a table or list. The first element (a search) takes the remaining
 * width; the rest (one to three selects) are 160 px. Spec: design-system/components/filter-toolbar.md
 *
 * ```html
 * <ff-filter-toolbar>
 *   <ff-search aria-label="Search logs" />
 *   <ff-select aria-label="Time range" [options]="ranges" [(value)]="range" />
 * </ff-filter-toolbar>
 * ```
 */
@Component({
  selector: 'ff-filter-toolbar',
  host: { '[class]': 'classes', role: 'group', '[attr.aria-label]': 'label()' },
  template: '<ng-content />',
})
export class FfFilterToolbar {
  /** Default: "Filters". */
  readonly label = input('Filters');

  protected readonly classes = filterToolbar();
}
