import { booleanAttribute, Component, computed, inject, input, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { LucideCheck, LucideX } from '@lucide/angular';
import {
  mergeClasses,
  stepper,
  stepStates,
  type Step,
  type StepperOrientation,
} from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

export type { Step, StepperOrientation };

/**
 * Where someone is in a task of several steps. It only shows it: the app has the content of the steps and the buttons to
 * the next one, and moves focus to the content when the step changes. For views that need no order, use tabs.
 *
 * ```html
 * <ol ff-stepper aria-label="Deploy" [steps]="steps" [current]="step()" selectable (stepSelect)="step.set($event)"></ol>
 * ```
 */
@Component({
  selector: 'ol[ff-stepper]',
  imports: [NgTemplateOutlet, LucideCheck, LucideX],
  host: { '[class]': 'hostClasses()' },
  template: `
    @for (item of items(); track item.step.id) {
      <li [attr.aria-current]="item.step.id === current() ? 'step' : null" [class]="item.styles.item()">
        @if (item.button) {
          <button type="button" [class]="item.styles.step()" (click)="stepSelect.emit(item.step.id)">
            <ng-container *ngTemplateOutlet="content; context: { $implicit: item, number: $index + 1 }" />
          </button>
        } @else {
          <div [class]="item.styles.step()">
            <ng-container *ngTemplateOutlet="content; context: { $implicit: item, number: $index + 1 }" />
          </div>
        }
        @if (!$last) {
          <span aria-hidden="true" [class]="item.styles.line()"></span>
        }
      </li>
    }
    <ng-template #content let-item let-number="number">
      <span aria-hidden="true" [class]="item.styles.marker()">
        @switch (item.state) {
          @case ('complete') {
            <svg lucideCheck></svg>
          }
          @case ('error') {
            <svg lucideX></svg>
          }
          @default {
            {{ number }}
          }
        }
      </span>
      <span [class]="item.styles.texts()">
        <span [class]="item.styles.label()"
          >{{ item.step.label }}
          @if (item.state === 'complete' || item.state === 'error') {
            <span class="sr-only"
              >, {{ item.state === 'complete' ? messages().stepComplete : messages().stepError }}</span
            >
          }
        </span>
        @if (item.step.description) {
          <span [class]="item.styles.description()">{{ item.step.description }}</span>
        }
      </span>
    </ng-template>
  `,
})
export class FfStepper {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  readonly steps = input.required<readonly Step[]>();
  /** The id of the step someone is in; null when all are done. */
  readonly current = input.required<string | null>();
  /** Steps next to each other or below each other. */
  readonly orientation = input<StepperOrientation>('horizontal');
  /** Makes the steps that are done, and the ones with an error, buttons to go back to them (`stepSelect`). */
  readonly selectable = input(false, { transform: booleanAttribute });
  /** The id of the step that was clicked. */
  readonly stepSelect = output<string>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly classes = computed(() => stepper({ orientation: this.orientation() }).root());
  protected readonly items = computed(() => {
    const states = stepStates(this.steps(), this.current());
    return this.steps().map((step, index) => {
      const state = states[index];
      const button = this.selectable() && step.id !== this.current() && state !== 'upcoming';
      return { step, state, button, styles: stepper({ orientation: this.orientation(), state, button }) };
    });
  });
}
