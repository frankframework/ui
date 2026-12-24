import { tv } from '../tv.js';
import { select } from './select.js';

/**
 * Multi-select: the select with a checkbox in front of every option, and a list that scrolls when it is long. The
 * checkbox is a drawing; the option itself says that it is selected. No design yet: the select and the checkbox (#35).
 */
export const multiSelect = tv({
  extend: select,
  slots: {
    list: 'max-h-80 overflow-y-auto',
    box: [
      'flex size-choice shrink-0 items-center justify-center rounded-sm border-(length:--ff-border-choice) border-control bg-surface text-on-action',
      '[&_svg]:size-3/4 [&_svg]:stroke-3',
    ],
  },
  variants: {
    selected: {
      true: { option: 'text-body', box: 'border-transparent bg-action forced-colors:border-control' },
    },
    disabled: { true: { box: 'border-default bg-subtle text-muted' } },
  },
});

/** The labels of the chosen options, in the order of the list: "Error, Exception". */
export function chosenLabels(options: readonly { value: string; label: string }[], values: readonly string[]): string {
  const chosen = new Set(values);
  return options
    .filter(({ value }) => chosen.has(value))
    .map(({ label }) => label)
    .join(', ');
}
