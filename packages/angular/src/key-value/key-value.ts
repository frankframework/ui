import { booleanAttribute, Component, computed, Directive, input } from '@angular/core';
import { keyValueList } from '@frankframework/ui-styles/internal';

/**
 * Facts about one thing, one per row. Spec: design-system/components/key-value-list.md
 *
 * ```html
 * <dl ff-key-value-list>
 *   <div ff-key-value label="Framework">10.3 <ff-tag tone="success">Latest</ff-tag></div>
 *   <div ff-key-value label="Serial number" mono>5E6D546932FB5EB3D3D8</div>
 * </dl>
 * ```
 */
@Directive({
  selector: 'dl[ff-key-value-list]',
  host: { '[class]': 'classes' },
})
export class FfKeyValueList {
  protected readonly classes = keyValueList().root();
}

/** One row of a key-value list: the label is the key, the content the value. */
@Component({
  selector: 'div[ff-key-value]',
  host: { '[class]': 'styles().row()' },
  template: `
    <dt [class]="styles().key()">{{ label() }}</dt>
    <dd [class]="styles().value()"><ng-content /></dd>
  `,
})
export class FfKeyValue {
  readonly label = input.required<string>();
  /** For codes, serial numbers and hashes. */
  readonly mono = input(false, { transform: booleanAttribute });

  protected readonly styles = computed(() => keyValueList({ mono: this.mono() }));
}
