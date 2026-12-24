---
'@frankframework/ui-styles': minor
'@frankframework/ui-angular': minor
'@frankframework/ui-react': minor
---

New:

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
