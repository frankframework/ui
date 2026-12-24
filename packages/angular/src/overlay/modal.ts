import { Component, computed, input } from '@angular/core';
import { LucideX } from '@lucide/angular';
import { modal, type ModalLayout } from '@frankframework/ui-styles/internal';
import { DialogFrame, dialogTemplate } from './dialog-frame';

/**
 * A dialog on top of the page. Behaviour from the Angular CDK dialog: focus stays inside, Escape and the
 * backdrop close it, focus returns to where it was, the page does not scroll.
 * Spec: design-system/components/modal.md
 *
 * ```html
 * <ff-modal [(open)]="restartOpen" title="Restart Test?" layout="confirm">
 *   The app is unavailable for about a minute.
 *   <ng-container footer>
 *     <button ff-button variant="secondary" (click)="restartOpen.set(false)">Cancel</button>
 *     <button ff-button (click)="restart()">Restart</button>
 *   </ng-container>
 * </ff-modal>
 * ```
 */
@Component({
  selector: 'ff-modal',
  imports: [LucideX],
  // The dialog renders in an overlay; the element itself takes no room.
  host: { class: 'hidden' },
  template: dialogTemplate,
})
export class FfModal extends DialogFrame {
  /** `form` has lines between header, body and footer; `confirm` is a question and its buttons. Default: `form`. */
  readonly layout = input<ModalLayout>('form');
  /** `alertdialog` for questions that need an answer, like confirming a delete. */
  readonly role = input<'dialog' | 'alertdialog'>('dialog');

  protected readonly styles = computed(() => modal({ layout: this.layout() }));

  protected override dialogRole() {
    return this.role();
  }
}
