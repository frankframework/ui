import type { BannerIssue, SelectOption } from '@frankframework/ui-react';

/** Content shared by the stories, the same as in the playgrounds and the Angular stories. */
export const ranges: SelectOption[] = [
  { value: '15m', label: 'Last 15 minutes' },
  { value: '1h', label: 'Last hour' },
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days', disabled: true },
];

export const applications: SelectOption[] = [
  { value: 'bewaarbrug', label: 'Bewaarbrug' },
  { value: 'documenten2archief', label: 'Documenten2Archief' },
  { value: 'frank-console', label: 'Frank!Console' },
  { value: 'frank-flow', label: 'Frank!Flow' },
  { value: 'ipaas-dat', label: 'iPaaS DAT' },
  { value: 'ladybug', label: 'Ladybug' },
  { value: 'legacy-app', label: 'Legacy app', disabled: true },
  { value: 'zaakbrug', label: 'ZaakBrug' },
];

export const environments: SelectOption[] = [
  { value: 'test', label: 'Test' },
  { value: 'acceptance', label: 'Acceptance' },
  { value: 'production', label: 'Production' },
];

export const periods: SelectOption[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

export const issues: BannerIssue[] = [
  {
    severity: 'error',
    title: 'Certificate expired',
    detail: 'The Acceptance certificate for ipaas-dat expired yesterday.',
  },
  { severity: 'warning', title: 'Replicas not ready', detail: 'Two of three replicas on Test are not ready.' },
  { severity: 'warning', title: 'RAM near limit', detail: 'Production uses 88% of its memory.' },
];

/** For examples that only show a button. */
export function noop() {
  // Nothing to do.
}
