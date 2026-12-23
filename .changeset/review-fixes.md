---
'@frankframework/ui-styles': minor
'@frankframework/ui-angular': minor
'@frankframework/ui-react': minor
---

New:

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
