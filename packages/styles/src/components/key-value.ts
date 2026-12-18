import { tv } from '../tv.js';

/**
 * Key-value list: facts about one thing, like a version or a certificate.
 * Spec: design-system/components/key-value-list.md and key-value-row.md
 *
 * A `<dl>`: each row is a `<div>` with a `<dt>` (the key) and a `<dd>` (the value).
 */
export const keyValueList = tv({
  slots: {
    root: 'flex flex-col rounded-md border border-default bg-surface',
    row: 'flex min-h-11 items-center gap-3 border-t border-default px-4 py-2 first:border-t-0',
    key: 'w-40 shrink-0 text-body-small text-secondary',
    value: 'flex min-w-0 flex-wrap items-center gap-2.5 text-body-strong break-words text-primary',
  },
  variants: {
    /** Codes, serial numbers, hashes. */
    mono: { true: { value: 'font-mono text-mono-small' } },
  },
});
