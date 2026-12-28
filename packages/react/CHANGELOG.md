# @frankframework/ui-react

## 0.1.0-next.3

### Minor Changes

- [#78](https://github.com/frankframework/ui/pull/78) [`a62e72b`](https://github.com/frankframework/ui/commit/a62e72b6a309c0e0cad78c314b9a9f7e01a48880) Thanks [@philipsens](https://github.com/philipsens)! - **Breaking:** one set of names for options in both frameworks (ADR 0004). Before and after are in
  [docs/migrating.md](https://github.com/frankframework/ui/blob/master/docs/migrating.md#changes-before-10).

  - React: `onChange` of text inputs, checkbox and toggle gives the value instead of the event; an empty number field is
    `null` instead of `NaN`; links and nav items have `onClick` instead of `onPress`.
  - Both: a page banner has `status` instead of `tone`, and its issues `status` instead of `severity`.
  - Angular: a class of the app replaces the component's own instead of the order of the CSS deciding.

- [#78](https://github.com/frankframework/ui/pull/78) [`a62e72b`](https://github.com/frankframework/ui/commit/a62e72b6a309c0e0cad78c314b9a9f7e01a48880) Thanks [@philipsens](https://github.com/philipsens)! - Fixed: values and focus that got lost.

  - A stored date outside `min` and `max` stays, and the field says at once what is wrong. It was emptied by showing it.
  - Choosing the chosen option again in a select or combobox keeps it (Angular).
  - A data grid with hidden columns edits the right column; an edit is dropped when its column or row goes away.
  - Modals, drawers, popovers and menus close when the component that opened them goes away (Angular).
  - A feed asks for more again while its end is still in view, and stops when all are loaded.
  - The reorder list, document tabs and command palette follow a list that changes while they are used.
  - Every form control follows `disabled`, `reset()` and native forms (`name`, and `form` in React).

- [#78](https://github.com/frankframework/ui/pull/78) [`a62e72b`](https://github.com/frankframework/ui/commit/a62e72b6a309c0e0cad78c314b9a9f7e01a48880) Thanks [@philipsens](https://github.com/philipsens)! - Fixed: about 20 kinds of controls showed no focus ring with the keyboard. Small buttons have a target of at least 24 by
  24 px, text boxes share one look and one focus edge, the cross on a tag shows a hover, "Not ready" and "Starting" have a shape of their own, and tracks and
  error icons have more contrast.

- [#78](https://github.com/frankframework/ui/pull/78) [`a62e72b`](https://github.com/frankframework/ui/commit/a62e72b6a309c0e0cad78c314b9a9f7e01a48880) Thanks [@philipsens](https://github.com/philipsens)! - New options:

  - Data grid: `loading` and `emptyText`; `dense` rows, also for the table.
  - Toasts: an `action`, like Undo. Such a toast stays until it is closed.
  - `level` on titles of cards, empty states, page sections and pane headers, for the heading level that fits the page.
  - Angular: `[(popoverOpen)]` and `popoverClass` on a popover, `panelClass` on modal, drawer and command palette, `name` on
    every form control, `closable` on document tabs, and items that keep their own type (`[itemOf]`).
  - React: `ButtonLink`, a controlled `Popover`, and `onFocus` and `onBlur` on every form control.

### Patch Changes

- [#81](https://github.com/frankframework/ui/pull/81) [`0d9ac83`](https://github.com/frankframework/ui/commit/0d9ac83bb02725dc341d2df9a0e5cbe0e6d4a5f2) Thanks [@philipsens](https://github.com/philipsens)! - Fixed: `AppLayout`, `EnvSummary` without a link, `ReorderList` and `SplitView` pass `ref` on to their element, like every other component.
- Updated dependencies [[`a62e72b`](https://github.com/frankframework/ui/commit/a62e72b6a309c0e0cad78c314b9a9f7e01a48880), [`a62e72b`](https://github.com/frankframework/ui/commit/a62e72b6a309c0e0cad78c314b9a9f7e01a48880), [`a62e72b`](https://github.com/frankframework/ui/commit/a62e72b6a309c0e0cad78c314b9a9f7e01a48880), [`a62e72b`](https://github.com/frankframework/ui/commit/a62e72b6a309c0e0cad78c314b9a9f7e01a48880)]:
  - @frankframework/ui-styles@0.1.0-next.3

## 0.1.0-next.2

### Minor Changes

- [#77](https://github.com/frankframework/ui/pull/77) [`8a552e4`](https://github.com/frankframework/ui/commit/8a552e4380a17f431db50bad4b64888980da9ae7) Thanks [@philipsens](https://github.com/philipsens)! - New: colours for charts (`chartColors`, `chartOther`, `chartScale`, `readChartColors`), checked for colour blindness.

- [#67](https://github.com/frankframework/ui/pull/67) [`83a5161`](https://github.com/frankframework/ui/commit/83a51617d8914ae4900e0d9b2d0ea969a6a0ddd6) Thanks [@philipsens](https://github.com/philipsens)! - New: code block, inline code, copy button (also on plain http), keyboard key and link.

- [#75](https://github.com/frankframework/ui/pull/75) [`fcad5ca`](https://github.com/frankframework/ui/commit/fcad5cad27a89f639108ba809cc9e5103b828ee0) Thanks [@philipsens](https://github.com/philipsens)! - Data grid: column widths (`width`, `resizable`), hidden columns (`hiddenColumns`) and thousands of rows (`virtual`).

- [#74](https://github.com/frankframework/ui/pull/74) [`0bcb10a`](https://github.com/frankframework/ui/commit/0bcb10a9eec4b6f1d70e2f58b97947b7832d7209) Thanks [@philipsens](https://github.com/philipsens)! - New: date-time picker (a date and a time as one value) and date range picker.

- [#72](https://github.com/frankframework/ui/pull/72) [`08b5565`](https://github.com/frankframework/ui/commit/08b556577f2650403d258d685b3c82adf876ad9a) Thanks [@philipsens](https://github.com/philipsens)! - New: drawer, a modal along the side of the window.

- [#70](https://github.com/frankframework/ui/pull/70) [`c717d58`](https://github.com/frankframework/ui/commit/c717d583233d17e59671701eea88049be77ca13f) Thanks [@philipsens](https://github.com/philipsens)! - New: input group (an icon, unit or button inside a text input's box) and password input with a button that shows it.

- [#64](https://github.com/frankframework/ui/pull/64) [`a7d3924`](https://github.com/frankframework/ui/commit/a7d3924e462b1738872dc82a891e941a4437d9ca) Thanks [@philipsens](https://github.com/philipsens)! - New:

  - `tailwind-additive.css`: the theme without removing Tailwind's own colours and sizes, for moving an existing app step by step.
  - Modal: `dismissable`. A click next to an `alertdialog` no longer closes it; Escape and the close button do.
  - Data grid: `manualSort` for rows that a server sorts. Columns with `Date`s sort by time.
  - Date picker: says what is wrong with a typed date, and tells the app (`onInvalidDate` in React, `(invalidDate)` in Angular; `ffDate` has the `problem`). Dates can be typed in the order of the user's language too (`21-12-2026`).
  - File drop area: refuses dropped files that `accept` does not allow, with a message and `onReject` (React) or `(rejected)` (Angular).
  - `themeScriptHash`, for a Content Security Policy.

  Changed:

  - Document tabs: the selection moves on only when the app has taken the closed tab out of `tabs`, so an app can ask or refuse. An app that did not update `tabs` in its close handler must do so now.
  - Toasts show above modals and can be closed there. They stay while the pointer or the focus is on them, and at most five show at once.
  - Tooltips stay while the pointer is on them, and Escape closes them without focus.
  - In light mode the focus ring is indigo instead of yellow, and the edges of inputs, checkboxes and toggles are darker: both now have the 3:1 contrast that WCAG asks.
  - A later error of a form field is read out by screen readers.

  Fixed:

  - The calendar stopped working at 31 December 9999 and read the years 1 to 99 as 1901 to 1999.
  - React: a required select, combo box or number field stopped a native form without saying why.
  - The toggle was invisible in Windows high contrast mode.
  - The error icon of a form field covered the + button of a number field.
  - Text in data grid cells can be selected. Ids with spaces work in document tabs, the command palette and the combo box.
  - React: `useTheme` caused a hydration mismatch on a dark page; Escape in a search in the sidebar also closed the sidebar; the calendar ignored React Aria's locale; the date picker could lose the focus in Safari; `Button` works in React Server Components apps.
  - Angular: a click on a document tab did not focus it; panes stored their default size before the user changed it; the number field said "Empty" in English in every language.

- [#73](https://github.com/frankframework/ui/pull/73) [`e5da11a`](https://github.com/frankframework/ui/commit/e5da11ad546ad68382a0785c9918653080cdb054) Thanks [@philipsens](https://github.com/philipsens)! - Menus: submenus, groups with a heading, items that are on or off, and the keys that do the same.

- [#68](https://github.com/frankframework/ui/pull/68) [`285eca3`](https://github.com/frankframework/ui/commit/285eca30b92b3dcbebc844b87fdde2eb8376a1d6) Thanks [@philipsens](https://github.com/philipsens)! - New: multi-select, for any number of options from a list.

- [#68](https://github.com/frankframework/ui/pull/68) [`285eca3`](https://github.com/frankframework/ui/commit/285eca30b92b3dcbebc844b87fdde2eb8376a1d6) Thanks [@philipsens](https://github.com/philipsens)! - New: progress bar (how far a task is), skeleton, avatar, count badge and stat.

- [#76](https://github.com/frankframework/ui/pull/76) [`8cda826`](https://github.com/frankframework/ui/commit/8cda826a482d40eb93adaa473c51620d775c1424) Thanks [@philipsens](https://github.com/philipsens)! - New: stepper (where someone is in a task) and timeline (what happened).

### Patch Changes

- Updated dependencies [[`8a552e4`](https://github.com/frankframework/ui/commit/8a552e4380a17f431db50bad4b64888980da9ae7), [`83a5161`](https://github.com/frankframework/ui/commit/83a51617d8914ae4900e0d9b2d0ea969a6a0ddd6), [`fcad5ca`](https://github.com/frankframework/ui/commit/fcad5cad27a89f639108ba809cc9e5103b828ee0), [`0bcb10a`](https://github.com/frankframework/ui/commit/0bcb10a9eec4b6f1d70e2f58b97947b7832d7209), [`08b5565`](https://github.com/frankframework/ui/commit/08b556577f2650403d258d685b3c82adf876ad9a), [`c717d58`](https://github.com/frankframework/ui/commit/c717d583233d17e59671701eea88049be77ca13f), [`a7d3924`](https://github.com/frankframework/ui/commit/a7d3924e462b1738872dc82a891e941a4437d9ca), [`e5da11a`](https://github.com/frankframework/ui/commit/e5da11ad546ad68382a0785c9918653080cdb054), [`285eca3`](https://github.com/frankframework/ui/commit/285eca30b92b3dcbebc844b87fdde2eb8376a1d6), [`285eca3`](https://github.com/frankframework/ui/commit/285eca30b92b3dcbebc844b87fdde2eb8376a1d6), [`8cda826`](https://github.com/frankframework/ui/commit/8cda826a482d40eb93adaa473c51620d775c1424)]:
  - @frankframework/ui-styles@0.1.0-next.2

## 0.1.0-next.1

### Minor Changes

- [#56](https://github.com/frankframework/ui/pull/56) [`ac19b0e`](https://github.com/frankframework/ui/commit/ac19b0e97510fee9d00c2585f96f67022a5d649c) Thanks [@philipsens](https://github.com/philipsens)! - New: Disclosure and Accordion, Toolbar, Tree and Context menu, in Angular and React.

- [#59](https://github.com/frankframework/ui/pull/59) [`fca1445`](https://github.com/frankframework/ui/commit/fca1445f3733b265fd4c1597754e55371db14d27) Thanks [@philipsens](https://github.com/philipsens)! - Data grid (cells to edit, sort and select), reorder list (drag and keyboard), command palette (Ctrl+K), date picker, calendar and time field, and feed.

- [#57](https://github.com/frankframework/ui/pull/57) [`3a13150`](https://github.com/frankframework/ui/commit/3a131501f11ec980263bc9ef5ecb0dbfd53cdf45) Thanks [@philipsens](https://github.com/philipsens)! - Tag group, number field, slider and split view (window splitter); `announce()` for screen-reader messages without a toast; a skip link in the app layout.

- [#62](https://github.com/frankframework/ui/pull/62) [`8c14240`](https://github.com/frankframework/ui/commit/8c142402db9bd94be02cf913ab5f1f79569ea63b) Thanks [@philipsens](https://github.com/philipsens)! - New: Document tabs, in Angular and React. The open documents of an editor: closable (button, middle click, Delete), the strip scrolls when they don't fit, and with `reorderable` they can be dragged or moved with Ctrl or Cmd and Shift and the arrow keys. The Angular tooltip now shows nothing when its text is empty.

- [#62](https://github.com/frankframework/ui/pull/62) [`8c14240`](https://github.com/frankframework/ui/commit/8c142402db9bd94be02cf913ab5f1f79569ea63b) Thanks [@philipsens](https://github.com/philipsens)! - New: Pane layout, in Angular and React. Resizable content panes on the left and/or right of a page; drag one narrow enough and it snaps closed to a strip along the edge, which opens it again. Widths and open state can be remembered per page.

- [#63](https://github.com/frankframework/ui/pull/63) [`7b4703e`](https://github.com/frankframework/ui/commit/7b4703e490197a79f5211d2bf695b76cb7bd1b87) Thanks [@philipsens](https://github.com/philipsens)! - New:

  - The components' own texts can be translated: `provideFfMessages` (Angular), `MessagesProvider` (React).
  - React: every component passes `id`, `data-*` and the other native attributes on. Form controls take `name` (submits with a native form) and `ref` (focuses the control). Works in React Server Components apps (`'use client'`).
  - Angular: `FfDataGrid` and its cell templates know the type of the rows (`DataGridColumn<Row>`, `[cellOf]`). A date picker with a wrong date makes the form control invalid (`ffDate`). Boolean options work as plain attributes everywhere.

  Changed, check your app:

  - `@frankframework/ui-styles` only exports the theme, `announce`, the messages, the environments and the statuses. The recipes and models moved to `@frankframework/ui-styles/internal`, which can change in any version.
  - A date picker with a wrong or out-of-range date has no value (`null`); it used to keep the last good one.
  - "Select all" in a data grid keeps selected rows that do not show.

  Fixed:

  - Data grid: buttons and other controls inside cells keep their own keys; browser shortcuts and input methods (Japanese, Chinese) work; after a click on a row's checkbox the arrow keys go on in Safari too.
  - Escape closes only the overlay on top, not also the modal below it.
  - React combobox: emptying the field no longer sometimes leaves the list open.
  - Angular app layout renders on a server.

### Patch Changes

- Updated dependencies [[`ac19b0e`](https://github.com/frankframework/ui/commit/ac19b0e97510fee9d00c2585f96f67022a5d649c), [`fca1445`](https://github.com/frankframework/ui/commit/fca1445f3733b265fd4c1597754e55371db14d27), [`3a13150`](https://github.com/frankframework/ui/commit/3a131501f11ec980263bc9ef5ecb0dbfd53cdf45), [`8c14240`](https://github.com/frankframework/ui/commit/8c142402db9bd94be02cf913ab5f1f79569ea63b), [`8c14240`](https://github.com/frankframework/ui/commit/8c142402db9bd94be02cf913ab5f1f79569ea63b), [`7b4703e`](https://github.com/frankframework/ui/commit/7b4703e490197a79f5211d2bf695b76cb7bd1b87)]:
  - @frankframework/ui-styles@0.1.0-next.1

## 0.1.0-next.0

### Minor Changes

- [#51](https://github.com/frankframework/ui/pull/51) [`aca7211`](https://github.com/frankframework/ui/commit/aca7211fa99a83bf994f09e2adcb40244083f23f) Thanks [@philipsens](https://github.com/philipsens)! - First release: tokens and Tailwind theme, theme helper, and the components in Angular and React.

### Patch Changes

- Updated dependencies [[`aca7211`](https://github.com/frankframework/ui/commit/aca7211fa99a83bf994f09e2adcb40244083f23f)]:
  - @frankframework/ui-styles@0.1.0-next.0
