import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  forwardRef,
  input,
  model,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { NumberFormatter } from '@internationalized/number';
import { clamp, slider, snapValueToStep } from '@frankframework/ui-styles';

let nextId = 0;

/**
 * A number, or a range, picked on a track. The same behaviour as React Aria's Slider, which the React version uses
 * (ADR 0003): each thumb is a slider (a native range input underneath); Left and Down step down, Right and Up step
 * up, Shift with an arrow and Page Up or Page Down by a tenth, Home and End to the ends; clicking the track moves
 * the nearest thumb there, and thumbs can be dragged. The two thumbs of a range cannot pass each other.
 * Works with `[(value)]` and with Angular forms.
 *
 * ```html
 * <ff-slider label="Retention" [(value)]="days" [max]="90" [formatOptions]="{ style: 'unit', unit: 'day' }" />
 * ```
 */
@Component({
  selector: 'ff-slider',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfSlider), multi: true }],
  host: {
    role: 'group',
    '[id]': 'id',
    '[attr.aria-labelledby]': "label() ? id + '-label' : null",
    '[attr.aria-label]': 'label() ? null : ariaLabel() ?? null',
    'data-orientation': 'horizontal',
    '[class]': 'styles().root()',
  },
  template: `
    @if (label(); as text) {
      <div [class]="styles().header()">
        <!-- Names the thumbs through aria-labelledby, as React Aria does: a for= would point at one thumb only. -->
        <!-- eslint-disable-next-line @angular-eslint/template/label-has-associated-control -->
        <label [id]="id + '-label'" [class]="styles().label()">{{ text }}</label>
        <output [attr.for]="outputFor()" aria-live="off" [class]="styles().output()">{{ formatted() }}</output>
      </div>
    }
    <div
      #track
      data-orientation="horizontal"
      [class]="styles().track()"
      style="position: relative; touch-action: none"
      (pointerdown)="onTrackDown($event)"
    >
      <div [class]="styles().rail()"></div>
      <div [class]="styles().fill()" [style.--ff-slider-start]="fillStart()" [style.--ff-slider-end]="fillEnd()"></div>
      @for (thumb of values(); track $index; let index = $index) {
        <div
          [class]="styles().thumb()"
          style="position: absolute; touch-action: none"
          [style.left.%]="percent(thumb) * 100"
          [attr.data-dragging]="dragging() === index || null"
          (pointerdown)="onThumbDown($event, index)"
        >
          <div [style]="visuallyHidden">
            <input
              #thumbInput
              type="range"
              tabindex="0"
              [id]="id + '-' + index"
              [attr.aria-label]="range() ? thumbLabels()[index] : label() ? null : (ariaLabel() ?? null)"
              [attr.aria-labelledby]="
                label() ? (range() ? id + '-' + index + ' ' + id + '-label' : id + '-label') : null
              "
              [min]="thumbMin(index)"
              [max]="thumbMax(index)"
              [step]="step()"
              aria-orientation="horizontal"
              [attr.aria-valuetext]="formatter().format(thumb)"
              [disabled]="isDisabled()"
              [value]="thumb"
              (input)="onNativeInput($event, index)"
              (keydown)="onKeydown($event, index)"
              (blur)="onTouched()"
            />
          </div>
        </div>
      }
    </div>
  `,
})
export class FfSlider implements ControlValueAccessor {
  /** Shown above the track, with the value on the right. Without it, give `aria-label`. */
  readonly label = input<string>();
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** One number, or two for a range with two thumbs. Two-way bindable: `[(value)]`. Changes while dragging. */
  readonly value = model<number | number[]>(0);
  /** Emits once a drag or key press ends: for changes that cost something, like a request. */
  readonly changeEnd = output<number | number[]>();
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  /** How the value shows, as for `Intl.NumberFormat`: `{ style: 'percent' }`, `{ style: 'unit', unit: 'second' }`. */
  readonly formatOptions = input<Intl.NumberFormatOptions>();
  /** Names of the two thumbs of a range. */
  readonly thumbLabels = input<[string, string]>(['Minimum', 'Maximum']);
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly id = `ff-slider-${nextId++}`;
  protected readonly visuallyHidden =
    'border: 0; clip: rect(0 0 0 0); clip-path: inset(50%); height: 1px; margin: -1px; overflow: hidden; padding: 0; position: absolute; width: 1px; white-space: nowrap';
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly inputs = viewChildren<ElementRef<HTMLInputElement>>('thumbInput');

