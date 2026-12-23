# @frankframework/ui-angular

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
