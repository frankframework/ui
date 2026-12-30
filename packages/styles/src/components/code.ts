import { tv } from '../tv.js';

/*
 * Code, code block, keyboard key and link. No design yet: extrapolated from the file type tag (the grey box and the
 * mono text) and the card (#35).
 */

/** A name, value or command inside a sentence. */
export const code = tv({
  base: 'rounded-sm bg-subtle px-1 py-0.5 font-mono text-mono-small [overflow-wrap:anywhere] text-primary',
});

/**
 * Around the copy button in inline code. It makes the button as small as the text, so the line keeps its height; the area
 * to click on is 24 by 24 (WCAG 2.5.8).
 */
export const codeCopy = tv({
  base: [
    'ml-1 inline-flex align-text-bottom',
    '[&_button]:relative [&_button]:size-icon-md [&_button]:rounded-sm [&_button]:border-0 [&_button_svg]:size-icon-sm',
    '[&_button]:after:absolute [&_button]:after:-inset-1',
  ],
});

/** One key of the keyboard. */
export const kbd = tv({
  base: [
    'inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-sm border border-strong bg-subtle px-1',
    'font-mono text-mono-small whitespace-nowrap text-secondary',
  ],
});

export const codeBlock = tv({
  slots: {
    root: 'flex flex-col overflow-hidden rounded-md border border-default bg-surface',
    header: 'flex items-center justify-between gap-2 border-b border-default bg-subtle py-1 pr-1 pl-3',
    title: 'min-w-0 truncate text-body-small-strong text-secondary',
    body: 'relative flex min-h-0 flex-1',
    pre: [
      'min-w-0 flex-1 overflow-auto px-3 py-2.5 font-mono text-mono text-primary',
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
    ],
    // Without a title the button floats over the code, on the block's own background to stay readable.
    copy: '',
  },
  variants: {
    wrap: {
      true: { pre: '[overflow-wrap:anywhere] whitespace-pre-wrap' },
      false: { pre: 'whitespace-pre' },
    },
    titled: {
      false: { copy: 'absolute top-1 right-1 bg-surface', pre: 'pr-11' },
    },
  },
  defaultVariants: { wrap: false, titled: false },
});

/** A link in a text. Always underlined: colour alone does not tell it from the words around it. */
export const link = tv({
  base: [
    'cursor-pointer rounded-sm text-link underline underline-offset-2 hover:decoration-2',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
    '[&_svg]:ml-0.5 [&_svg]:inline [&_svg]:size-icon-sm [&_svg]:align-text-bottom',
  ],
});
