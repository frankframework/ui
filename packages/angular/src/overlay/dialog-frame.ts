import { Dialog, type DialogRef } from '@angular/cdk/dialog';
import type { PositionStrategy } from '@angular/cdk/overlay';
import {
  DestroyRef,
  Directive,
  effect,
  inject,
  input,
  model,
  TemplateRef,
  viewChild,
  type Signal,
} from '@angular/core';
import { iconButton, type drawer, type modal } from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';
import { onOverlayEscape } from './overlay-escape';

let nextId = 0;

/** The template of modal and drawer: header, body and footer. */
export const dialogTemplate = `
    <ng-template #content>
      <div [class]="styles().dialog({ class: panelClass() })">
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
`;

/** What a modal and a drawer have in common. Not exported from the package. */
@Directive()
export abstract class DialogFrame {
  /** Two-way bindable: `[(open)]`. Escape, the close button and the backdrop (`dismissable`) set it to false. */
  readonly open = model(false);
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  /**
   * A click on the backdrop closes it. Default: true, but not for an `alertdialog`. Turn it off for a form that would
   * lose what was typed. Escape and the close button always work.
   */
  readonly dismissable = input<boolean>();
  /** Classes of the app for the panel, which win from its own: `w-200` makes it wider. The element itself shows nothing. */
  readonly panelClass = input('');

  private readonly dialog = inject(Dialog);
  private readonly content = viewChild.required<TemplateRef<unknown>>('content');
  private ref: DialogRef | null = null;
  private destroyed = false;

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly titleId = `ff-modal-${nextId++}-title`;
  protected readonly subtitleId = `${this.titleId}-subtitle`;
  protected readonly closeClasses = iconButton({ size: 'sm' });
  protected abstract readonly styles: Signal<ReturnType<typeof modal> | ReturnType<typeof drawer>>;

  constructor() {
    effect(() => {
      if (this.open() && !this.ref) this.show();
      if (!this.open() && this.ref) this.ref.close();
    });
    // The CDK keeps a dialog open when its opener goes (another route, an @if), and the page inert under it.
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.ref?.close();
    });
  }

  protected dialogRole(): 'dialog' | 'alertdialog' {
    return 'dialog';
  }

  /** Where it goes and how high it is. Without it the CDK centres the dialog, like React Aria's overlay with flexbox. */
  protected placement(): { positionStrategy?: PositionStrategy; height?: string } {
    return {};
  }

  private show(): void {
    const ref = this.dialog.open(this.content(), {
      ...this.placement(),
      role: this.dialogRole(),
      ariaLabelledBy: this.titleId,
      ariaDescribedBy: this.subtitle() ? this.subtitleId : null,
      // The dialog itself gets focus, like React Aria; Tab then goes to the first control.
      autoFocus: 'dialog',
      backdropClass: this.styles().backdrop(),
      // Escape and the backdrop are handled below: the CDK can only turn off both.
      disableClose: true,
    });
    ref.backdropClick.subscribe(() => {
      if (this.dismissable() ?? this.dialogRole() !== 'alertdialog') ref.close();
    });
    onOverlayEscape(ref.overlayRef, () => ref.close());
    ref.closed.subscribe(() => {
      this.ref = null;
      if (!this.destroyed) this.open.set(false);
    });
    this.ref = ref;
  }
}
