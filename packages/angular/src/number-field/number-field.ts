import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  linkedSignal,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { NumberFormatter, NumberParser } from '@internationalized/number';
import { LucideMinus, LucidePlus } from '@lucide/angular';
import {
  announce,
  canStep,
  clamp,
  clearAnnouncements,
  numberField,
  snapValueToStep,
  stepValue,
  hasModifier,
} from '@frankframework/ui-styles/internal';
import { FfFormField } from '../form-field/form-field';
import { FormControlBase } from '../forms/form-control';
import { FF_MESSAGES } from '../messages/messages';

let nextId = 0;

/** The browser's language, as React Aria uses; en-US on the server. */
function defaultLocale(): string {
  return (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
}

/**
 * A number, typed or stepped. The same behaviour as React Aria's NumberField, which the React version uses
 * (ADR 0003): Up and Down step, Page Up and Page Down too, Home and End go to the minimum and maximum, and so does
 * the scroll wheel while the field has focus; the − and + buttons step with the pointer (hold to repeat) and are
 * not in the Tab order. Typing is free but only number characters go in; the number is parsed in the browser's
 * language, clamped and rounded to a step when the field is left or Enter is pressed. Changes are announced.
 * Works with `[(value)]` and with Angular forms; empty is `null` (React: `NaN`).
 *
 * ```html
 * <ff-form-field label="Replicas"><ff-number-field [min]="0" [max]="10" [(value)]="replicas" /></ff-form-field>
 * ```
 */
@Component({
  selector: 'ff-number-field',
  imports: [LucideMinus, LucidePlus],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfNumberField), multi: true }],
  host: { class: 'block', '[attr.aria-label]': 'null', '[attr.name]': 'null' },
  template: `
    <div
      role="group"
      [attr.aria-disabled]="isDisabled() || null"
      [attr.aria-invalid]="field?.invalid() || null"
      [class]="styles().group()"
    >
      <input
        #input
        type="text"
        autocomplete="off"
        autocorrect="off"
        spellcheck="false"
        [attr.aria-roledescription]="messages().numberField"
        [id]="inputId"
        [attr.inputmode]="inputMode()"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-labelledby]="field?.labelId ?? null"
        [attr.aria-describedby]="field?.describedBy() ?? null"
        [attr.aria-invalid]="field?.invalid() || null"
        [attr.aria-required]="field?.required() || null"
        [attr.placeholder]="placeholder() ?? null"
        [disabled]="isDisabled()"
        [value]="text()"
        [class]="styles().input()"
        (beforeinput)="onBeforeInput($event)"
        (input)="onInput()"
        (paste)="onPaste($event)"
        (keydown)="onKeydown($event)"
        (wheel)="onWheel($event)"
        (focus)="focused.set(true)"
        (blur)="onBlur()"
      />
      <button
        type="button"
        tabindex="-1"
        [attr.aria-label]="messages().decrease(accessibleName())"
        [attr.aria-controls]="inputId"
        [disabled]="!canDecrement()"
        [class]="styles().button()"
        (pointerdown)="press($event, '-')"
        (click)="$event.detail === 0 && stepBy('-')"
      >
        <svg lucideMinus aria-hidden="true"></svg>
      </button>
      <button
        type="button"
        tabindex="-1"
        [attr.aria-label]="messages().increase(accessibleName())"
        [attr.aria-controls]="inputId"
        [disabled]="!canIncrement()"
        [class]="styles().button()"
        (pointerdown)="press($event, '+')"
        (click)="$event.detail === 0 && stepBy('+')"
      >
        <svg lucidePlus aria-hidden="true"></svg>
      </button>
    </div>
    @if (name(); as name) {
      <!-- The number itself: what shows is written in the user's language (1.000,5). -->
      <input type="hidden" [name]="name" [value]="value() ?? ''" [disabled]="isDisabled()" />
    }
  `,
})
export class FfNumberField extends FormControlBase<number | null> {
  /** The number; `null` when empty. Two-way bindable: `[(value)]`. Changes when committed, as in React. */
  readonly value = model<number | null>(null);
  readonly min = input<number>();
  readonly max = input<number>();
  /** Default: 1. Typed numbers are rounded to a step when committed. */
  readonly step = input<number>();
  /** How the number shows, as for `Intl.NumberFormat`: `{ style: 'percent' }`, `{ maximumFractionDigits: 2 }`. */
  readonly formatOptions = input<Intl.NumberFormatOptions>();
  readonly placeholder = input<string>();
  /** Accessible name, needed outside a form field. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** Submits the number with a native form, under this name. */
  readonly name = input<string>();

