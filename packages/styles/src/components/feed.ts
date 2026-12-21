import { tv } from '../tv.js';

/** Feed: articles in a column, each a Tab stop. No design yet: extrapolated from the card (#35). */
export const feed = tv({
  slots: {
    root: 'flex flex-col gap-2',
    article: [
      'rounded-md border border-default bg-surface px-4 py-3 text-body text-primary outline-none',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
    ],
    status: 'py-3 text-center text-body text-secondary',
  },
});
