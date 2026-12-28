import { CdkConnectedOverlay, CdkOverlayOrigin, type ConnectedPosition } from '@angular/cdk/overlay';
import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import {
  Component,
  computed,
  effect,
  type ElementRef,
  forwardRef,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { LucideCheck, LucideChevronDown } from '@lucide/angular';
import { mergeClasses, combobox, filterOptions, domId } from '@frankframework/ui-styles/internal';
import { FfFormField } from '../form-field/form-field';
import type { SelectOption } from '../select/select';
import { FormControlBase } from '../forms/form-control';
import { FF_MESSAGES } from '../messages/messages';

/**
 * Type to filter a list of options, then pick one. Like a select, for long lists.
 * Behaviour from Angular Aria, styles from @frankframework/ui-styles.
 *
 * Typing filters the list (label contains the text); the arrow keys or the chevron open the whole list.
 * While the list is open one option is highlighted; Enter or Tab picks it. Emptying the field clears the
 * choice and closes the list; Escape or leaving the field puts back the label of the chosen option.
 *
 * ```html
 * <ff-form-field label="Application">
 *   <ff-combobox [options]="applications" formControlName="application" />
 * </ff-form-field>
 * ```
 */
@Component({
  selector: 'ff-combobox',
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
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FfCombobox), multi: true }],
  host: { '[class]': 'hostClasses()', '[attr.aria-label]': 'null', '[attr.name]': 'null' },
  templateUrl: './combobox.html',
})
export class FfCombobox extends FormControlBase<string | null> {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  private static nextId = 0;
  private readonly id = `ff-combobox-${FfCombobox.nextId++}`;
  /** Inside a form field: labelled, described and marked invalid by the field. */
  protected readonly field = inject(FfFormField, { optional: true });

  readonly options = input.required<SelectOption[]>();
  readonly placeholder = input<string>();
  /** Accessible name, required when there is no visible label. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** Submits the value of the chosen option (not its label) with a native form, under this name. */
  readonly name = input<string>();
  /** Value of the chosen option. Two-way bindable: `[(value)]`. */
  readonly value = model<string | null>(null);

  protected readonly messages = inject(FF_MESSAGES);

  /** The text in the field. */
  protected readonly query = signal('');
  /** Opened without typing (arrow keys, chevron): show every option, not only the matching ones. */
  private readonly showAll = signal(false);
  /** Mirrors Angular Aria's state; change it through `ariaCombobox().expanded`, which owns it. */
  protected readonly expanded = signal(false);
  protected readonly shown = computed(() =>
    this.showAll() ? this.options() : filterOptions(this.options(), this.query()),
  );
  protected readonly positions: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
  ];

  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly ariaCombobox = viewChild.required(Combobox);
  private readonly listbox = viewChild(Listbox);
  private readonly chosen = computed(() => this.options().find((option) => option.value === this.value()));
  protected readonly styles = computed(() =>
    combobox({ open: this.expanded(), disabled: this.isDisabled(), invalid: !!this.field?.invalid() }),
  );

  constructor() {
    super();
    // The field shows the chosen option's label when the value or that label changes from outside. The label as a text:
    // new option objects with the same labels must not replace what is being typed.
    const label = computed(() => this.chosen()?.label ?? '');
    effect(() => {
      this.value();
      this.query.set(label());
    });
    // Nothing matches: closed, as in React Aria (Angular Aria would keep it marked open).
    effect(() => {
      if (this.expanded() && this.shown().length === 0) this.ariaCombobox().expanded.set(false);
    });
    effect(() => this.setText(this.query()));
  }

  protected optionId(option: SelectOption): string {
    return `${this.id}-option-${domId(option.value)}`;
  }

  protected onType(text: string): void {
    // Angular Aria reports the text after a render; by then leaving the field may have replaced it.
    if (text !== this.input().nativeElement.value) return;
    this.query.set(text);
    this.showAll.set(false);
    // Emptying the field clears the choice and closes the list, so Tab then leaves it empty.
    if (text === '') {
      if (this.value() !== null) this.choose(null);
      this.ariaCombobox().expanded.set(false);
    }
  }

  protected onExpandedChange(open: boolean): void {
    // Opened by typing, the input already holds the new text; opened by the arrow keys, it does not.
    if (open && !this.expanded()) this.showAll.set(this.input().nativeElement.value === this.query());
    this.expanded.set(open);
  }

  protected toggle(): void {
    this.input().nativeElement.focus();
    this.ariaCombobox().expanded.set(!this.expanded());
  }

  /** Called by the listbox when the user picks an option. */
  protected onSelect(values: string[]): void {
    // Nothing selected: the chosen option was chosen again, which unselects it in the listbox; here it stays. Or
    // typing took it out of the list; then the user has not chosen anything.
    const option = this.shown().find(({ value }) => value === (values.length ? values[0] : this.value()));
    if (!option) return;
    if (option.value !== this.value()) this.choose(option.value);
    // The value now: the app may have taken the choice back.
    this.setText(this.chosen()?.label ?? '');
    this.ariaCombobox().expanded.set(false);
  }

  /** Escape: closes the list and puts back the chosen label, as React Aria does. */
  protected revert(): void {
    this.showAll.set(false);
    this.setText(this.chosen()?.label ?? '');
  }

  /** Enter with nothing to pick (only disabled matches): put back the chosen label and close, as React Aria does. */
  protected onEnter(): void {
    if (this.expanded() && !this.shown().some((option) => !option.disabled)) {
      this.revert();
      this.ariaCombobox().expanded.set(false);
    }
  }

  /** Tab while the list is open picks the highlighted option, as React Aria does. */
  protected onTab(): void {
    if (!this.expanded()) return;
    const active = this.listbox()?.activeDescendant();
    const option = this.shown().find((candidate) => this.optionId(candidate) === active && !candidate.disabled);
    if (option) this.onSelect([option.value]);
  }

  protected onBlur(): void {
    this.onTouched();
    // Text that is not an option goes back to the chosen label.
    this.setText(this.chosen()?.label ?? '');
  }

  /**
   * Shows `text` in the field at once, so a key pressed before the next render is not lost. Angular Aria
   * keeps its own copy of the text, which it does not write back to the input; both are set here.
   */
  private setText(text: string): void {
    this.query.set(text);
    untracked(() => this.ariaCombobox().value.set(text));
    const element = this.input().nativeElement;
    if (element.value !== text) element.value = text;
  }

  private choose(value: string | null): void {
    this.value.set(value);
    this.onChange(value);
  }

  writeValue(value: string | null): void {
    this.value.set(value);
  }
}
