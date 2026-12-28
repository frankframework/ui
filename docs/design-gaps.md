# Where the library and the design differ

The design (`design-system/`) and the library grow at their own speed. This is what one has and the other does not. Open
points for the design team are collected in [#35](https://github.com/frankframework/ui/issues/35).

## Designed, not a component

| Spec                                | Build it with                                                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `version-list.md`                   | A **Card** with a **Key-value list**; the Card story shows exactly this                                            |
| `replica-list.md`, `replica-row.md` | A **Panel** with a row and a small **Status badge** per replica. A component of its own when a second app needs it |
| `utility-slot.md`                   | Nothing: it only marks in the design where content goes                                                            |

## Built, not designed

Drawn from the tokens and from what looks most like it. Each says so in its recipe.

Accordion, avatar, calendar and the date fields, code, code block and copy button, combobox, command palette, context menu,
count badge, data grid, disclosure, document tabs, drawer, feed, input group, layout (container, stack, grid, split view, pane
layout, page section), link, multi-select, number field, pagination, password input, popover, progress bar, reorder list,
skeleton, slider, spinner, stat, stepper, tabs, tag group, timeline, toolbar, tooltip, tree.

## Changed from the design, to confirm

| What                                                 | Design                 | Library                                    | Why                                         |
| ---------------------------------------------------- | ---------------------- | ------------------------------------------ | ------------------------------------------- |
| Focus ring                                           | Yellow                 | Indigo, 2px; on text boxes over the border | Yellow on white has too little contrast     |
| "Not ready" and "Starting"                           | ● for both, as Healthy | ◆ and ◔                                    | Status may not depend on colour alone       |
| Clear, remove, browse and sort buttons               | Smaller than 24 px     | Look the same; at least 24 by 24 to click  | WCAG 2.5.8                                  |
| Tracks (meter, bar) and the segmented control's edge | Lighter                | Darker                                     | 3 to 1 contrast with the page (WCAG 1.4.11) |
| Error icons in dark mode                             | The button's red       | A lighter red                              | The same                                    |
| Rows of a table                                      | 52 high                | 52, or 36 with `dense`                     | Long lists                                  |
| Toast                                                | No button              | An optional button below the text          | Undo                                        |
