import { Component, computed, Directive, input } from '@angular/core';
import { mergeClasses, timeline, type TimelineTone } from '@frankframework/ui-styles/internal';

export type { TimelineTone };

/**
 * What happened, in order: the history of a deployment. For items that keep coming while scrolling, use the feed.
 *
 * ```html
 * <ol ff-timeline aria-label="History">
 *   <li ff-timeline-item title="Deployed to Test" time="Today, 14:30" tone="success"></li>
 * </ol>
 * ```
 */
@Directive({ selector: 'ol[ff-timeline]', host: { '[class]': 'hostClasses()' } })
export class FfTimeline {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  protected readonly classes = timeline().root();
}

/** One thing that happened, in a timeline: its details are the content, a Lucide icon with `icon` replaces the dot. */
@Component({
  selector: 'li[ff-timeline-item]',
  // `title` is the input, not the browser's own tooltip.
  host: { '[class]': 'hostClasses()', '[attr.title]': 'null' },
  template: `
    <span aria-hidden="true" [class]="styles().rail()">
      <span [class]="styles().marker()"
        ><ng-content select="[icon]"><span [class]="styles().dot()"></span></ng-content
      ></span>
      <span [class]="styles().line()"></span>
    </span>
    <div [class]="styles().content()">
      <div [class]="styles().header()">
        <span [class]="styles().title()">{{ title() }}</span>
        @if (time()) {
          <span [class]="styles().time()">{{ time() }}</span>
        }
      </div>
      <div [class]="styles().body()"><ng-content /></div>
    </div>
  `,
})
export class FfTimelineItem {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().item(), this.hostClass()));

  readonly title = input.required<string>();
  /** When, as text for the reader: "Today, 14:30". */
  readonly time = input<string>();
  /** The colour of the dot or icon. It is not read out: the title says what happened. */
  readonly tone = input<TimelineTone>('neutral');
  protected readonly styles = computed(() => timeline({ tone: this.tone() }));
}
