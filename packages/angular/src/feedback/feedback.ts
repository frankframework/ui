import { Component, computed, input, inject, numberAttribute } from '@angular/core';
import { LucideLoaderCircle } from '@lucide/angular';
import {
  mergeClasses,
  emptyState,
  meterLevel,
  progressMeter,
  spinner,
  type MeterLevel,
  type SpinnerSize,
} from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

let nextId = 0;

/**
 * How full a resource is: CPU, memory, storage. Spec: design-system/components/progress-meter.md
 *
 * ```html
 * <ff-progress-meter label="Processor (CPU)" [value]="45" valueText="45% of 500m" />
 * ```
 */
@Component({
  selector: 'ff-progress-meter',
  host: { '[class]': 'hostClasses()' },
  template: `
    <div [class]="styles().header()">
      <span [id]="labelId" [class]="styles().label()">{{ label() }}</span>
      <span [class]="styles().value()">{{ text() }}</span>
    </div>
    <div
      role="meter"
      [attr.aria-labelledby]="labelId"
      aria-valuemin="0"
      aria-valuemax="100"
      [attr.aria-valuenow]="percent()"
      [attr.aria-valuetext]="text() + ', ' + levelLabel()"
      [class]="styles().track()"
    >
      <div [class]="styles().fill()" [style.width.%]="percent()"></div>
    </div>
    <span [class]="styles().level()">{{ levelLabel() }}</span>
  `,
})
export class FfProgressMeter {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  /** What is measured, like "Processor (CPU)". */
  readonly label = input.required<string>();
  /** How full, in percent (0–100). */
  readonly value = input.required<number>();
  /** The value in words, like "45% of 500m". Default: "45%". */
  readonly valueText = input<string>();
  /** Default: from the value (70% busy, 85% near limit, 100% at limit). */
  readonly level = input<MeterLevel>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly labelId = `ff-meter-${nextId++}`;
  protected readonly percent = computed(() => Math.min(100, Math.max(0, this.value())));
  protected readonly currentLevel = computed(() => this.level() ?? meterLevel(this.percent()));
  protected readonly levelLabel = computed(() => this.messages().meterLevels[this.currentLevel()]);
  protected readonly text = computed(() => this.valueText() ?? `${Math.round(this.percent())}%`);
  protected readonly styles = computed(() => progressMeter({ level: this.currentLevel() }));
}

/**
 * Shown where content will appear, with what to do next. Spec: design-system/components/empty-state.md
 * The first projected `<svg>` is the icon; everything else is the actions.
 *
 * ```html
 * <ff-empty-state title="No configuration yet" description="Upload a .jar to Test.">
 *   <svg lucideInbox></svg>
 *   <button ff-button><svg lucideUpload></svg> Upload configuration</button>
 * </ff-empty-state>
 * ```
 */
@Component({
  selector: 'ff-empty-state',
  host: {
    '[class]': 'hostClasses()',
    // `title` is an input here, not the browser's tooltip on the whole element.
    '[attr.title]': 'null',
  },
  template: `
    <div [class]="styles.icon()" aria-hidden="true"><ng-content select="svg" /></div>
    <h3 [attr.aria-level]="level()" [class]="styles.title()">{{ title() }}</h3>
    @if (description()) {
      <p [class]="styles.description()">{{ description() }}</p>
    }
    <div [class]="styles.action()"><ng-content /></div>
  `,
})
export class FfEmptyState {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles.root(), this.hostClass()));

  readonly title = input.required<string>();
  /** Heading level of the title (2 … 6). Pick the one that fits the page's outline. Default: 3. */
  readonly level = input(undefined, { transform: numberAttribute });
  readonly description = input<string>();

  protected readonly styles = emptyState();
}

/** Something is loading. Screen readers hear the label. */
@Component({
  selector: 'ff-spinner',
  imports: [LucideLoaderCircle],
  host: { role: 'status', class: 'inline-flex' },
  template: `
    <svg lucideLoaderCircle [class]="classes()" aria-hidden="true"></svg>
    <span class="sr-only">{{ label() ?? messages().loading }}</span>
  `,
})
export class FfSpinner {
  /** Default: `md`. */
  readonly size = input<SpinnerSize>('md');
  /** Read by screen readers. Default: "Loading". */
  readonly label = input<string>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly classes = computed(() => spinner({ size: this.size() }));
}
