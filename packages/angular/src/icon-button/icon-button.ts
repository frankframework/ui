import { Component, computed, input } from '@angular/core';
import {
  mergeClasses,
  iconButton,
  type IconButtonSize,
  type IconButtonVariant,
} from '@frankframework/ui-styles/internal';

/**
 * A square button with only an icon. Spec: design-system/components/icon-button.md
 *
 * ```html
 * <button ff-icon-button label="Delete" variant="danger" (click)="delete()"><svg lucideTrash></svg></button>
 * ```
 */
@Component({
  selector: 'button[ff-icon-button]',
  template: '<ng-content />',
  host: {
    '[class]': 'hostClasses()',
    '[attr.type]': 'type()',
    '[attr.aria-label]': 'label()',
  },
})
export class FfIconButton {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  /** What the button does, for screen readers (it has no visible text). */
  readonly label = input.required<string>();
  /** Visual style. Default: `ghost`. */
  readonly variant = input<IconButtonVariant>('ghost');
  /** Default: `md`. */
  readonly size = input<IconButtonSize>('md');
  /** Native button type. Default `button`, so it doesn't submit forms by accident. */
  readonly type = input<'button' | 'submit' | 'reset'>('button');

  protected readonly classes = computed(() => iconButton({ variant: this.variant(), size: this.size() }));
}
