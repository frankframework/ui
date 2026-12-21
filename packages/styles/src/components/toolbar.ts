import { tv } from '../tv.js';

/**
 * Toolbar: a row of buttons that is one stop for the Tab key; the arrow keys move between the buttons.
 * Put icon buttons, buttons and separators in it. The root carries `data-orientation`, which the separator
 * follows. No design yet: extrapolated (#35).
 */
export const toolbar = tv({
  slots: {
    root: 'group/toolbar flex items-center gap-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
    separator: [
      'm-0 shrink-0 self-stretch border-0 border-default',
      'group-data-[orientation=horizontal]/toolbar:mx-1 group-data-[orientation=horizontal]/toolbar:border-l',
      'group-data-[orientation=vertical]/toolbar:my-1 group-data-[orientation=vertical]/toolbar:border-t',
    ],
  },
});
