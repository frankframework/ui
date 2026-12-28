import { Component, computed, input, inject } from '@angular/core';
import { LucideCircleCheck, LucideCircleX, LucideInfo, LucideTriangleExclamationPoint } from '@lucide/angular';
import {
  mergeClasses,
  pageBanner,
  pageBannerGrouped,
  type BannerIssueSeverity,
  type BannerTone,
} from '@frankframework/ui-styles/internal';
import { FF_MESSAGES } from '../messages/messages';

/**
 * A message about the whole page, below the page header. Spec: design-system/components/page-banner.md
 * Errors and warnings are announced by screen readers when they appear (role="alert").
 *
 * ```html
 * <ff-page-banner status="error" title="Certificate expired">Renew it before the next deployment.</ff-page-banner>
 * ```
 */
@Component({
  selector: 'ff-page-banner',
  imports: [LucideCircleCheck, LucideCircleX, LucideInfo, LucideTriangleExclamationPoint],
  host: {
    '[class]': 'hostClasses()',
    // `title` is an input here, not the browser's tooltip on the whole element.
    '[attr.title]': 'null',
    '[attr.role]': "status() === 'error' || status() === 'warning' ? 'alert' : 'status'",
  },
  template: `
    @switch (status()) {
      @case ('warning') {
        <svg lucideTriangleExclamationPoint [class]="styles().icon()" aria-hidden="true"></svg>
      }
      @case ('error') {
        <svg lucideCircleX [class]="styles().icon()" aria-hidden="true"></svg>
      }
      @case ('success') {
        <svg lucideCircleCheck [class]="styles().icon()" aria-hidden="true"></svg>
      }
      @default {
        <svg lucideInfo [class]="styles().icon()" aria-hidden="true"></svg>
      }
    }
    <div [class]="styles().body()">
      <p [class]="styles().title()">{{ title() }}</p>
      <div [class]="styles().message()"><ng-content /></div>
    </div>
  `,
})
export class FfPageBanner {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  /** What it is about: the icon, the colour and whether it is announced at once. Default: `info`. */
  readonly status = input<BannerTone>('info');
  readonly title = input.required<string>();

  protected readonly styles = computed(() => pageBanner({ tone: this.status() }));
}

export interface BannerIssue {
  status: BannerIssueSeverity;
  title: string;
  detail?: string;
}

/**
 * Several issues in one banner, each with its own status.
 * Spec: design-system/components/page-banner-grouped.md
 *
 * ```html
 * <ff-page-banner-grouped title="3 issues need attention" summary="1 error · 2 warnings" [issues]="issues" />
 * ```
 */
@Component({
  selector: 'ff-page-banner-grouped',
  imports: [LucideCircleX, LucideTriangleExclamationPoint],
  host: {
    '[class]': 'hostClasses()',
    role: 'alert',
    // `title` is an input here, not the browser's tooltip on the whole element.
    '[attr.title]': 'null',
  },
  template: `
    <div [class]="styles().header()">
      <div [class]="styles().heading()">
        <svg lucideTriangleExclamationPoint [class]="styles().icon()" aria-hidden="true"></svg>
        <p [class]="styles().title()">{{ title() }}</p>
      </div>
      @if (summary()) {
        <p [class]="styles().summary()">{{ summary() }}</p>
      }
    </div>
    <ul [class]="styles().issues()">
      @for (issue of issues(); track $index) {
        <li [class]="styles().issue()">
          @if (issue.status === 'error') {
            <svg lucideCircleX [class]="styles().issueIcon({ severity: 'error' })" aria-hidden="true"></svg>
          } @else {
            <svg
              lucideTriangleExclamationPoint
              [class]="styles().issueIcon({ severity: 'warning' })"
              aria-hidden="true"
            ></svg>
          }
          <span [class]="styles().issueTitle()">
            <span class="sr-only">{{
              issue.status === 'error' ? messages().errorPrefix : messages().warningPrefix
            }}</span>{{ issue.title }}
          </span>
          @if (issue.detail) {
            <span [class]="styles().issueDetail()">{{ issue.detail }}</span>
          }
        </li>
      }
    </ul>
  `,
})
export class FfPageBannerGrouped {
  /** Classes of the app for the element. They win from the component's own: `p-0` replaces its padding. */
  readonly hostClass = input('', { alias: 'class' });
  protected readonly hostClasses = computed(() => mergeClasses(this.styles().root(), this.hostClass()));

  /** Default: `error`. Use that of the most severe issue. */
  readonly status = input<'error' | 'warning'>('error');
  readonly title = input.required<string>();
  /** Short count on the right, like "1 error · 2 warnings". */
  readonly summary = input<string>();
  readonly issues = input.required<BannerIssue[]>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly styles = computed(() => pageBannerGrouped({ tone: this.status() }));
}