  /** Inside a form field: labelled, described and marked invalid by the field. */
  protected readonly field = inject(FfFormField, { optional: true });
  protected readonly inputId = this.field?.controlId ?? `ff-number-field-${nextId++}`;
  protected readonly messages = inject(FF_MESSAGES);
  /** The field's name, for the buttons: "Increase Replicas". */
  protected readonly accessibleName = computed(() => this.ariaLabel() ?? this.field?.label() ?? '');
  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('input');

  protected readonly styles = computed(() =>
    numberField({ invalid: !!this.field?.invalid(), disabled: this.isDisabled() }),
  );
  protected readonly focused = signal(false);

  private readonly locale = defaultLocale();
  private readonly parser = computed(() => new NumberParser(this.locale, this.formatOptions()));
  private readonly formatter = computed(() => new NumberFormatter(this.locale, this.formatOptions()));
  private readonly numberValue = computed(() => this.value() ?? NaN);
  /** What the input shows: the formatted value, or what is being typed. */
  protected readonly text = linkedSignal(() => this.format(this.numberValue()));
  /** The number being typed, before it is committed. */
  private readonly parsed = computed(() => this.parser().parse(this.text()));
  /** Step for the keys and buttons: `step`, else 1, or 1 % for percentages, as in React Aria. */
  private readonly clampStep = computed(() => {
    const step = this.step();
    if (step !== undefined && !isNaN(step)) return step;
    return this.formatter().resolvedOptions().style === 'percent' ? 0.01 : 1;
  });
  protected readonly canIncrement = computed(
    () => !this.isDisabled() && canStep(this.parsed(), '+', this.clampStep(), this.min(), this.max()),
  );
  protected readonly canDecrement = computed(
    () => !this.isDisabled() && canStep(this.parsed(), '-', this.clampStep(), this.min(), this.max()),
  );
  /** The software keyboard on touch devices, chosen as React Aria does. */
  protected readonly inputMode = computed(() => {
    const min = this.min();
    const negative = min === undefined || isNaN(min) || min < 0;
    const decimals = (this.formatter().resolvedOptions().maximumFractionDigits ?? 0) > 0;
    if (typeof navigator === 'undefined') return 'numeric';
    if (/^iPhone/i.test(navigator.platform)) return negative ? 'text' : decimals ? 'decimal' : 'numeric';
    if (/Android/i.test(navigator.userAgent)) return negative ? 'numeric' : decimals ? 'decimal' : 'numeric';
    return 'numeric';
  });

