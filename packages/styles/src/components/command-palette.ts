import { tv } from '../tv.js';

/**
 * Command palette: a dialog near the top of the screen with a search field and the matching commands in groups.
 * No design yet: extrapolated from the modal, the search field and the menu (#35).
 */
export const commandPalette = tv({
  slots: {
    // React: ModalOverlay. Angular: the CDK backdrop gets `backdrop` and the pane is placed 15vh from the top.
    overlay: 'fixed inset-0 z-50 flex items-start justify-center bg-scrim p-4 pt-[15vh]',
    backdrop: 'bg-scrim',
    dialog: [
      'flex max-h-[min(28rem,70vh)] w-140 max-w-full flex-col overflow-hidden rounded-lg border border-default',
      'bg-surface shadow-overlay outline-none',
    ],
    search: 'flex h-12 shrink-0 items-center gap-2 border-b border-default px-4 text-muted [&_svg]:size-icon-md',
    input: 'h-full min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-muted',
    list: 'min-h-0 overflow-y-auto p-2',
    group: 'flex flex-col [&+&]:mt-2',
    groupLabel: 'px-2 py-1.5 text-body-small-strong text-secondary',
    option: [
      'flex h-9 cursor-pointer items-center gap-3 rounded-md px-2 text-body text-primary',
      'aria-selected:bg-action-subtle aria-selected:text-link',
      'aria-disabled:cursor-not-allowed aria-disabled:text-muted',
    ],
    shortcut: 'ml-auto font-mono text-mono text-muted',
    empty: 'px-2 py-6 text-center text-body text-secondary',
  },
});
