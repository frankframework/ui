import { Dialog, type DialogRef } from '@angular/cdk/dialog';
import { Component, computed, effect, inject, input, model, TemplateRef, viewChild } from '@angular/core';
import { LucideX } from '@lucide/angular';
import { iconButton, modal, type ModalLayout } from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';
import { onOverlayEscape } from './overlay-escape';

let nextId = 0;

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
  template: `
    <ng-template #content>
      <div [class]="styles().dialog()">
        <div [class]="styles().header()">
          <div [class]="styles().titles()">
            <h2 [id]="titleId" [class]="styles().title()">{{ title() }}</h2>
            @if (subtitle()) {
              <p [id]="subtitleId" [class]="styles().subtitle()">{{ subtitle() }}</p>
            }
          </div>
          <button type="button" [attr.aria-label]="messages().close" [class]="closeClasses" (click)="open.set(false)">
            <svg lucideX aria-hidden="true"></svg>
          </button>
        </div>
        <div [class]="styles().body()"><ng-content /></div>
        <div [class]="styles().footer()"><ng-content select="[footer]" /></div>
      </div>
    </ng-template>
  `,
})
export class FfModal {
  /** Two-way bindable: `[(open)]`. Escape, the close button and the backdrop (`dismissable`) set it to false. */
  readonly open = model(false);
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  /** `form` has lines between header, body and footer; `confirm` is a question and its buttons. Default: `form`. */
  readonly layout = input<ModalLayout>('form');
  /** `alertdialog` for questions that need an answer, like confirming a delete. */
  readonly role = input<'dialog' | 'alertdialog'>('dialog');
  /**
   * A click on the backdrop closes it. Default: true, but not for an `alertdialog`. Turn it off for a form that would
   * lose what was typed. Escape and the close button always work.
   */
  readonly dismissable = input<boolean>();

  private readonly dialog = inject(Dialog);
  private readonly content = viewChild.required<TemplateRef<unknown>>('content');
  private ref: DialogRef | null = null;

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly titleId = `ff-modal-${nextId++}-title`;
  protected readonly subtitleId = `${this.titleId}-subtitle`;
  protected readonly closeClasses = iconButton({ size: 'sm' });
  protected readonly styles = computed(() => modal({ layout: this.layout() }));

  constructor() {
    effect(() => {
      if (this.open() && !this.ref) this.show();
      if (!this.open() && this.ref) this.ref.close();
    });
  }

  private show(): void {
    const { backdrop } = this.styles();
    const ref = this.dialog.open(this.content(), {
      role: this.role(),
      ariaLabelledBy: this.titleId,
      ariaDescribedBy: this.subtitle() ? this.subtitleId : null,
      // The dialog itself gets focus, like React Aria; Tab then goes to the first control.
      autoFocus: 'dialog',
      // The CDK centres the dialog; React Aria's overlay does the same with flexbox.
      backdropClass: backdrop(),
      // Escape and the backdrop are handled below: the CDK can only turn off both.
      disableClose: true,
    });
    ref.backdropClick.subscribe(() => {
      if (this.dismissable() ?? this.role() !== 'alertdialog') ref.close();
    });
    onOverlayEscape(ref.overlayRef, () => ref.close());
    ref.closed.subscribe(() => {
      this.ref = null;
      this.open.set(false);
    });
    this.ref = ref;
  }
}
