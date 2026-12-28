import {
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  Directive,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { LucideCheck, LucideCopy, LucideExternalLink } from '@lucide/angular';
import {
  mergeClasses,
  announce,
  code,
  codeBlock,
  copiedDuration,
  copyText,
  iconButton,
  kbd,
  link,
  type IconButtonSize,
  type IconButtonVariant,
} from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

/** A name, value or command inside a sentence. */
@Directive({ selector: 'code[ff-code]', host: { '[class]': 'hostClasses()' } })
export class FfCode {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  protected readonly classes = code();
}

/**
 * One key of the keyboard. A shortcut is one per key.
 *
 * ```html
 * <kbd ff-kbd>Ctrl</kbd> + <kbd ff-kbd>K</kbd>
 * ```
 */
@Directive({ selector: 'kbd[ff-kbd]', host: { '[class]': 'hostClasses()' } })
export class FfKbd {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  protected readonly classes = kbd();
}

/**
 * Copies a text. The icon turns into a check mark for a moment, and screen readers hear "Copied" (or that it failed).
 * Works on plain http too, where browsers have no clipboard API.
 *
 * ```html
 * <ff-copy-button [value]="clientId()" label="Copy client id" />
 * ```
 */
@Component({
  selector: 'ff-copy-button',
  imports: [LucideCheck, LucideCopy],
  host: { class: 'inline-flex shrink-0' },
  template: `
    <button
      type="button"
      [attr.aria-label]="label() ?? messages().copy"
      [disabled]="disabled()"
      [class]="classes()"
      (click)="copy()"
    >
      @if (done()) {
        <svg lucideCheck aria-hidden="true"></svg>
      } @else {
        <svg lucideCopy aria-hidden="true"></svg>
      }
    </button>
  `,
})
export class FfCopyButton {
  /** The text to copy. */
  readonly value = input.required<string>();
  /** What it copies, for screen readers, like "Copy client id". Default: "Copy". */
  readonly label = input<string>();
  /** Visual style. Default: `ghost`. */
  readonly variant = input<IconButtonVariant>('ghost');
  /** Default: `md`. */
  readonly size = input<IconButtonSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** After copying; `false` when the browser did not allow it. */
  readonly copied = output<boolean>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly done = signal(false);
  protected readonly classes = computed(() => iconButton({ variant: this.variant(), size: this.size() }));
  private timer: ReturnType<typeof setTimeout> | undefined;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      clearTimeout(this.timer);
    });
  }

  protected async copy(): Promise<void> {
    const success = await copyText(this.value());
    const { copied, copyFailed } = this.messages();
    announce(success ? copied : copyFailed, success ? 'polite' : 'assertive');
    if (this.destroyed) return;
    this.copied.emit(success);
    clearTimeout(this.timer);
    this.done.set(success);
    this.timer = setTimeout(() => this.done.set(false), copiedDuration);
  }
}

/**
 * Several lines of code or output, or one command to copy. It does not colour the code: put highlighted code inside
 * the element. For code to edit, use an editor.
 *
 * ```html
 * <ff-code-block title="apisix.yaml" [code]="yaml()" />
 * ```
 */
@Component({
  selector: 'ff-code-block',
  imports: [FfCopyButton],
  host: {
    '[class]': 'hostClasses()',
    '[attr.aria-label]': 'null',
    // `title` is an input here, not the browser's tooltip on the whole element.
    '[attr.title]': 'null',
  },
  template: `
    @if (title()) {
      <div [class]="styles().header()">
        <span [class]="styles().title()">{{ title() }}</span>
        @if (!hideCopy()) {
          <ff-copy-button size="sm" [value]="code()" />
        }
      </div>
    }
    <div [class]="styles().body()">
      <!-- Focusable, so the keyboard can scroll it. -->
      <pre
        role="region"
        tabindex="0"
        [attr.aria-label]="ariaLabel() ?? title() ?? messages().code"
        [class]="styles().pre()"
      ><code><ng-content>{{ code() }}</ng-content></code></pre>
      @if (!title() && !hideCopy()) {
        <ff-copy-button size="sm" [value]="code()" [class]="styles().copy()" />
      }
    </div>
  `,
})
export class FfCodeBlock {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  /** The code: what shows, and what the button copies. */
  readonly code = input.required<string>();
  /** Shown above the code, like a file name. */
  readonly title = input<string>();
  /** Name of the code for screen readers. Default: the title, or "Code". */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** Long lines wrap instead of scrolling. */
  readonly wrap = input(false, { transform: booleanAttribute });
  /** Without a copy button. */
  readonly hideCopy = input(false, { transform: booleanAttribute });

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly styles = computed(() =>
    codeBlock({ wrap: this.wrap(), titled: !!this.title() || this.hideCopy() }),
  );
}

/**
 * A link in a text; `routerLink` works on it. For a link that looks like a button, use `a[ff-button]`; for navigation,
 * `a[ff-nav-item]`.
 *
 * ```html
 * Read the <a ff-link href="https://frankdoc.frankframework.org" external>Frank!Doc</a>.
 * ```
 */
@Component({
  selector: 'a[ff-link]',
  imports: [LucideExternalLink],
  host: {
    '[class]': 'hostClasses()',
    '[attr.target]': 'external() ? "_blank" : target()',
    '[attr.rel]': 'external() ? "noreferrer" : rel()',
  },
  template: `<ng-content />
    @if (external()) {
      <svg lucideExternalLink aria-hidden="true"></svg><span class="sr-only"> {{ messages().opensInNewTab }}</span>
    }`,
})
export class FfLink {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  /** Opens in a new tab, with an icon that shows it; screen readers hear it. */
  readonly external = input(false, { transform: booleanAttribute });
  readonly target = input<string>();
  readonly rel = input<string>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly classes = link();
}
