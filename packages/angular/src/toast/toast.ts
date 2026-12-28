import {
  Component,
  computed,
  inject,
  Injectable,
  input,
  output,
  signal,
  type OnDestroy,
  booleanAttribute,
  afterNextRender,
  DestroyRef,
  ElementRef,
} from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { LucideCircleCheck, LucideCircleX, LucideInfo, LucideTriangleExclamationPoint, LucideX } from '@lucide/angular';
import {
  mergeClasses,
  connectToaster,
  iconButton,
  toast,
  toaster,
  ToastQueue,
  type ToastItem,
  type ToastOptions,
  type ToastStatus,
} from '@frankframework/ui-styles/internal';
import { FfButton } from '../button/button';
import { FF_MESSAGES } from '../messages/messages';

/**
 * One toast. Usually shown through FfToasts; use it directly only for a static example.
 * Spec: design-system/components/toast.md
 */
@Component({
  selector: 'ff-toast',
  imports: [FfButton, LucideCircleCheck, LucideCircleX, LucideInfo, LucideTriangleExclamationPoint, LucideX],
  host: {
    '[class]': 'hostClasses()',
    // `title` is an input here, not the browser's tooltip on the whole element.
    '[attr.title]': 'null',
    // Errors interrupt (alert); the rest wait for a pause (the toaster is a polite live region).
    '[attr.role]': "status() === 'error' ? 'alert' : null",
  },
  template: `
    @switch (status()) {
      @case ('success') {
        <svg lucideCircleCheck [class]="styles().icon()" aria-hidden="true"></svg>
      }
      @case ('error') {
        <svg lucideCircleX [class]="styles().icon()" aria-hidden="true"></svg>
      }
      @case ('warning') {
        <svg lucideTriangleExclamationPoint [class]="styles().icon()" aria-hidden="true"></svg>
      }
      @default {
        <svg lucideInfo [class]="styles().icon()" aria-hidden="true"></svg>
      }
    }
    <div [class]="styles().body()">
      <p [class]="styles().title()">{{ title() }}</p>
      @if (message()) {
        <p [class]="styles().message()">{{ message() }}</p>
      }
      @if (actionLabel()) {
        <button type="button" ff-button variant="ghost" size="sm" [class]="styles().action()" (click)="action.emit()">
          {{ actionLabel() }}
        </button>
      }
    </div>
    @if (closable()) {
      <button type="button" [attr.aria-label]="messages().close" [class]="closeClasses" (click)="closed.emit()">
        <svg lucideX aria-hidden="true"></svg>
      </button>
    }
  `,
})
export class FfToast {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  /** Default: `info`. */
  readonly status = input<ToastStatus>('info');
  readonly title = input.required<string>();
  readonly message = input<string>();
  /** Shows the close button. */
  readonly closable = input(true, { transform: booleanAttribute });
  readonly closed = output();
  /** Shows a button with this text, like Undo. */
  readonly actionLabel = input<string>();
  readonly action = output();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly closeClasses = iconButton({ size: 'sm' });
  protected readonly styles = computed(() => toast({ status: this.status() }));
}

export type { ToastOptions };

/**
 * Shows and closes toasts. Put `<ff-toaster />` once in the app's root template. A toast stays while the pointer or
 * the focus is on it; the newest five show, older ones wait for their turn.
 *
 * ```ts
 * private readonly toasts = inject(FfToasts);
 * this.toasts.show({ status: 'success', title: 'Configuration applied' });
 * this.toasts.show({ title: 'Secret deleted', action: { label: 'Undo', onAction: () => this.restore() } });
 * ```
 */
@Injectable({ providedIn: 'root' })
export class FfToasts implements OnDestroy {
  private readonly queue = new ToastQueue();
  private readonly shown = signal<readonly ToastItem[]>([]);
  /** The toasts on the screen, oldest first. */
  readonly toasts = this.shown.asReadonly();

  constructor() {
    this.queue.subscribe(() => this.shown.set(this.queue.get()));
  }

  /** Shows a toast; returns its id. */
  show(options: ToastOptions): number {
    return this.queue.show(options);
  }

  dismiss(id: number): void {
    this.queue.dismiss(id);
  }

  /** For the toaster: the element that shows the toasts. Internal. */
  connect(element: HTMLElement): () => void {
    return connectToaster(element, this.queue);
  }

  ngOnDestroy(): void {
    this.queue.pause('gone');
  }
}

/**
 * The corner where toasts stack. Place it once, in the app's root template; it moves itself to the end of <body> and
 * shows above modals.
 */
@Component({
  selector: 'ff-toaster',
  imports: [FfToast],
  host: {
    '[class]': 'hostClasses()',
    '[attr.aria-label]': 'messages().notifications',
    'aria-live': 'polite',
    role: 'region',
    // In the browser's top layer, where the CDK puts its overlays too. A modal leaves it readable.
    popover: 'manual',
  },
  template: `
    @for (item of toasts.toasts(); track item.id) {
      <ff-toast
        [status]="item.status ?? 'info'"
        [title]="item.title"
        [message]="item.message"
        [actionLabel]="item.action?.label"
        (action)="toasts.dismiss(item.id); item.action!.onAction()"
        (closed)="toasts.dismiss(item.id)"
      />
    }
  `,
})
export class FfToaster {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly toasts = inject(FfToasts);
  protected readonly classes = toaster();

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const dialog = inject(Dialog);
    const destroyRef = inject(DestroyRef);
    // In the browser only: the server renders no overlays.
    afterNextRender(() => {
      // Out of the app's root element, which a modal hides from screen readers.
      element.ownerDocument.body.append(element);
      element.showPopover();
      // The last one shown is on top: above each modal that opens.
      const opened = dialog.afterOpened.subscribe(() => {
        element.hidePopover();
        element.showPopover();
      });
      const disconnect = this.toasts.connect(element);
      destroyRef.onDestroy(() => {
        opened.unsubscribe();
        disconnect();
        element.remove();
      });
    });
  }
}
