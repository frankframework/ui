import { createTV } from 'tailwind-variants/config';

/**
 * The `tv` every recipe uses. It tells the class merger about our own theme names.
 *
 * Why: the merger removes conflicting classes (`px-2 px-4` -> `px-4`). It only knows Tailwind's
 * default names, so it reads `text-body-strong` as a text *colour* and silently drops it next to
 * `text-on-action`. Every name below must match a variable in theme.css; `pnpm test` checks that.
 */
export const themeNames = {
  /** `text-<name>`: typography (--text-*), not colours. */
  text: [
    'title-page',
    'title-section',
    'title-card',
    'body',
    'body-strong',
    'body-small',
    'body-small-strong',
    'label',
    'mono',
    'mono-small',
    'glyph-sm',
    'glyph-md',
    'logo-sm',
    'logo-md',
    'logo-lg',
  ],
  /** `h-<name>`, `size-<name>`, `px-<name>`, ... (--spacing-*). */
  spacing: [
    'control-sm',
    'control-md',
    'control-lg',
    'inset-sm',
    'inset-md',
    'inset-lg',
    'inset-y',
    'option',
    'choice',
    'toggle-w',
    'toggle-h',
    'toggle-knob',
    'icon-sm',
    'icon-md',
    'icon-lg',
    'section',
  ],
  /** `rounded-<name>` (--radius-*). */
  radius: ['sm', 'md', 'lg', 'full', 'logo-sm', 'logo-md'],
  /** `font-<name>`: font families (--font-*), not weights. */
  font: ['sans', 'mono', 'heading'],
  /** `shadow-<name>` (--shadow-*), not shadow colours. */
  shadow: ['overlay', 'hover'],
};

export const tv = createTV({
  twMergeConfig: { extend: { theme: themeNames } },
});

const merge = tv({});

/** The classes of a component with those of the app, which win: `p-0` replaces `px-4 py-2`. */
export function mergeClasses(own: string, app: string): string {
  return app ? (merge({ class: `${own} ${app}` }) ?? own) : own;
}
