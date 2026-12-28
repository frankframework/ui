# ADR 0004: One set of API rules

- **Status:** proposed
- **Date:** 2026-12-24
- **Context:** the review of the library before 1.0

## Context

ADR 0003 makes both frameworks _behave_ the same. The names and shapes of their options had grown one component at a
time: some React inputs gave `onChange` an event and others a value, a status was called `tone`, `severity` or `status`,
and "nothing" was `undefined`, `null`, `''` or `NaN`. Each is fine alone; together you have to look up every component.
After 1.0 such names can only change in a major version, so they are settled now.

## Decisions

| Question                         | Rule                                                                                                                                                | Example                                             |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| What does `onChange` give?       | The new value, never the event                                                                                                                      | `<TextInput onChange={setName} />`                  |
| What is the state called?        | `value` in a form control (`checked` for a checkbox and toggle), `selected` in a collection, `open` for an overlay                                  | `<Select value>`, `<Tree selected>`, `<Modal open>` |
| What identifies an item?         | `value` for an option of a form control, `id` everywhere else                                                                                       | `{ value, label }`, `{ id, label }`                 |
| What says how things are?        | `status` for success, warning, error and info; `tone` for a colour only: it is never read out, so the text must say it                              | `<PageBanner status="error">`, `<Tag tone="blue">`  |
| What happens on a click?         | `onClick` on a button or link, as on the native element; `onAction` on an item in a collection, which can also be chosen by keys                    | `<Link onClick>`, `<MenuItem onAction>`             |
| What is "nothing"?               | `null`; for text `''`                                                                                                                               | an empty number field is `null`, not `NaN`          |
| Who wins: my class or yours?     | The app's. `p-0` replaces the component's padding, in both frameworks                                                                               | `<ff-card class="p-0">`, `<Card className="p-0">`   |
| Which element gets my class?     | The outer element (of a spinner: the icon). An overlay's own element shows nothing, so there `panelClass` (Angular) and `className` go to the panel | `<ff-modal panelClass="w-200">`                     |
| Can I pass any native attribute? | Yes, but not one the component needs to work: its `role`, its ids and its state in `aria-*`. Handlers run next to its own                           | `<Tabs data-test="x">`                              |
| Which heading level?             | `level` on cards, empty states, page sections, pane headers and disclosures                                                                         | `<Card level={2}>`                                  |

Angular follows the same names as inputs and outputs: `[(value)]`, `[(selected)]`, `[(open)]`.

**Exceptions**, on purpose:

- An Angular menu item is known by `value`: `id` is the native attribute of its element.
- `Stepper` has `current` and `ProgressMeter` has `level`: neither is a choice of the user or one of the four statuses.
- `FileRow` has `state`: what happens to a file (uploading, done) is more than a status.

## Consequences

- **React Hook Form's `{...register('name')}` passes a handler that wants an event,** so it does not work on our text
  inputs any more. Use its `Controller`, which also works for select, dates and the other controls:

  ```tsx
  <Controller name="name" control={control} render={({ field }) => <TextInput {...field} />} />
  ```

- The changes are listed with before and after in [migrating.md](../migrating.md#changes-before-10).
- **Right-to-left languages are not supported yet.** Most classes use `left` and `right` and the arrow keys do not turn
  around. No app needs it; supporting it is a project of its own, not something to add to one component.