  private repeatTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    // While the field has focus, every change of the number is read out, as React Aria's spin button does.
    const spoken = computed(() => {
      const value = this.parsed();
      if (isNaN(value)) return '';
      return new NumberFormatter(this.locale, { ...this.formatOptions(), currencySign: undefined }).format(value);
    });
    let previous: string | undefined;
    effect(() => {
      const text = spoken();
      if (previous !== undefined && previous !== text && untracked(this.focused)) {
        clearAnnouncements('assertive');
        announce(text === '' ? untracked(this.messages).emptyNumber : text.replace('-', '\u2212'), 'assertive');
      }
      previous = text;
    });
    inject(DestroyRef).onDestroy(() => this.stopRepeat());
  }

  /** Shows `text` in the input now, not at the next render, so the field never lags behind a key. */
  private show(text: string): void {
    this.text.set(text);
    const input = this.inputRef().nativeElement;
    if (input.value !== text) input.value = text;
  }

  private format(value: number): string {
    return isNaN(value) ? '' : this.formatter().format(value);
  }

  private setValue(value: number): void {
    const next = isNaN(value) ? null : value;
    if (next !== this.value()) {
      this.value.set(next);
      this.onChange(next);
    }
    // The value now, not what was asked for: the app may have taken it back.
    this.show(this.format(this.numberValue()));
  }

  /** Parses, clamps and rounds what was typed, as React Aria's commit. */
  private commit(override?: string): void {
    const text = override ?? this.text();
    if (!text.length) {
      this.setValue(NaN);
      return;
    }
    const parsed = this.parser().parse(text);
    if (isNaN(parsed)) {
      this.show(this.format(this.numberValue()));
      return;
    }
    const step = this.step();
    const snapped =
      step === undefined || isNaN(step)
        ? clamp(parsed, this.min(), this.max())
        : snapValueToStep(parsed, this.min(), this.max(), step);
    this.setValue(this.parser().parse(this.format(snapped)));
  }

  protected stepBy(operator: '+' | '-'): void {
    if (this.isDisabled()) return;
    this.setValue(stepValue(this.parsed(), operator, this.clampStep(), this.min(), this.max()));
  }

  private toLimit(operator: '+' | '-'): void {
    const min = this.min();
    const max = this.max();
    if (operator === '+' && max !== undefined) this.setValue(snapValueToStep(max, min, max, this.clampStep()));
    if (operator === '-' && min !== undefined) this.setValue(min);
  }

  private isValidPartial(text: string): boolean {
    return this.parser().isValidPartialNumber(text, this.min(), this.max());
  }

  /** Only what can still become a number goes in. */
  protected onBeforeInput(event: InputEvent): void {
    if (!event.inputType.startsWith('insert')) return;
    const input = event.target as HTMLInputElement;
    const data = event.data ?? event.dataTransfer?.getData('text/plain') ?? '';
    const next =
      input.value.slice(0, input.selectionStart ?? input.value.length) +
      data +
      input.value.slice(input.selectionEnd ?? input.value.length);
    if (!this.isValidPartial(next)) event.preventDefault();
  }

  protected onInput(): void {
    const input = this.inputRef().nativeElement;
    if (this.isValidPartial(input.value)) this.text.set(input.value);
    else input.value = this.text();
  }

  /** Pasting over the whole value commits it at once. */
  protected onPaste(event: ClipboardEvent): void {
    const input = event.target as HTMLInputElement;
    if ((input.selectionEnd ?? -1) - (input.selectionStart ?? 0) === input.value.length) {
      event.preventDefault();
      this.commit(event.clipboardData?.getData('text/plain').trim() ?? '');
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.isDisabled() || hasModifier(event)) return;
    switch (event.key) {
      case 'ArrowUp':
      case 'PageUp':
        this.stepBy('+');
        break;
      case 'ArrowDown':
      case 'PageDown':
        this.stepBy('-');
        break;
      case 'Home':
        this.toLimit('-');
        break;
      case 'End':
        this.toLimit('+');
        break;
      case 'Enter':
        // Not prevented: Enter still submits the form, with the committed number.
        this.commit();
        return;
      default:
        return;
    }
    event.preventDefault();
  }

  protected onWheel(event: WheelEvent): void {
    if (!this.focused() || this.isDisabled() || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    this.stepBy(event.deltaY > 0 ? '+' : '-');
  }

  protected onBlur(): void {
    this.focused.set(false);
    const before = this.inputRef().nativeElement.value;
    this.commit();
    const after = this.format(this.numberValue());
    if (after !== before) announce(after, 'assertive');
    this.onTouched();
  }

  /** A button press steps once, then repeats while held: after 400 ms (600 ms on touch), every 60 ms. */
  protected press(event: PointerEvent, operator: '+' | '-'): void {
    if (event.button !== 0) return;
    // Focus stays in (or moves to) the input, not the button.
    event.preventDefault();
    this.inputRef().nativeElement.focus();
    this.stopRepeat();
    this.stepBy(operator);
    const repeat = (delay: number) => {
      this.repeatTimer = setTimeout(() => {
        if (!(operator === '+' ? this.canIncrement() : this.canDecrement())) return;
        this.stepBy(operator);
        repeat(60);
      }, delay);
    };
    repeat(event.pointerType === 'touch' ? 600 : 400);
    const stop = () => this.stopRepeat();
    const target = event.currentTarget as HTMLElement;
    for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, stop, { once: true });
    target.addEventListener('pointerleave', stop, { once: true });
  }

  private stopRepeat(): void {
    clearTimeout(this.repeatTimer);
    this.repeatTimer = undefined;
  }

  writeValue(value: number | null): void {
    this.value.set(value ?? null);
  }
}
