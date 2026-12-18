import { Component, computed, input } from '@angular/core';
import { button, type ButtonSize, type ButtonVariant } from '@frankframework/ui-styles';

/**
 * A native `<button>` (or `<a>`) with the design-system styles.
 * Spec: design-system/components/button.md
 *
 * ```html
 * <button ff-button variant="secondary" size="sm" (click)="save()">Save</button>
 * ```
 */
@Component({
  selector: 'button[ff-button], a[ff-button]',
  template: '<ng-content />',
  host: {
    '[class]': 'classes()',
    '[attr.type]': 'type()',
  },
})
export class FfButton {
  /** Visual style. Default: `primary`. */
  readonly variant = input<ButtonVariant>('primary');
  /** Height and padding. Default: `md`. */
  readonly size = input<ButtonSize>('md');
  /** Native button type. Default `button`, so it doesn't submit forms by accident. */
  readonly type = input<'button' | 'submit' | 'reset'>('button');

  protected readonly classes = computed(() => button({ variant: this.variant(), size: this.size() }));
}
