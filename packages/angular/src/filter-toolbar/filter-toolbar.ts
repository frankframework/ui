import { Component, input, inject, computed } from '@angular/core';
import { mergeClasses, filterToolbar } from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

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
  host: { '[class]': 'hostClasses()', role: 'group', '[attr.aria-label]': 'label() ?? messages().filters' },
  template: '<ng-content />',
})
export class FfFilterToolbar {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  /** Default: "Filters". */
  readonly label = input<string>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly classes = filterToolbar();
}
