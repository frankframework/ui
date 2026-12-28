import { tv } from '../tv.js';

/**
 * File drop area and file row. Spec: design-system/components/file-drop-area.md and file-row.md
 */
export const fileDropArea = tv({
  slots: {
    root: 'flex rounded-md border-(length:--ff-border-choice) border-dashed border-control bg-canvas',
    content: 'flex items-center',
    chip: 'flex h-6 shrink-0 items-center justify-center rounded-full bg-action-subtle text-action [&_svg]:size-3.5',
    line: 'flex flex-wrap items-center gap-1 text-body text-primary',
    browse: [
      // A little more than the text to click on: 24 high (WCAG 2.5.8).
      'relative cursor-pointer rounded-sm text-body-strong text-link after:absolute after:inset-x-0 after:-inset-y-1 hover:underline',
      'focus-visible:outline-2 focus-visible:outline-focus',
    ],
    hint: 'text-body-small text-muted',
    input: 'sr-only',
  },
  variants: {
    size: {
      large: {
        root: 'min-h-34 flex-col items-center justify-center gap-2 p-4 text-center',
        content: 'flex-col gap-2',
        chip: 'w-10',
      },
      compact: { root: 'min-h-14 items-center justify-between gap-3 px-4 py-2', content: 'gap-2.5', chip: 'w-7' },
    },
    dragOver: {
      true: { root: 'border-action bg-action-subtle' },
    },
    invalid: {
      true: { root: 'border-error-solid bg-error', chip: 'bg-surface text-error-solid', line: 'text-error' },
    },
  },
  defaultVariants: { size: 'large' },
});

export const fileRow = tv({
  slots: {
    root: 'flex items-center justify-between gap-4 rounded-md border border-default bg-surface px-4 py-3',
    file: 'flex min-w-0 items-center gap-3',
    info: 'flex min-w-0 flex-col',
    name: 'truncate text-body-strong text-primary',
    meta: 'text-body-small text-secondary',
    status: 'flex shrink-0 items-center gap-2',
  },
  variants: {
    invalid: {
      true: { root: 'border-error' },
    },
  },
});

/** The file type tag text for a file name: "app-1.2.0.jar" → "JAR". */
export function fileExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toUpperCase() : '';
}
