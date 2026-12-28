import { Component, computed, Directive, input, signal } from '@angular/core';
import { LucideArrowDown, LucideArrowRight, LucideArrowUp } from '@lucide/angular';
import {
  mergeClasses,
  avatar,
  countBadge,
  countText,
  initials,
  skeleton,
  stat,
  type AvatarSize,
  type CountBadgeTone,
  type SkeletonShape,
  type StatTone,
  type StatTrend,
} from '@frankframework/ui-styles/internal';

/**
 * A grey shape where content will come, so the page does not jump when it does. Screen readers do not hear it: put
 * `aria-busy` on the part of the page that loads.
 *
 * ```html
 * <div [attr.aria-busy]="loading()">@if (loading()) { <ff-skeleton class="w-40" /> } @else { {{ name() }} }</div>
 * ```
 */
@Directive({ selector: 'ff-skeleton', host: { '[class]': 'classes()', 'aria-hidden': 'true' } })
export class FfSkeleton {
  /** A line of text, a circle or a block. Default: `text`. Set another size with a class. */
  readonly shape = input<SkeletonShape>('text');
  /** Classes on the element replace those of the shape (`w-40` over `w-full`). */

  readonly extra = input('', { alias: 'class' });
  protected readonly classes = computed(() => skeleton({ shape: this.shape(), class: this.extra() }));
}

/**
 * A person: their picture, or their initials. When the name is next to it, add `aria-hidden="true"`, or it is read
 * twice.
 *
 * ```html
 * <ff-avatar name="Frank de Vries" [src]="user().avatarUrl" />
 * ```
 */
@Component({
  selector: 'ff-avatar',
  host: { role: 'img', '[class]': 'hostClasses()', '[attr.aria-label]': 'name()' },
  template: `@if (src() && src() !== failed()) {
      <img [src]="src()" alt="" [class]="styles().image()" (error)="failed.set(src())" />
    } @else {
      {{ initials() }}
    }`,
})
export class FfAvatar {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  /** The person: their initials show when there is no picture, and screen readers hear the name. */
  readonly name = input.required<string>();
  /** Address of the picture. When it does not load, the initials show. */
  readonly src = input<string>();
  /** Default: `md`. */
  readonly size = input<AvatarSize>('md');

  protected readonly failed = signal<string | undefined>(undefined);
  protected readonly initials = computed(() => initials(this.name()));
  protected readonly styles = computed(() => avatar({ size: this.size() }));
}

/**
 * A number on or next to something: unread messages, open errors. For a word, use `ff-tag`.
 *
 * ```html
 * <ff-count-badge [count]="errors()" [label]="errors() + ' errors'" tone="error" />
 * ```
 */
@Component({
  selector: 'ff-count-badge',
  host: { '[class]': 'hostClasses()' },
  template: `<span aria-hidden="true">{{ text() }}</span
    ><span class="sr-only">{{ label() }}</span>`,
})
export class FfCountBadge {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  readonly count = input.required<number>();
  /** What is counted, for screen readers, like "3 unread messages". */
  readonly label = input.required<string>();
  /** Above this it shows "99+". */
  readonly max = input(99);
  /** Default: `neutral`. */
  readonly tone = input<CountBadgeTone>('neutral');

  protected readonly text = computed(() => countText(this.count(), this.max()));
  protected readonly classes = computed(() => countBadge({ tone: this.tone() }));
}

/**
 * One number that matters, with its name and how it changed. Put a few next to each other in a grid of panels.
 *
 * ```html
 * <ff-stat label="Messages today" value="12,480" change="8% more than yesterday" trend="up" />
 * ```
 */
@Component({
  selector: 'ff-stat',
  imports: [LucideArrowDown, LucideArrowRight, LucideArrowUp],
  host: { '[class]': 'hostClasses()' },
  template: `
    <span [class]="styles().label()">{{ label() }}</span>
    <span [class]="styles().value()"
      >{{ value() }}
      @if (unit()) {
        <span [class]="styles().unit()">{{ unit() }}</span>
      }
    </span>
    @if (change()) {
      <span [class]="styles().change()">
        @switch (trend()) {
          @case ('up') {
            <svg lucideArrowUp aria-hidden="true"></svg>
          }
          @case ('down') {
            <svg lucideArrowDown aria-hidden="true"></svg>
          }
          @case ('flat') {
            <svg lucideArrowRight aria-hidden="true"></svg>
          }
        }
        {{ change() }}
      </span>
    }
  `,
})
export class FfStat {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  readonly label = input.required<string>();
  /** The number, already formatted. */
  readonly value = input.required<string | number>();
  /** Shown small after the value, like "ms". */
  readonly unit = input<string>();
  /** How it changed, in words, like "12% more than yesterday". */
  readonly change = input<string>();
  /** An arrow before the change. */
  readonly trend = input<StatTrend>();
  /** Whether the change is good or bad: more errors go up, and are bad. Default: `neutral`. */
  readonly tone = input<StatTone>('neutral');

  protected readonly styles = computed(() => stat({ tone: this.tone() }));
}
