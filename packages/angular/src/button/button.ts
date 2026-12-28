import { booleanAttribute, Component, computed, ElementRef, inject, input } from '@angular/core';
import { LucideLoaderCircle } from '@lucide/angular';
import { mergeClasses, button, spinner, type ButtonSize, type ButtonVariant } from '@frankframework/ui-styles/internal';

const pressKeys = ['Enter', ' ', 'ArrowDown', 'ArrowUp'];

/**
 * A native `<button>` (or `<a>`) with the design-system styles.
 * Spec: design-system/components/button.md
 *
 * ```html
 * <button ff-button variant="secondary" size="sm" (click)="save()">Save</button>
 * <button ff-button variant="secondary"><svg lucideUpload></svg> Upload</button>
 * <button ff-button [loading]="saving()">Save</button>
 * ```
 */
@Component({
  selector: 'button[ff-button], a[ff-button]',
  imports: [LucideLoaderCircle],
  template: `
    @if (loading()) {
      <svg lucideLoaderCircle [class]="spinnerClasses" aria-hidden="true"></svg>
    }
    <ng-content />
  `,
  host: {
    '[class]': 'hostClasses()',
    '[attr.type]': 'type()',
    '[attr.aria-disabled]': 'loading() || null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class FfButton {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  /** Visual style. Default: `primary`. */
  readonly variant = input<ButtonVariant>('primary');
  /** Height and padding. Default: `md`. */
  readonly size = input<ButtonSize>('md');
  /** Native button type. Default `button`, so it doesn't submit forms by accident. */
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  /** Shows a spinner and ignores clicks, without greying out. */
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly spinnerClasses = spinner();

  constructor() {
    // While loading, clicks and the keys that press or open (a menu trigger opens on the arrows) stop here: a capture
    // listener runs before the element's own handlers, and preventDefault stops a submit button from submitting.
    // Other keys go on: Tab must leave it, and Escape close the dialog around it.
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const stop = (event: Event) => {
      if (!this.loading() || (event instanceof KeyboardEvent && !pressKeys.includes(event.key))) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    for (const type of ['click', 'keydown']) element.addEventListener(type, stop, { capture: true });
  }
  protected readonly classes = computed(() =>
    button({ variant: this.variant(), size: this.size(), loading: this.loading() }),
  );
}
