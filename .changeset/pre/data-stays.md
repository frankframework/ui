---
'@frankframework/ui-styles': minor
'@frankframework/ui-angular': minor
'@frankframework/ui-react': minor
---

Fixed: values and focus that got lost.

- A stored date outside `min` and `max` stays, and the field says at once what is wrong. It was emptied by showing it.
- Choosing the chosen option again in a select or combobox keeps it (Angular).
- A data grid with hidden columns edits the right column; an edit is dropped when its column or row goes away.
- Modals, drawers, popovers and menus close when the component that opened them goes away (Angular).
- A feed asks for more again while its end is still in view, and stops when all are loaded.
- The reorder list, document tabs and command palette follow a list that changes while they are used.
- Every form control follows `disabled`, `reset()` and native forms (`name`, and `form` in React).
