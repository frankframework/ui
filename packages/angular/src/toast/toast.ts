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
} from '@angular/core';
import { LucideCircleCheck, LucideCircleX, LucideInfo, LucideTriangleExclamationPoint, LucideX } from '@lucide/angular';
import { iconButton, toast, toastDuration, toaster, type ToastStatus } from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

/**
 * One toast. Usually shown through FfToasts; use it directly only for a static example.
 * Spec: design-system/components/toast.md
 */
@Component({
  selector: 'ff-toast',
  imports: [LucideCircleCheck, LucideCircleX, LucideInfo, LucideTriangleExclamationPoint, LucideX],
  host: {
    '[class]': 'styles().root()',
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
    </div>
    @if (closable()) {
      <button type="button" [attr.aria-label]="messages().close" [class]="closeClasses" (click)="closed.emit()">
        <svg lucideX aria-hidden="true"></svg>
      </button>
    }
  `,
})
export class FfToast {
  /** Default: `info`. */
  readonly status = input<ToastStatus>('info');
  readonly title = input.required<string>();
  readonly message = input<string>();
  /** Shows the close button. */
  readonly closable = input(true, { transform: booleanAttribute });
  readonly closed = output();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly closeClasses = iconButton({ size: 'sm' });
  protected readonly styles = computed(() => toast({ status: this.status() }));
}

export interface ToastOptions {
  status?: ToastStatus;
  title: string;
  message?: string;
  /** Milliseconds before it closes by itself; 0 keeps it open. Default: 5 s, warnings 8 s, errors stay. */
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: number;
}

/**
 * Shows and closes toasts. Put `<ff-toaster />` once in the app's root template.
 *
 * ```ts
 * private readonly toasts = inject(FfToasts);
 * this.toasts.show({ status: 'success', title: 'Configuration applied' });
 * ```
 */
@Injectable({ providedIn: 'root' })
export class FfToasts implements OnDestroy {
  private nextId = 0;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  readonly toasts = signal<ToastItem[]>([]);

  /** Shows a toast; returns its id. */
  show(options: ToastOptions): number {
    const id = this.nextId++;
    this.toasts.update((current) => [...current, { ...options, id }]);
    const duration = options.duration ?? toastDuration[options.status ?? 'info'];
    if (duration > 0)
      this.timers.set(
        id,
        setTimeout(() => this.dismiss(id), duration),
      );
    return id;
  }

  dismiss(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.toasts.update((current) => current.filter((item) => item.id !== id));
  }

  ngOnDestroy(): void {
    this.timers.forEach(clearTimeout);
  }
}

/** The corner where toasts stack. Place it once, in the app's root template. */
@Component({
  selector: 'ff-toaster',
  imports: [FfToast],
  host: {
    '[class]': 'classes',
    '[attr.aria-label]': 'messages().notifications',
    'aria-live': 'polite',
    role: 'region',
  },
  template: `
    @for (item of toasts.toasts(); track item.id) {
      <ff-toast
        [status]="item.status ?? 'info'"
        [title]="item.title"
        [message]="item.message"
        (closed)="toasts.dismiss(item.id)"
      />
    }
  `,
})
export class FfToaster {
  protected readonly messages = inject(FF_MESSAGES);
  protected readonly toasts = inject(FfToasts);
  protected readonly classes = toaster();
}