  private readonly disabledByForm = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.disabledByForm());
  protected readonly styles = computed(() => slider({ disabled: this.isDisabled() }));
  protected readonly dragging = signal<number | undefined>(undefined);

  protected readonly range = computed(() => Array.isArray(this.value()));
  /** The values, each kept on a step and between its neighbours, as React Aria does. */
  protected readonly values = computed(() => {
    const raw = this.value();
    const values = Array.isArray(raw) ? raw : [raw];
    return values.map((value, index) =>
      snapValueToStep(
        value,
        index === 0 ? this.min() : values[index - 1],
        index === values.length - 1 ? this.max() : values[index + 1],
        this.step(),
      ),
    );
  });
  protected readonly formatter = computed(
    () =>
      new NumberFormatter((typeof navigator !== 'undefined' && navigator.language) || 'en-US', this.formatOptions()),
  );
  protected readonly formatted = computed(() => {
    const values = this.values();
    return values.length === 2
      ? this.formatter().formatRange(values[0], values[1])
      : this.formatter().format(values[0]);
  });
  protected readonly outputFor = computed(() =>
    this.values()
      .map((_, index) => `${this.id}-${index}`)
      .join(' '),
  );
  protected readonly fillStart = computed(() => `${this.range() ? this.percent(this.values()[0]) * 100 : 0}%`);
  protected readonly fillEnd = computed(() => `${this.percent(this.values()[this.values().length - 1]) * 100}%`);
  /** A tenth of the range, on a step, at least one step. */
  private readonly pageSize = computed(() => {
    const page = (this.max() - this.min()) / 10;
    return Math.max(snapValueToStep(page, 0, page + this.step(), this.step()), this.step());
  });

  protected percent(value: number): number {
    return (value - this.min()) / (this.max() - this.min());
  }

  protected thumbMin(index: number): number {
    return index === 0 ? this.min() : this.values()[index - 1];
  }

  protected thumbMax(index: number): number {
    const values = this.values();
    return index === values.length - 1 ? this.max() : values[index + 1];
  }

  private setThumb(index: number, value: number): void {
    if (this.isDisabled()) return;
    const snapped = snapValueToStep(value, this.thumbMin(index), this.thumbMax(index), this.step());
    const values = this.values();
    if (values[index] === snapped) return;
    const next = values.map((old, i) => (i === index ? snapped : old));
    const result = this.range() ? next : next[0];
    this.value.set(result);
    this.onChange(result);
    // The native input shows the value now, not at the next render.
    const input = this.inputs()[index]?.nativeElement;
    if (input) input.value = String(snapped);
  }

  private stepThumb(index: number, by: number): void {
    this.setThumb(index, snapValueToStep(this.values()[index] + by, this.min(), this.max(), this.step()));
  }

  private end(): void {
    this.changeEnd.emit(this.value());
  }

  protected onNativeInput(event: Event, index: number): void {
    this.setThumb(index, parseFloat((event.target as HTMLInputElement).value));
    // Keep the input on the committed value when the change was refused (another thumb in the way).
    (event.target as HTMLInputElement).value = String(this.values()[index]);
  }

  protected onKeydown(event: KeyboardEvent, index: number): void {
    if (this.isDisabled()) return;
    const step = event.shiftKey ? this.pageSize() : this.step();
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        this.stepThumb(index, Math.max(step, this.step()));
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        this.stepThumb(index, -Math.max(step, this.step()));
        break;
      case 'PageUp':
        this.stepThumb(index, this.pageSize());
        break;
      case 'PageDown':
        this.stepThumb(index, -this.pageSize());
        break;
      case 'Home':
        this.setThumb(index, this.thumbMin(index));
        break;
      case 'End':
        this.setThumb(index, this.thumbMax(index));
        break;
      default:
        return;
    }
    event.preventDefault();
    this.end();
  }

  /** Clicking the track moves the nearest thumb there; dragging on goes on from there. */
  protected onTrackDown(event: PointerEvent): void {
    if (event.button !== 0 || this.isDisabled() || event.defaultPrevented) return;
    const rect = this.track().nativeElement.getBoundingClientRect();
    const value = this.min() + ((event.clientX - rect.left) / rect.width) * (this.max() - this.min());
    const values = this.values();
    const split = values.findIndex((thumb) => value - thumb < 0);
    let index: number;
    if (split === 0) index = 0;
    else if (split === -1) index = values.length - 1;
    else index = Math.abs(values[split - 1] - value) < Math.abs(values[split] - value) ? split - 1 : split;
    this.drag(event, index, event.clientX - rect.left);
  }

  /** Dragging a thumb moves it by as much as the pointer moves, wherever on the thumb it was grabbed. */
  protected onThumbDown(event: PointerEvent, index: number): void {
    if (event.button !== 0 || this.isDisabled()) return;
    const rect = this.track().nativeElement.getBoundingClientRect();
    event.preventDefault();
    this.drag(event, index, this.percent(this.values()[index]) * rect.width, false);
  }

  private drag(event: PointerEvent, index: number, start: number, jump = true): void {
    event.preventDefault();
    const rect = this.track().nativeElement.getBoundingClientRect();
    this.inputs()[index]?.nativeElement.focus({ preventScroll: true });
    this.dragging.set(index);
    let position = start;
    let last = event.clientX;
    const moveTo = () => {
      const percent = clamp(position / rect.width, 0, 1);
      const raw = percent * (this.max() - this.min()) + this.min();
      const rounded = Math.round((raw - this.min()) / this.step()) * this.step() + this.min();
      this.setThumb(index, clamp(rounded, this.min(), this.max()));
    };
    if (jump) moveTo();
    const move = (moveEvent: PointerEvent) => {
      position += moveEvent.clientX - last;
      last = moveEvent.clientX;
      moveTo();
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      this.dragging.set(undefined);
      this.end();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  // ── ControlValueAccessor: connects the slider to Angular forms ──
  private onChange: (value: number | number[]) => void = () => {
    /* replaced by registerOnChange */
  };
  protected onTouched: () => void = () => {
    /* replaced by registerOnTouched */
  };

  writeValue(value: number | number[] | null): void {
    this.value.set(value ?? this.min());
  }
  registerOnChange(fn: (value: number | number[]) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabledByForm.set(disabled);
  }
}
