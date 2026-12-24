import { createGlobalPositionStrategy } from '@angular/cdk/overlay';
import { Component, computed, inject, Injector, input } from '@angular/core';
import { LucideX } from '@lucide/angular';
import { drawer, type DrawerSide, type DrawerSize } from '@frankframework/ui-styles/internal';
import { DialogFrame, dialogTemplate } from './dialog-frame';

/**
 * A dialog along the side of the window, as high as the window: the details of a row, or a form too long for a modal.
 * Behaves like the modal. It covers the page: for details that stay next to the page while working, use the split view.
 *
 * ```html
 * <ff-drawer [(open)]="open" title="Message 4f2a">
 *   …
 *   <ng-container footer><button ff-button (click)="open.set(false)">Done</button></ng-container>
 * </ff-drawer>
 * ```
 */
@Component({
  selector: 'ff-drawer',
  imports: [LucideX],
  // The dialog renders in an overlay; the element itself takes no room.
  host: { class: 'hidden' },
  template: dialogTemplate,
})
export class FfDrawer extends DialogFrame {
  /** The side of the window: `end` is the right in left-to-right languages. Default: `end`. */
  readonly side = input<DrawerSide>('end');
  /** The width. Default: `md`, as wide as a modal. */
  readonly size = input<DrawerSize>('md');

  private readonly injector = inject(Injector);
  protected readonly styles = computed(() => drawer({ side: this.side(), size: this.size() }));

  protected override placement() {
    const strategy = createGlobalPositionStrategy(this.injector).top('0');
    return {
      positionStrategy: this.side() === 'start' ? strategy.start('0') : strategy.end('0'),
      height: '100%',
    };
  }
}
