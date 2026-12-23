import { Component, computed, input, inject } from '@angular/core';
import { LucideCircleCheck, LucideCircleX, LucideInfo, LucideTriangleExclamationPoint } from '@lucide/angular';
import {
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
 * <ff-page-banner tone="error" title="Certificate expired">Renew it before the next deployment.</ff-page-banner>
 * ```
 */
@Component({
  selector: 'ff-page-banner',
  imports: [LucideCircleCheck, LucideCircleX, LucideInfo, LucideTriangleExclamationPoint],
  host: {
    '[class]': 'styles().root()',
    // `title` is an input here, not the browser's tooltip on the whole element.
    '[attr.title]': 'null',
    '[attr.role]': "tone() === 'error' || tone() === 'warning' ? 'alert' : 'status'",
  },
  template: `
    @switch (tone()) {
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
  /** Default: `info`. */
  readonly tone = input<BannerTone>('info');
  readonly title = input.required<string>();

  protected readonly styles = computed(() => pageBanner({ tone: this.tone() }));
}

export interface BannerIssue {
  severity: BannerIssueSeverity;
  title: string;
  detail?: string;
}

/**
 * Several issues in one banner, each with its own severity.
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
    '[class]': 'styles().root()',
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
          @if (issue.severity === 'error') {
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
              issue.severity === 'error' ? messages().errorPrefix : messages().warningPrefix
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
  /** Default: `error`. Use the most severe issue's tone. */
  readonly tone = input<'error' | 'warning'>('error');
  readonly title = input.required<string>();
  /** Short count on the right, like "1 error · 2 warnings". */
  readonly summary = input<string>();
  readonly issues = input.required<BannerIssue[]>();

  protected readonly messages = inject(FF_MESSAGES);
  protected readonly styles = computed(() => pageBannerGrouped({ tone: this.tone() }));
}
