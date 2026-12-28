import { Component, computed, input } from '@angular/core';
import { mergeClasses, progressBar, type ProgressTone } from '@frankframework/ui-styles/internal';

let nextId = 0;

/**
 * How far a task is: an upload, a deployment. For how full something is (memory, storage), use `ff-progress-meter`;
 * for a short wait, `ff-spinner`.
 *
 * ```html
 * <ff-progress-bar label="Uploading configuration" [value]="45" />
 * ```
 */
@Component({
  selector: 'ff-progress-bar',
  host: { '[class]': 'hostClasses()' },
  template: `
    <div [class]="styles().header()">
      <span [id]="labelId" [class]="styles().label()">{{ label() }}</span>
      @if (text(); as text) {
        <span [class]="styles().value()">{{ text }}</span>
      }
    </div>
    <div
      role="progressbar"
      [attr.aria-labelledby]="labelId"
      aria-valuemin="0"
      aria-valuemax="100"
      [attr.aria-valuenow]="percent()"
      [attr.aria-valuetext]="text()"
      [class]="styles().track()"
    >
      <div [class]="styles().fill()" [style.width.%]="percent()"></div>
    </div>
  `,
})
export class FfProgressBar {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  /** The task, like "Uploading configuration". */
  readonly label = input.required<string>();
  /** How far, in percent (0–100). Leave it out when that is not known. */
  readonly value = input<number>();
  /** The value in words, like "3 of 8 files". Default: "45%". */
  readonly valueText = input<string>();
  /** Colour. Never the only sign: say in the label or `valueText` too that it is done, or failed. Default: `action`. */
  readonly tone = input<ProgressTone>('action');

  protected readonly labelId = `ff-progress-${nextId++}`;
  protected readonly percent = computed(() => {
    const value = this.value();
    return value === undefined ? null : Math.min(100, Math.max(0, value));
  });
  protected readonly text = computed(() => {
    const percent = this.percent();
    return this.valueText() ?? (percent === null ? null : `${Math.round(percent)}%`);
  });
  protected readonly styles = computed(() =>
    progressBar({ tone: this.tone(), indeterminate: this.percent() === null }),
  );
}
