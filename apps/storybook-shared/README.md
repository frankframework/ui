# Stories: one catalogue, two frameworks

The showcase is two Storybooks: `apps/storybook-react` (the host, with the docs pages) and
`apps/storybook-angular`, composed into one site. Every component has the same stories, with the same names
and the same controls, in both. `pnpm --filter storybook-react check` compares the two story lists after a
build, and the controls in the source (`check-controls.mjs`, which also runs on its own and lists what differs on purpose).

## Rules

- **Title:** `Group/Component`, as below. React puts `React/` in front (`React/Actions/Button`); the Angular
  Storybook shows up under "Angular" in the sidebar.
- **Stories:** every component has `Default`, with a control for each of its options. A component with
  variants also has one story that shows them all, named after them (`Variants`, `Sizes`, `Statuses`, `Tones`).
  Further stories show a state or a use (`WithIcon`, `Disabled`, `WithError`).
- **Controls** come from `controls.ts`: `choose(recipe.variants.x)` takes the options from the style recipe,
  the same place the component gets them.
- **Content** is the same in both, and taken from the playgrounds where possible.

## Catalogue

| Group           | Component         | Stories                                                |
| --------------- | ----------------- | ------------------------------------------------------ |
| Actions         | Button            | Default, WithIcon, AsLink, Variants                    |
| Actions         | Icon button       | Default, Variants                                      |
| Actions         | Toolbar           | Default, Vertical                                      |
| Form controls   | Form field        | Default, WithError                                     |
| Form controls   | Text input        | Default, Disabled                                      |
| Form controls   | Input group       | Default, WithIcon, WithButton                          |
| Form controls   | Password input    | Default, Disabled                                      |
| Form controls   | Textarea          | Default                                                |
| Form controls   | Select            | Default, Disabled                                      |
| Form controls   | Multi-select      | Default, Disabled                                      |
| Form controls   | Combobox          | Default, Disabled                                      |
| Form controls   | Search            | Default                                                |
| Form controls   | Checkbox          | Default, Disabled                                      |
| Form controls   | Radio group       | Default, Disabled                                      |
| Form controls   | Toggle            | Default, Disabled                                      |
| Form controls   | Segmented control | Default                                                |
| Form controls   | Number field      | Default, Percent                                       |
| Form controls   | Slider            | Default, Range                                         |
| Form controls   | Tag group         | Default, Removable                                     |
| Form controls   | Date picker       | Default                                                |
| Form controls   | Date-time picker  | Default                                                |
| Form controls   | Date range picker | Default                                                |
| Form controls   | Calendar          | Default                                                |
| Form controls   | Time field        | Default                                                |
| Files           | File drop area    | Default                                                |
| Files           | File row          | Default, Statuses                                      |
| Feedback        | Status badge      | Default, Statuses                                      |
| Feedback        | Tag               | Default, Tones                                         |
| Feedback        | File type tag     | Default                                                |
| Feedback        | Page banner       | Default, Tones                                         |
| Feedback        | Grouped banner    | Default                                                |
| Feedback        | Toast             | Default, WithAction, Statuses                          |
| Feedback        | Progress meter    | Default, Levels                                        |
| Feedback        | Progress bar      | Default, Tones, Indeterminate                          |
| Feedback        | Count badge       | Default, Tones                                         |
| Feedback        | Skeleton          | Default, Shapes                                        |
| Feedback        | Empty state       | Default                                                |
| Feedback        | Spinner           | Default, Sizes                                         |
| Menus & dialogs | Dropdown menu     | Default, WithSubmenu, Checkable                        |
| Menus & dialogs | Context menu      | Default                                                |
| Menus & dialogs | Modal             | Default, Destructive                                   |
| Menus & dialogs | Drawer            | Default, Start                                         |
| Menus & dialogs | Command palette   | Default                                                |
| Menus & dialogs | Popover           | Default                                                |
| Menus & dialogs | Tooltip           | Default                                                |
| Data display    | Card              | Default, WithAction, Flush                             |
| Data display    | Key-value list    | Default                                                |
| Data display    | Avatar            | Default, Sizes                                         |
| Data display    | Stat              | Default, Tones                                         |
| Data display    | Feed              | Default                                                |
| Data display    | Stepper           | Default, Vertical                                      |
| Data display    | Timeline          | Default                                                |
| Data display    | Table             | Default, Sortable                                      |
| Data display    | Data grid         | Default, Selectable, Empty, ResizableColumns, ManyRows |
| Data display    | Filter toolbar    | Default                                                |
| Data display    | Tabs              | Default                                                |
| Data display    | Document tabs     | Default, Overflow                                      |
| Data display    | Disclosure        | Default                                                |
| Data display    | Accordion         | Default, Multiple                                      |
| Data display    | Tree              | Default                                                |
| Data display    | Reorder list      | Default                                                |
| Data display    | Pagination        | Default                                                |
| Text & code     | Code              | Default                                                |
| Text & code     | Code block        | Default, Command, Wrapped                              |
| Text & code     | Copy button       | Default                                                |
| Text & code     | Keyboard key      | Default                                                |
| Text & code     | Link              | Default                                                |
| Environments    | Env chip          | Default, Environments                                  |
| Environments    | Env stripe        | Default                                                |
| Environments    | Env switcher      | Default                                                |
| Environments    | Env summary       | Default                                                |
| App shell       | App layout        | Default                                                |
| App shell       | Page header       | Default, WithBreadcrumb                                |
| App shell       | Breadcrumb        | Default                                                |
| App shell       | App logo          | Default, Products                                      |
| Layout          | Container         | Default, Sizes                                         |
| Layout          | Stack             | Default                                                |
| Layout          | Split view        | Default, Vertical                                      |
| Layout          | Pane layout       | Default, Hidden, InAppLayout                           |
| Layout          | Grid              | Default, Columns                                       |
| Layout          | Panel             | Default, Backgrounds                                   |
| Layout          | Divider           | Default, Vertical                                      |
| Layout          | Page section      | Default, WithBackground                                |
