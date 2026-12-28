import { booleanAttribute, Component, computed, input, numberAttribute } from '@angular/core';
import { mergeClasses, card } from '@frankframework/ui-styles/internal';

/**
 * A titled block of content. Spec: design-system/components/card.md
 *
 * Projected content: `[card-action]` next to the title (replaces `meta`), `[card-footer]` below a
 * line, everything else is the body. `flush` puts the body edge to edge below a line, for a table.
 *
 * ```html
 * <ff-card title="Versions" meta="Updated 9 Oct 2026">…</ff-card>
 *
 * <ff-card title="Configuration">
 *   <button ff-button variant="secondary" size="sm" card-action>Edit</button>
 *   …
 *   <button ff-button card-footer>Apply configuration</button>
 * </ff-card>
 *
 * <ff-card title="Secrets" description="Values per environment." flush>
 *   <table ff-table>…</table>
 * </ff-card>
 * ```
 */
@Component({
  selector: 'ff-card',
  host: {
    '[class]': 'hostClasses()',
    // `title` is an input here, not the browser's tooltip on the whole element.
    '[attr.title]': 'null',
  },
  template: `
    <div [class]="styles().header()">
      <div [class]="styles().titles()">
        <h3 [attr.aria-level]="level()" [class]="styles().title()">{{ title() }}</h3>
        @if (description()) {
          <p [class]="styles().description()">{{ description() }}</p>
        }
      </div>
      @if (meta()) {
        <span [class]="styles().meta()">{{ meta() }}</span>
      }
      <div data-card-action [class]="styles().action()"><ng-content select="[card-action]" /></div>
    </div>
    <div [class]="styles().body()"><ng-content /></div>
    <div [class]="styles().footer()"><ng-content select="[card-footer]" /></div>
  `,
})
export class FfCard {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  readonly title = input.required<string>();
  /** Heading level of the title (2 … 6). Pick the one that fits the page's outline. Default: 3. */
  readonly level = input(undefined, { transform: numberAttribute });
  /** Small grey text next to the title, like "Updated 9 Oct 2026". */
  readonly meta = input<string>();
  /** A line below the title. */
  readonly description = input<string>();
  /** Content edge to edge below a line (Section card), for a table or a list. */
  readonly flush = input(false, { transform: booleanAttribute });

  protected readonly styles = computed(() => card({ flush: this.flush() }));
}
