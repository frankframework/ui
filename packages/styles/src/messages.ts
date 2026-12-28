import { environments, type Environment } from './components/environment.js';
import type { MeterLevel } from './components/progress-meter.js';
import { statuses, type Status } from './components/status.js';
import type { CheckMarkValue } from './components/table.js';

/**
 * Every text the components show or say themselves, in English. An app in another language replaces them once:
 * `<MessagesProvider messages={…}>` in React, `provideFfMessages(…)` in Angular. Text an app passes to a component
 * (`label`, `placeholder`) still wins over these. Dates and numbers are not here: they follow the browser's locale.
 */
export const defaultMessages = {
  // Used by several components
  close: 'Close',
  loading: 'Loading',

  // App shell
  skipToContent: 'Skip to content',
  mainNavigation: 'Main',
  sidebarNavigation: 'Sidebar',
  showSidebar: 'Show sidebar',
  hideSidebar: 'Hide sidebar',
  breadcrumb: 'Breadcrumb',

  // Banners and toasts
  errorPrefix: 'Error: ',
  warningPrefix: 'Warning: ',
  notifications: 'Notifications',

  /** Read after the label of a step in a stepper. */
  stepComplete: 'done',
  stepError: 'needs correction',

  // Calendar and date picker
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  /** The button that opens the calendar, and the calendar itself. `label` is the name of the field, or empty. */
  chooseDate: (label: string) => (label ? `Choose date: ${label}` : 'Choose date'),
  /** The format to type; the order (year, month, day) and the dashes are fixed. */
  datePlaceholder: 'YYYY-MM-DD',
  dateNotADate: 'Not a date. Type it like 2026-12-21.',
  dateTooEarly: (min: string) => `Choose ${min} or later.`,
  dateTooLate: (max: string) => `Choose ${max} or earlier.`,
  /** Names one of the two fields of a date and time or a date range: "Start, date". */
  fieldPart: (field: string, part: string) => (field ? `${field}, ${part}` : part),
  datePart: 'date',
  timePart: 'time',
  startPart: 'start',
  endPart: 'end',
  dateTimeIncomplete: 'Fill in both the date and the time.',
  /** Read out when a new start empties the end that was before it. */
  rangeEndCleared: 'The end was before the new start. Choose a new end.',

  // Code, copy button and link
  code: 'Code',
  copy: 'Copy',
  copied: 'Copied',
  copyFailed: 'Could not copy. Select the text and copy it yourself.',
  opensInNewTab: '(opens in a new tab)',

  // Command palette
  commandPalette: 'Command palette',
  command: 'Command',
  commands: 'Commands',
  commandPlaceholder: 'Type a command or search',
  noCommands: 'No commands found',

  // Data grid and table
  /** Read out when the keys change the width of a column. */
  columnWidth: (column: string, width: number) => `${column}: ${width} pixels wide`,
  selectAll: 'Select all',
  selectRow: (row: string) => `Select ${row}`,
  details: 'Details',
  checkMarks: { yes: 'Yes', no: 'No', unset: 'Not set' } as Record<CheckMarkValue, string>,

  // Environments and statuses
  environment: 'Environment',
  environments: names(environments, 'name') as Record<Environment, string>,
  /** On chips and in the switcher; the Production chip shows the full name in capitals. */
  environmentsShort: names(environments, 'short') as Record<Environment, string>,
  statuses: names(statuses, 'label') as Record<Status, string>,
  meterLevels: {
    comfortable: 'Comfortable',
    busy: 'Busy',
    'near-limit': 'Near limit',
    'at-limit': 'At limit',
  } as Record<MeterLevel, string>,

  // Data grid
  /** In place of the rows when there are none. */
  noRows: 'Nothing to show',

  // Feed
  loadingMore: 'Loading more…',
  allLoaded: (total: number) => `All ${total} loaded`,

  // File upload
  dropFile: 'Drag & drop your file here, or',
  browseFiles: 'browse files',
  chooseAnotherFile: 'Choose another file',
  fileValid: 'Format valid',
  fileInvalid: 'Invalid format',
  replaceFile: 'Replace',
  removeFile: 'Remove',
  fileNotAccepted: 'File type not supported.',
  oneFileOnly: 'Only one file at a time: the first one is used.',

  // Filters and pagination
  filters: 'Filters',
  pagination: 'Pagination',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  pageOf: (page: number, pages: number) => `Page ${page} of ${pages}`,
  rowsOf: (from: number, to: number, total: number) => `${from}–${to} of ${total}`,

  /** What a screen reader says when a field gets an error. */
  fieldError: (label: string, error: string) => (label ? `${label}: ${error}` : error),

  // Form controls. `label` is the name of the field, or empty when it has none.
  search: 'Search',
  clearSearch: 'Clear search',
  /** The button in a password field: pressed while the password shows. */
  showPassword: 'Show password',
  selectPlaceholder: 'Select an option',
  multiSelectPlaceholder: 'Select options',
  showOptions: 'Show options',
  decrease: (label: string) => `Decrease ${label}`.trim(),
  increase: (label: string) => `Increase ${label}`.trim(),
  /** What a number field is, for a screen reader: more than a text field. */
  numberField: 'Number field',
  /** Said when a number field is emptied. */
  emptyNumber: 'Empty',
  minimum: 'Minimum',
  maximum: 'Maximum',

  // Panes
  showPane: (label: string) => `Show ${label}`,
  hidePane: (label: string) => `Hide ${label}`,

  // Reordering (lists and document tabs). Positions count from 1.
  reorder: (label: string) => `Reorder ${label}`,
  reorderInstructions: 'Press Space to pick up. Use the arrow keys to move, Space to drop, Escape to cancel.',
  reorderPickedUp: (label: string, position: number, count: number) =>
    `Picked up ${label}. Position ${position} of ${count}.`,
  reorderMoved: (label: string, position: number, count: number) =>
    `${label} moved to position ${position} of ${count}.`,
  reorderDropped: (label: string, position: number, count: number) =>
    `Dropped ${label} at position ${position} of ${count}.`,
  reorderCancelled: (label: string, position: number, count: number) =>
    `Cancelled. ${label} is back at position ${position} of ${count}.`,

  // Tag group
  removeTag: 'Remove',
  removeTagHint: 'Press Delete to remove tag.',
};

/** All interface text. An override may leave out what it does not change, also inside `statuses` and the like. */
export type Messages = typeof defaultMessages;
export type MessageOverrides = {
  [K in keyof Messages]?: Messages[K] extends Record<string, string> ? Partial<Messages[K]> : Messages[K];
};

/** `base` with `overrides` over it. */
export function mergeMessages(overrides: MessageOverrides, base: Messages = defaultMessages): Messages {
  return {
    ...base,
    ...overrides,
    checkMarks: { ...base.checkMarks, ...overrides.checkMarks },
    environments: { ...base.environments, ...overrides.environments },
    environmentsShort: { ...base.environmentsShort, ...overrides.environmentsShort },
    statuses: { ...base.statuses, ...overrides.statuses },
    meterLevels: { ...base.meterLevels, ...overrides.meterLevels },
  };
}

function names<Field extends string>(items: Record<string, Record<Field, string>>, field: Field) {
  return Object.fromEntries(Object.entries(items).map(([key, item]) => [key, item[field]]));
}
