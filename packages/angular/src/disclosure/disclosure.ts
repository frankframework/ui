import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, computed, Directive, inject, input, model, numberAttribute } from '@angular/core';
import { LucideChevronRight } from '@lucide/angular';
import { mergeClasses, accordion, disclosure } from '@frankframework/ui-styles/internal';

let nextId = 0;

/**
 * A stack of disclosures, by default one open at a time.
 *
 * ```html
 * <ff-accordion [(expanded)]="open">
 *   <ff-disclosure value="general" title="General">…</ff-disclosure>
 *   <ff-disclosure value="network" title="Network">…</ff-disclosure>
 * </ff-accordion>
 * ```
 */
@Directive({
  selector: 'ff-accordion',
  host: { '[class]': 'hostClasses()' },
})
export class FfAccordion {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  /** More than one open at a time. Default: opening one closes the others. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** The `value`s of the open disclosures. */
  readonly expanded = model<string[]>([]);

  toggle(value: string): void {
    const open = this.expanded().includes(value);
    if (open) this.expanded.set(this.expanded().filter((v) => v !== value));
    else this.expanded.set(this.multiple() ? [...this.expanded(), value] : [value]);
  }

  protected readonly classes = accordion();
}

/**
 * A heading that shows and hides the content below it: a button in a heading, with `aria-expanded`; Enter and
 * Space toggle it. The closed content is `hidden="until-found"`, so the browser's find-in-page still finds it and
 * opens it. The same markup and behaviour as React Aria's Disclosure (ADR 0003). No design yet: extrapolated (#35).
 *
 * ```html
 * <ff-disclosure title="Advanced settings" [(expanded)]="advanced">…</ff-disclosure>
 * ```
 */
@Component({
  selector: 'ff-disclosure',
  imports: [LucideChevronRight, NgTemplateOutlet],
  host: {
    '[class]': 'hostClasses()',
    '[attr.data-expanded]': 'open() || null',
    // `title` is an input: without this Angular also writes it to the element, a tooltip over the whole thing.
    '[attr.title]': 'null',
  },
  template: `
    <ng-template #button>
      <button
        type="button"
        [id]="id + '-trigger'"
        [class]="styles().trigger()"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="id + '-panel'"
        [disabled]="disabled()"
        (click)="toggle()"
      >
        <svg lucideChevronRight aria-hidden="true" [class]="styles().chevron()"></svg>
        {{ title() }}
      </button>
    </ng-template>
    @switch (level()) {
      @case (2) {
        <h2 [class]="styles().heading()"><ng-container [ngTemplateOutlet]="button" /></h2>
      }
      @case (4) {
        <h4 [class]="styles().heading()"><ng-container [ngTemplateOutlet]="button" /></h4>
      }
      @case (5) {
        <h5 [class]="styles().heading()"><ng-container [ngTemplateOutlet]="button" /></h5>
      }
      @case (6) {
        <h6 [class]="styles().heading()"><ng-container [ngTemplateOutlet]="button" /></h6>
      }
      @default {
        <h3 [class]="styles().heading()"><ng-container [ngTemplateOutlet]="button" /></h3>
      }
    }
    <div
      role="group"
      [id]="id + '-panel'"
      [attr.aria-labelledby]="id + '-trigger'"
      [attr.hidden]="open() ? null : 'until-found'"
      [attr.aria-hidden]="!open()"
      [class]="styles().panel()"
      (beforematch)="open() || toggle()"
    >
      <ng-content />
    </div>
  `,
})
export class FfDisclosure {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  readonly title = input.required<string>();
  /** Heading level of the title (2 … 6). Pick the one that fits the page's outline. Default: 3. */
  readonly level = input(3, { transform: numberAttribute });
  /** Open. In an accordion, use the accordion's `expanded` instead. */
  readonly expanded = model(false);
  /** Its name in the accordion's `expanded` list. */
  readonly value = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly accordion = inject(FfAccordion, { optional: true });
  protected readonly id = `ff-disclosure-${nextId++}`;
  protected readonly open = computed(() => {
    const value = this.value();
    return this.accordion && value !== undefined ? this.accordion.expanded().includes(value) : this.expanded();
  });
  protected readonly styles = computed(() => disclosure({ expanded: this.open() }));

  protected toggle(): void {
    if (this.disabled()) return;
    const value = this.value();
    if (this.accordion && value !== undefined) this.accordion.toggle(value);
    else this.expanded.set(!this.expanded());
  }
}
