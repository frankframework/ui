import { Component, computed, input, inject } from '@angular/core';
import {
  mergeClasses,
  fileTypeTag,
  statusBadge,
  statuses,
  tag,
  type Status,
  type StatusBadgeSize,
  type TagTone,
} from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

/**
 * The status of an app or environment: colour, glyph and label, never colour alone.
 * Spec: design-system/components/status-badge.md
 *
 * ```html
 * <ff-status-badge status="needs-attention" />
 * ```
 */
@Component({
  selector: 'ff-status-badge',
  host: { '[class]': 'hostClasses()' },
  template: `
    <span [class]="styles().glyph()" aria-hidden="true">{{ info().glyph }}</span>
    <span [class]="styles().label()">{{ label() ?? messages().statuses[status()] }}</span>
  `,
})
export class FfStatusBadge {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  readonly status = input.required<Status>();
  /** Default: `sm`. `md` adds a border. */
  readonly size = input<StatusBadgeSize>('sm');
  /** Replaces the standard label ("Healthy" …). Keep it short. */
  readonly label = input<string>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly info = computed(() => statuses[this.status()]);
  protected readonly styles = computed(() => statusBadge({ tone: this.info().tone, size: this.size() }));
}

/**
 * A short label: a property, a category, a check result. Spec: design-system/components/tag.md
 *
 * ```html
 * <ff-tag tone="success"><svg lucideCheck></svg> Format valid</ff-tag>
 * ```
 */
@Component({
  selector: 'ff-tag',
  host: { '[class]': 'hostClasses()' },
  template: '<ng-content />',
})
export class FfTag {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes(), this.hostClass()));

  /** Default: `neutral`. */
  readonly tone = input<TagTone>('neutral');
  protected readonly classes = computed(() => tag({ tone: this.tone() }));
}

/** The type of a file, like JAR or PEM. Spec: design-system/components/file-type-tag.md */
@Component({
  selector: 'ff-file-type-tag',
  host: { '[class]': 'hostClasses()' },
  template: '<ng-content />',
})
export class FfFileTypeTag {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.classes, this.hostClass()));

  protected readonly classes = fileTypeTag();
}
