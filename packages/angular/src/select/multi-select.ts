import { CdkConnectedOverlay, CdkOverlayOrigin, type ConnectedPosition } from '@angular/cdk/overlay';
import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import {
  afterRenderEffect,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideCheck, LucideChevronDown } from '@lucide/angular';
import { mergeClasses, chosenLabels, multiSelect } from '@frankframework/ui-styles/internal';
import { FfFormField } from '../form-field/form-field';
import { FormControlBase } from '../forms/form-control';
import { FF_MESSAGES } from '../messages/messages';
import type { SelectOption } from './select';

/**
 * Choose any number of options from a list. It stays open while choosing; Escape, Tab or a click outside closes it. The
 * field shows the chosen labels. For a few options that fit on the page, use checkboxes. Works with `[(value)]` and
 * with Angular forms.
 *
 * ```html
 * <ff-form-field label="Events">
 *   <ff-multi-select [options]="events" formControlName="events" />
 * </ff-form-field>
 * ```
 */
@Component({
  selector: 'ff-multi-select',
  imports: [
    Combobox,
    ComboboxPopup,
    ComboboxWidget,
    Listbox,
    Option,
    CdkConnectedOverlay,
    CdkOverlayOrigin,
    LucideCheck,
    LucideChevronDown,
  ],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfMultiSelect), multi: true }],
  host: { '[class]': 'hostClasses()', '[attr.aria-label]': 'null' },
  templateUrl: './multi-select.html',
})
export class FfMultiSelect extends FormControlBase<string[]> {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  private static nextId = 0;
  private readonly id = `ff-multi-select-${FfMultiSelect.nextId++}`;
  /** Inside a form field: labelled, described and marked invalid by the field. */
  protected readonly field = inject(FfFormField, { optional: true });
  /** Inside a field the name is the value plus the label, as in the select. */
  protected readonly valueId = `${this.id}-value`;

  readonly options = input.required<SelectOption[]>();
  /** Default: "Select options". */
  readonly placeholder = input<string>();
  /** Accessible name, required when there is no visible label. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** Submits every selected value with a native form, under this name. */
  readonly name = input<string>();
  /** Selected values, in the order of the options. Two-way bindable: `[(value)]`. */
  readonly value = model<string[]>([]);

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly expanded = signal(false);
  protected readonly positions: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
  ];

  private readonly listbox = viewChild(Listbox);

  constructor() {
    super();
    // Focus stays on the field, so the browser does not scroll the list along with the keyboard.
    afterRenderEffect(() => {
      const active = this.listbox()?.activeDescendant();
      if (active) document.getElementById(active)?.scrollIntoView({ block: 'nearest' });
    });
  }

  private readonly chosenValues = computed(() => new Set(this.value()));
  protected readonly chosen = computed(() => chosenLabels(this.options(), this.value()));
  protected readonly styles = computed(() =>
    multiSelect({
      open: this.expanded(),
      disabled: this.isDisabled(),
      placeholder: !this.chosen(),
      invalid: !!this.field?.invalid(),
    }),
  );

  protected isChosen(value: string): boolean {
    return this.chosenValues().has(value);
  }

  /** Unique DOM id per option, used for aria-activedescendant. */
  protected optionId(index: number): string {
    return `${this.id}-option-${index}`;
  }

  /** Called by the listbox when the user picks an option, or takes one back. */
  protected onSelect(values: string[]): void {
    const chosen = new Set(values);
    const options = this.options().map((option) => option.value);
    // In the order of the options. A value without an option (gone, or not loaded yet) stays: nobody took it back.
    const value = [
      ...options.filter((option) => chosen.has(option)),
      ...this.value().filter((other) => !options.includes(other)),
    ];
    this.value.set(value);
    this.onChange(value);
  }

  writeValue(value: string[] | null): void {
    this.value.set(value ?? []);
  }
}
