import type { VariantProps } from 'tailwind-variants';
import { tv } from '../tv.js';

/*
 * DTAP: env chip, env stripe, env switcher and env summary.
 * Spec: design-system/components/env-*.md, decisions.md §12
 *
 * Quiet environments, loud Production. The label is what tells environments apart; colour is a calm hint
 * (slate, teal, violet) and Production is a black bar with a yellow line: serious, not an error.
 */

/** The environments, in DTAP order, shared by both frameworks. */
export const environments = {
  dev: { short: 'DEV', name: 'Development' },
  test: { short: 'TEST', name: 'Test' },
  acc: { short: 'ACC', name: 'Acceptance' },
  prod: { short: 'PROD', name: 'Production' },
} as const;

export type Environment = keyof typeof environments;
export const environmentOrder: Environment[] = ['dev', 'test', 'acc', 'prod'];

/** The text on a chip: the short name, but Production in full (it should stand out). */
export function envChipLabel(
  environment: Environment,
  messages: { environments: Record<Environment, string>; environmentsShort: Record<Environment, string> },
): string {
  return environment === 'prod' ? messages.environments.prod.toUpperCase() : messages.environmentsShort[environment];
}

export const envChip = tv({
  slots: {
    root: 'inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2 whitespace-nowrap',
    dot: 'size-1.5 shrink-0 rounded-full',
    label: 'text-label',
  },
  variants: {
    environment: {
      dev: { root: 'border-env-dev bg-env-dev', dot: 'bg-env-dev-solid', label: 'text-env-dev' },
      test: { root: 'border-env-test bg-env-test', dot: 'bg-env-test-solid', label: 'text-env-test' },
      acc: { root: 'border-env-acc bg-env-acc', dot: 'bg-env-acc-solid', label: 'text-env-acc' },
      prod: { root: 'border-transparent bg-env-prod-bar', dot: 'bg-env-prod-accent', label: 'text-env-prod-bar' },
    },
    size: {
      sm: { root: 'h-5' },
      md: { root: 'h-6' },
    },
  },
  defaultVariants: { size: 'sm' },
});

export type EnvChipSize = NonNullable<VariantProps<typeof envChip>['size']>;

/** The bar along the top of the app: a hairline, for Production a solid bar with a yellow line on top. */
export const envStripe = tv({
  base: 'block h-1 w-full',
  variants: {
    environment: {
      dev: 'bg-env-dev-solid',
      test: 'bg-env-test-solid',
      acc: 'bg-env-acc-solid',
      prod: 'h-1.5 border-t-2 border-env-prod-accent bg-env-prod-bar',
    },
  },
});

/**
 * Env switcher: a radio group of environments, like the segmented control. The selected one takes its
 * environment's colours; the others are muted with a grey dot.
 */
export const envSwitcher = tv({
  slots: {
    root: 'inline-flex items-center gap-0.5 rounded-md bg-subtle p-0.5 inset-ring inset-ring-(color:--ff-color-border-strong)',
    segment: [
      'group/env flex h-control-sm cursor-pointer items-center gap-1.5 rounded-sm border border-transparent px-3 select-none',
      'text-label whitespace-nowrap text-muted hover:text-secondary',
      'has-focus-visible:outline-2 has-focus-visible:outline-focus',
      'has-disabled:cursor-not-allowed has-disabled:text-muted',
    ],
    dot: 'size-1.5 shrink-0 rounded-full bg-track',
    input: 'sr-only',
  },
  variants: {
    environment: {
      dev: {
        segment: 'has-checked:border-env-dev has-checked:bg-env-dev has-checked:text-env-dev',
        dot: 'group-has-checked/env:bg-env-dev-solid',
      },
      test: {
        segment: 'has-checked:border-env-test has-checked:bg-env-test has-checked:text-env-test',
        dot: 'group-has-checked/env:bg-env-test-solid',
      },
      acc: {
        segment: 'has-checked:border-env-acc has-checked:bg-env-acc has-checked:text-env-acc',
        dot: 'group-has-checked/env:bg-env-acc-solid',
      },
      prod: {
        segment: 'has-checked:bg-env-prod-bar has-checked:text-env-prod-bar',
        dot: 'group-has-checked/env:bg-env-prod-accent',
      },
    },
  },
});

/** Env summary: an environment's name, status and versions; a link to it when it has one. */
export const envSummary = tv({
  slots: {
    root: 'flex flex-col items-start gap-4 bg-surface p-4',
    head: 'flex w-full items-center justify-between gap-2',
    name: 'font-heading text-title-section text-primary',
    versions: 'flex flex-wrap gap-8 empty:hidden',
    version: 'flex flex-col gap-0.5',
    key: 'text-body-small-strong text-secondary',
    value: 'text-body-strong text-primary',
  },
  variants: {
    link: {
      true: {
        root: 'cursor-pointer hover:bg-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
      },
    },
  },
});
