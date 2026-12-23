import { Component, computed, ElementRef, inject, input, model } from '@angular/core';
import {
  envChip,
  envChipLabel,
  environmentOrder,
  environments,
  envStripe,
  envSummary,
  envSwitcher,
  type EnvChipSize,
  type Environment,
  type Status,
} from '@frankframework/ui-styles/internal';
import { FfStatusBadge } from '../status/status-badge';
import { FF_MESSAGES } from '../messages/messages';

/** The environments (`dev`, `test`, `acc`, `prod`) with their short and full names, and their DTAP order. */
export { environmentOrder, environments };

let nextName = 0;

/**
 * Which environment something is about. Spec: design-system/components/env-chip.md
 * Screen readers hear the full name ("Acceptance"); the short label and the dot are for the eye.
 *
 * ```html
 * <ff-env-chip environment="acc" />
 * ```
 */
@Component({
  selector: 'ff-env-chip',
  host: { '[class]': 'styles().root()' },
  template: `
    <span [class]="styles().dot()" aria-hidden="true"></span>
    <span [class]="styles().label()" aria-hidden="true">{{ label() }}</span>
    <span class="sr-only">{{ name() }}</span>
  `,
})
export class FfEnvChip {
  readonly environment = input.required<Environment>();
  /** Default: `sm`. */
  readonly size = input<EnvChipSize>('sm');

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly label = computed(() => envChipLabel(this.environment(), this.messages()));
  protected readonly name = computed(() => this.messages().environments[this.environment()]);
  protected readonly styles = computed(() => envChip({ environment: this.environment(), size: this.size() }));
}

/**
 * The bar along the top of the app, in the colour of the environment; for Production a solid black
 * bar. Decoration: show the environment's name elsewhere too. Spec: design-system/components/env-stripe.md
 *
 * ```html
 * <ff-env-stripe environment="prod" />
 * ```
 */
@Component({
  selector: 'ff-env-stripe',
  host: { '[class]': 'classes()', 'aria-hidden': 'true' },
  template: '',
})
export class FfEnvStripe {
  readonly environment = input.required<Environment>();

  protected readonly classes = computed(() => envStripe({ environment: this.environment() }));
}

/**
 * Switch between environments. A radio group: arrow keys move the selection.
 * Spec: design-system/components/env-switcher.md
 *
 * ```html
 * <ff-env-switcher [(value)]="environment" />
 * ```
 */
@Component({
  selector: 'ff-env-switcher',
  host: { '[class]': 'styles.root()', role: 'radiogroup', '[attr.aria-label]': 'label() ?? messages().environment' },
  template: `
    @for (environment of environments(); track environment) {
      <label [class]="segmentStyles(environment).segment()">
        <input
          type="radio"
          [class]="styles.input()"
          [name]="name"
          [value]="environment"
          [checked]="environment === value()"
          (change)="value.set(environment)"
        />
        <span [class]="segmentStyles(environment).dot()" aria-hidden="true"></span>
        {{ messages().environmentsShort[environment] }}
      </label>
    }
  `,
})
export class FfEnvSwitcher {
  /** The selected environment. Two-way bindable: `[(value)]`. */
  readonly value = model<Environment>();
  /** The environments to choose from. Default: all four, in DTAP order. */
  readonly environments = input<Environment[]>(environmentOrder);
  /** Name of the group. Default: "Environment". */
  readonly label = input<string>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly name = `ff-env-${nextName++}`;
  protected readonly styles = envSwitcher();
  protected segmentStyles(environment: Environment) {
    return envSwitcher({ environment });
  }
}

/**
 * An environment at a glance: its name, status and versions. On an `<a>` it is a link to it.
 * Spec: design-system/components/env-summary.md
 *
 * ```html
 * <a ff-env-summary routerLink="/test" environment="test" status="healthy">
 *   <div ff-env-version label="Configuration">1.1.0</div>
 *   <div ff-env-version label="Framework">10.3</div>
 * </a>
 * ```
 */
@Component({
  selector: 'a[ff-env-summary], div[ff-env-summary]',
  imports: [FfStatusBadge],
  host: { '[class]': 'styles.root()' },
  template: `
    <div [class]="styles.head()">
      <h3 [class]="styles.name()">{{ name() }}</h3>
      <ff-status-badge [status]="status()" />
    </div>
    <dl [class]="styles.versions()"><ng-content /></dl>
  `,
})
export class FfEnvSummary {
  readonly environment = input.required<Environment>();
  readonly status = input.required<Status>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly name = computed(() => this.messages().environments[this.environment()]);
  protected readonly styles = envSummary({
    link: inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'A',
  });
}

/** A version in an env summary: the label is the key, the content the value. */
@Component({
  selector: 'div[ff-env-version]',
  host: { '[class]': 'styles.version()' },
  template: `
    <dt [class]="styles.key()">{{ label() }}</dt>
    <dd [class]="styles.value()"><ng-content /></dd>
  `,
})
export class FfEnvVersion {
  readonly label = input.required<string>();

  protected readonly styles = envSummary();
}
