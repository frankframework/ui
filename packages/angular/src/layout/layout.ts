import { booleanAttribute, Component, computed, Directive, input, numberAttribute } from '@angular/core';
import {
  mergeClasses,
  container,
  divider,
  grid,
  pageSection,
  panel,
  stack,
  type ContainerSize,
  type DividerOrientation,
  type GridColumns,
  type LayoutBackground,
  type LayoutGap,
  type PanelPadding,
  type StackAlign,
  type StackDirection,
  type StackJustify,
} from '@frankframework/ui-styles/internal';

/**
 * Centres the content with a maximum width and padding on the sides.
 *
 * ```html
 * <main ff-container>…</main>
 * <article ff-container size="narrow">…</article>
 * ```
 */
@Directive({
  selector: '[ff-container]',
  host: { '[class]': 'hostClasses()' },
})
export class FfContainer {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  /** `narrow` (48rem, for text to read), `default` (80rem), `wide` (96rem) or `full`. */
  readonly size = input<ContainerSize>('default');

  protected readonly classes = computed(() => container({ size: this.size() }));
}

/**
 * Children in a column (default) or a row, with a gap between them.
 *
 * ```html
 * <div ff-stack gap="section">…</div>
 * <div ff-stack direction="horizontal" gap="sm" alignItems="center" justifyContent="between" wrap>…</div>
 * ```
 */
@Directive({
  selector: '[ff-stack]',
  host: { '[class]': 'hostClasses()' },
})
export class FfStack {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  readonly direction = input<StackDirection>('vertical');
  /** `none`, `xs` 4, `sm` 8, `md` 16, `lg` 24, `xl` 32, or `section` (24 or 40, by density). */
  readonly gap = input<LayoutGap>('md');
  readonly alignItems = input<StackAlign>();
  readonly justifyContent = input<StackJustify>();
  readonly wrap = input(false, { transform: booleanAttribute });

  protected readonly classes = computed(() =>
    stack({
      direction: this.direction(),
      gap: this.gap(),
      align: this.alignItems(),
      justify: this.justifyContent(),
      wrap: this.wrap(),
    }),
  );
}

function gridColumns(value: GridColumns | `${GridColumns}`): GridColumns {
  return value === 'auto' ? value : (Number(value) as GridColumns);
}

/**
 * Children in columns: as many as fit (`auto`, the default), or 1, 2, 3, 4, 6 on a wide screen and
 * fewer on a narrow one. `12` is the page grid; children choose their width with `col-span-*`.
 *
 * ```html
 * <div ff-grid>…cards…</div>
 * <div ff-grid columns="3" gap="lg">…</div>
 * <div ff-grid minColumnWidth="12rem">…</div>
 * ```
 */
@Directive({
  selector: '[ff-grid]',
  host: { '[class]': 'hostClasses()', '[style.--ff-grid-min]': 'minColumnWidth()' },
})
export class FfGrid {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  readonly columns = input<GridColumns, GridColumns | `${GridColumns}`>('auto', { transform: gridColumns });
  readonly gap = input<LayoutGap>('md');
  /** With `auto` columns: the narrowest a column may get (default 16rem). */
  readonly minColumnWidth = input<string>();

  protected readonly classes = computed(() => grid({ columns: this.columns(), gap: this.gap() }));
}

/**
 * A bordered surface around content.
 *
 * ```html
 * <div ff-panel>…</div>
 * <div ff-panel padding="lg" background="subtle">…</div>
 * ```
 */
@Directive({
  selector: '[ff-panel]',
  host: { '[class]': 'hostClasses()' },
})
export class FfPanel {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  /** `none`, `sm` 12, `md` 20 × 16, `lg` 24. */
  readonly padding = input<PanelPadding>('md');
  readonly background = input<LayoutBackground>('surface');

  protected readonly classes = computed(() => panel({ padding: this.padding(), background: this.background() }));
}

/**
 * A line between content: across (default) or, in a row, upright.
 *
 * ```html
 * <hr ff-divider />
 * <hr ff-divider orientation="vertical" />
 * ```
 */
@Directive({
  selector: 'hr[ff-divider]',
  host: {
    '[class]': 'hostClasses()',
    '[attr.aria-orientation]': "orientation() === 'vertical' ? 'vertical' : null",
  },
})
export class FfDivider {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  readonly orientation = input<DividerOrientation>('horizontal');

  protected readonly classes = computed(() => divider({ orientation: this.orientation() }));
}

/**
 * A part of a page with an optional title (h2), description and actions. Put sections in
 * `<div ff-stack gap="section">`. With a background the section gets room above and below; to run
 * it across the whole width, put it outside the container and a container inside it.
 *
 * Projected content: `[section-actions]` next to the title, everything else below it.
 *
 * ```html
 * <section ff-page-section title="Environments" description="Where this application runs.">
 *   <button ff-button variant="secondary" section-actions>Add environment</button>
 *   …
 * </section>
 * ```
 */
@Component({
  selector: 'ff-page-section, section[ff-page-section]',
  host: {
    '[class]': 'hostClasses()',
    // `title` is an input here, not the browser's tooltip on the whole element.
    '[attr.title]': 'null',
  },
  template: `
    <div [class]="styles().header()">
      @if (title() || description()) {
        <div [class]="styles().titles()">
          @if (title()) {
            <h2 [attr.aria-level]="level()" [class]="styles().title()">{{ title() }}</h2>
          }
          @if (description()) {
            <p [class]="styles().description()">{{ description() }}</p>
          }
        </div>
      }
      <div [class]="styles().actions()"><ng-content select="[section-actions]" /></div>
    </div>
    <ng-content />
  `,
})
export class FfPageSection {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  readonly title = input<string>();
  readonly description = input<string>();
  /** Heading level of the title (2 … 6). Pick the one that fits the page's outline. Default: 2. */
  readonly level = input(undefined, { transform: numberAttribute });
  readonly background = input<LayoutBackground | 'none'>('none');

  protected readonly styles = computed(() => pageSection({ background: this.background() }));
}
