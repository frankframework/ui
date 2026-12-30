# ADR 0003: Interaction behaviour across frameworks

- **Status:** accepted
- **Date:** 2026-12-18
- **Context:** #17 form controls, #18 feedback & status, #19 overlays, #20 data display, #21 environments,
  #16 app shell, #15 layout

## Context

ADR 0001 gives each framework its own accessibility library: React Aria in React, Angular Aria and the
Angular CDK in Angular. They agree on most things, but not on everything: which item gets focus, what happens
to disabled items, when a tooltip opens. An app should not behave differently because it is written in
another framework, so where they differ we pick one behaviour and make both do it. The parity tests
(`tests/parity`) check every point below in both frameworks.

This ADR lists those choices, so nobody undoes one by accident.

## Decisions

### Form controls

- **Native elements where possible.** Text input and textarea style the native element. Checkbox, radio,
  toggle and segmented control are a `<label>` around a visually hidden native `<input>`. The browser then
  handles the keyboard (Space, arrow keys between radios), form submission and screen readers. The styles
  follow the input's state through CSS (`group-has-[:checked]` …), so there is no state code to keep in sync.
- **A toggle is a checkbox with `role="switch"`.** Use it for settings that apply at once; use a checkbox
  for choices that are saved with a form.
- **Every control shows a focus ring** of 2px with the keyboard, text boxes with every focus. On text boxes and
  selects (also while open) it lies over the border, so there is one edge and the field does not grow. In Tailwind 4 `outline-none`
  turns off `focus-visible:outline-2` on the same element, so a recipe must never have both (a unit test checks it).
- **Reset:** in React a native form reset puts back each control's default value. In Angular, reset the form group: a
  native reset does not reach an Angular form.
- **Focus beats error.** A focused field shows the focus edge, also when it is invalid, so keyboard users
  always see where they are. The error text and icon still show the error.
- **Form field wires everything.** The control inside gets its id, `aria-describedby` (help or error text),
  `aria-invalid` and `aria-required` from the field. Clicking the label focuses the control; for a select it
  focuses without opening it. A disabled control greys out its label, also when an Angular form disables it.
  "Required" is told, not enforced: React Aria's native validation would stop a form without a word, as its inputs are
  hidden. An error that appears later is also announced, politely, because focus is often elsewhere by then.
- **File drop area:** a drop follows `accept`, like the file picker. Refused files get a message, and the app hears of them.
- **Search:** Escape clears the text; with no text it is left to the page (to close a dialog). The clear
  button is not in the tab order, because Escape does the same.
- **Multi-select:** the select, with a list that stays open: a click, Space or Enter chooses an option or takes it back;
  Escape closes and returns focus. The value and the text in the field follow the order of the options, not of choosing.
- **Password input:** the button that shows the password keeps its name ("Show password") and is pressed (`aria-pressed`)
  while it shows. It is in the Tab order: there is no key that does the same.
- **Input group:** a click anywhere in the box focuses the input. The text around the input is not part of its name.
- **Combobox:** a text input that filters a list of options; the value is always one of the options.
  Matching ignores case and accents and finds the text anywhere in the label. While the list is open one
  option is highlighted (the chosen one, else the first that is not disabled); Enter or Tab picks it. The
  arrow keys and the chevron open the whole list. The list closes when nothing matches. Escape and leaving
  the field put back the chosen label; emptying the field clears the choice. React Aria and Angular Aria
  differ by default (React Aria highlights nothing and picks nothing with Tab; Angular Aria keeps an empty
  list open), so both are adjusted to this.
- **Loading button:** shows a spinner, ignores clicks (also Enter, Space and submit), but keeps its colours
  and stays focusable (`aria-disabled`, `aria-busy`) so focus is not lost.
- **Number field:** React Aria's NumberField; Angular copies it on the shared step model (`number-model.ts`, from
  React Stately) and `@internationalized/number`, the parser React Aria uses. The input is a text box ("Number
  field"), not a spin button. Up, Down, Page Up and Page Down step, Home and End go to the limits, and so does the
  wheel while focused. Only number characters go in; the number is clamped and snapped when the field is left or
  Enter is pressed. The − and + buttons are not in the Tab order and repeat while held. Numbers follow the browser's
  language. Changes are announced.
- **Slider:** React Aria's Slider, copied in Angular. Each thumb is a hidden native range input. Shift with an
  arrow, Page Up and Page Down move by a tenth; a click on the track moves the nearest thumb; the thumbs of a
  range cannot pass each other, and each is named by its own label and the slider's ("Fastest Response time").
- **Tag group:** React Aria's TagGroup, copied in Angular: a grid with one Tab stop, arrows that wrap, Space or
  Enter to select, Delete or Backspace to remove (all selected tags, if the focused one is selected), after which
  focus moves to the next tag. React Aria puts the remove buttons in the Tab order; both leave them out, as
  Delete does the same from the tag. With no tags left, the empty text gets focus.
- **Dates are ISO strings** (`2026-12-21`), without time zones: what forms and APIs exchange. The date picker is a
  text field with a button that opens a calendar in a popover. It takes `YYYY-MM-DD`, and the order of the browser's
  language with a year of four digits (`21-12-2026`), and then shows the ISO date, so a mix-up of day and month is seen.
  It checks on Enter or when the field is left. A wrong date keeps its text, the field says and announces why (not a
  date, too early, too late), unless the app shows an error of its own. The value is then empty (`null`), so a form
  cannot send an old date; an Angular form control also gets the error `ffDate`. A **stored** date outside `min` and `max`
  is not typed text: it stays, the field says at once what is wrong with it, and only the user changes it. A field never
  empties a value by being shown. Not React
  Aria's DateField (a field per part): our own code in both, on one model (`calendar-model.ts`).
- **Calendar:** the WAI-ARIA date picker grid with one Tab stop: arrows by a day and a week, Home and End to the
  start and end of the week, Page Up and Page Down by a month, with Shift by a year. Days out of range are
  `aria-disabled` and skipped by the keys (they stop at the limit). Weeks start on Monday (`firstDay`). The calendar ends at the years 1 and 9999, what `YYYY-MM-DD` can hold. Opened
  from the date picker, the chosen (or today's) day gets focus; choosing closes it and focus returns to the button.
- **Time field:** the browser's own time input, in both frameworks the same element.
- **Date and time** (`2026-12-21T14:30`, no time zone) is a date picker and a time field in a group. The value is null
  until both are filled in and within the limits; the fields say what is wrong when focus leaves both of them.
- **Date range** (`{ start, end }`, both days included) is two date pickers, not one calendar for both ends: typing and
  the keys then work as in a single date. The end cannot be before the start. A new start after the end empties the end
  and says so to screen readers. A range may be open at one side; the app checks when it needs both.

### Menus and overlays

- **Opening a menu focuses its first item**, also after a click (the CDK always does; React Aria is set to).
  Only keyboard focus is highlighted. Both frameworks mark it with `data-focus-visible`, because the native
  `:focus-visible` cannot tell the two cases apart after React Aria's focus handling.
- **Arrow keys skip disabled items**, in menus and selects. The CDK menu stops on them by default and has no
  option for it; `FfMenu` sets its key manager (a protected member). If a CDK update breaks this, the keyboard
  parity test fails.
- **A submenu** opens with the pointer, Enter or the right arrow key and closes with the left one. Choosing in it closes
  every menu.
- **Items that are on or off:** the menu stays open for a click and Space while any number can be on; Enter switches the
  item and closes the menu. Choosing one of a group where exactly one is on closes it. The CDK closes on every click;
  `FfMenuItem` wraps its `trigger` for this.
- **A shortcut in a menu only shows the keys**; the app handles them, as in the command palette.
- **Choosing an item returns focus to the trigger.** Escape does the same.
- **A drawer is a modal at the side of the window**, with the same focus, Escape and backdrop. It appears at once, like
  the modal. Details that stay next to the page while working belong in a split view.
- **Modals and popovers focus the dialog itself** when they open; Tab then goes to the first control. Focus
  stays inside a modal; Escape and the backdrop close both; focus returns to where it was.
- **A click on the backdrop does not close an `alertdialog`**, nor a modal with `dismissable` off: a stray click is no
  answer, and loses what was typed. Escape always closes; it is the same as Cancel.
- **Escape closes the overlay on top only:** a calendar, popover, list or menu in a modal closes, the modal stays.
- **Tooltips** open after 500 ms of hover, or at once on keyboard focus (not on a click). They describe the
  element (`aria-describedby`) and never replace its name, so an icon button still needs its `label`. They
  follow the element when the page scrolls. The React tooltip keeps its own open state and only uses React
  Aria to position it, so the timing is the same code path as the Angular directive. A tooltip stays 300 ms after the
  pointer leaves, and as long as the pointer is on the tooltip itself, so it can be read when magnified; Escape closes it
  wherever the focus is (WCAG 1.4.13).
- **Context menu:** a right-click, Shift+F10 or the menu key opens it with its top left corner at the pointer (above
  it when there is no room). The CDK's context menu does this in Angular; React Aria has none, so the React menu
  opens at an empty element placed at the pointer. It works like the dropdown menu otherwise, and focus returns to
  the area. The area must be focusable, or the keyboard cannot reach the menu.
- **Command palette:** Ctrl+K (⌘K) opens it anywhere on the page; a modal with a combobox and a listbox. Focus
  stays in the input; the arrow keys move the active option (`aria-activedescendant`), skip disabled ones and
  wrap; Enter runs it and closes the palette. Filtering matches every typed word, ignoring case and accents,
  with commands that start with the text first (`command-model.ts`). "No commands found" is a status outside the list.
- **Search shortcut:** off unless the app sets a key (`shortcut="/"`), so it never takes a key by surprise. The key focuses
  the search from anywhere on the page, but not while typing in a field (unless it has Ctrl or Cmd), when something else used
  the key, or when a dialog covers the search. "Ctrl" is also ⌘. The first of two searches with the same key wins.
- **Positions:** menus and popovers open below their trigger, left-aligned, 4 px apart, or above when there
  is no room. Tooltips open 6 px above, or below.

### Tables and tabs

- **Tables are building blocks on a native `<table>`**, not a data grid: header row, header cell, row, cell
  and a yes/no mark. The app owns the data, the sorting and the filtering. A headless library such as TanStack
  Table can drive them when an app needs more, so the library does not depend on one.
- **Row details** open with a button in the first column (`aria-expanded`, `aria-controls`), not by clicking the
  row, so the row can hold its own buttons. The details are a row of their own below it, with any content.
- **Sorting:** a sortable header is a button; it goes ascending first, then back and forth. The data grid sorts its rows
  itself (numbers and `Date`s by value, the rest as text), unless a server does it (`manualSort`). The header cell
  says the order (`aria-sort`).
- **Yes / no / not set** in a cell is a check, a cross or a dash; screen readers hear the word.
- **Tabs:** the arrow keys move between tabs and select them at once, skipping disabled tabs, and wrap; Home
  and End go to the first and last; Tab goes to the panel. React Aria does this; Angular Aria's tabs always
  focus disabled tabs and cannot be told not to, so the Angular tabs are our own (about 100 lines). They
  render right after a key press, as React does, so a quick Tab lands on the new panel.
- **Document tabs** (open documents, like a browser's) are not `Tabs` (views of one thing): they come and go,
  close, and scroll when they don't fit. Our own code in both on one model (`document-tabs-model.ts`). The arrow
  keys move and open at once (wrapping), Home and End go to the ends, Delete closes (`aria-keyshortcuts`).
  A close only asks the app, which may refuse or first ask about unsaved changes. When the open tab has left `tabs`, its
  right neighbour opens, or the left one at the end, and focus goes along when it was on the closed tab. The close button is for the mouse only (`aria-hidden`, not focusable: a button inside a tab would be
  nested interactive content); a middle click also closes. The selected tab scrolls into view; the wheel scrolls
  the strip sideways. With `reorderable`, a tab is dragged by its whole
  body (mouse or pen, after 4px; touch scrolls the strip instead) with a live preview, and the strip scrolls
  when the pointer is near its edge; Ctrl or Cmd with Shift and Left or Right moves the focused tab one place
  and keeps focus and selection. Both announce the move, on the Reorder list's model.
- **Disclosure and accordion:** the title is a button in a heading (`aria-expanded`, `aria-controls`); Enter and
  Space toggle it. Closed content is `hidden="until-found"` and `aria-hidden`, so find-in-page still finds it and
  opens it. An accordion opens one at a time unless `multiple`; there are no arrow keys between the titles, Tab
  goes through them. React Aria's Disclosure; in Angular our own, with the same markup (Angular Aria's accordion
  adds arrow keys).
- **Toolbar:** React Aria's behaviour, in Angular our own: the arrow keys move between the buttons and stop at the
  ends (no wrapping, no Home or End); every button stays in the Tab order, but Tab from inside leaves the whole
  toolbar; coming back with the keyboard returns to the button used last. A separator runs across the toolbar
  (`aria-orientation`).
- **Tree:** the WAI-ARIA tree pattern, drawn flat (`aria-level`, `aria-setsize`, `aria-posinset`). React Aria's tree
  is a treegrid and Angular Aria's a tree, which screen readers announce differently, so neither is used: the
  behaviour is one framework-free model in the styles package (`tree-model.ts`, with unit tests) that both
  components drive. One Tab stop (the selected item, else the first); Up and Down skip disabled items; Right opens,
  then goes to the first child; Left closes, then goes to the parent; Home and End; Enter and Space select;
  typing goes to the next item that starts with the letters. A click on the chevron opens without selecting. At the
  start the path to the selected item is open.
- **Data grid**, next to the table, for property pages and other cells to edit: the WAI-ARIA grid with one Tab
  stop. Arrows move between cells, Home and End along the row, Ctrl+Home and Ctrl+End to the first and last cell,
  Page Up and Page Down by a page. Enter, F2 or typing edits an editable cell; Enter saves, Escape cancels, both
  return focus to the cell. Space selects the row, or sorts in a sortable header; Ctrl+A selects all.
  Keys pressed in a control inside a cell belong to that control, except in the grid's own row checkboxes. Keys with
  Alt, or that an input method is using, are left alone. "Select all" is about the rows that show: selected rows that
  are filtered out stay selected. Our own
  code in both, on one model (`grid-model.ts`).
- **Column widths in a data grid:** drag the edge of a header cell, or Shift with Left and Right on it (16 px, read out).
  From the first change every column keeps the width it had, so only the one that is dragged changes. The edge is not in
  the Tab order. The app keeps the widths. Which columns show is a menu of the app's, on `hiddenColumns`.
- **Virtual rows** (`virtual`) are for thousands of rows and off by default: the browser's search and printing only see the
  rows that show. Rows are equally high. The focused row is always rendered, so focus and an edit survive scrolling;
  `aria-rowcount` and `aria-rowindex` tell screen readers about the rest.
- **An edit that loses its cell is dropped:** when the app hides the column or takes the row away while a cell is edited,
  the text goes with it. A row without an id is an error with a clear message, not a row that cannot be selected.
- **A grid without rows** says so in one cell over the whole width (`emptyText`), or that it is loading (`loading`, which
  also makes it `aria-busy`).
- **Stepper:** a list that shows where someone is (`aria-current="step"`); done and wrong steps say so in words. It does
  not hold the content of the steps. Going back with a click is optional; steps that still come are never buttons.
- **Reorder list:** drag by the handle, or with the keyboard: Space or Enter picks up an item, the arrows (Home,
  End) move it, Space or Enter drops it; Escape, Tab or leaving it another way puts it back. Every
  step is announced. The app can change the list during a drag: the item keeps its place after the one before it. Our own code in
  both (`reorder-model.ts`); dragging from one place to another (a palette onto a canvas) is not part of it.
- **Feed:** the WAI-ARIA feed: each item is an article in the Tab order, with `aria-posinset` and `aria-setsize`
  (-1 when the total is unknown). Page Down and Page Up move between articles, Ctrl+End and Ctrl+Home leave the
  feed. More loads when its end scrolls into view, or still is after a load (a short page), and on Page Down at the last
  article. It asks once for each number of items, so a load that brings nothing does not ask for ever; while loading, the feed is
  `aria-busy` and the status below says so (`feed-model.ts`).
- **Pagination buttons** stay focusable at the first and last page (`aria-disabled`), like the loading button.

### Environments

- **The label tells environments apart, colour is a hint** (design decisions §12). An env chip reads as the full
  name ("Acceptance"); "ACC" and the dot are hidden from screen readers. The env stripe is decoration only, so
  the environment must also be named elsewhere on the page.
- **The env switcher is a radio group**, like the segmented control: native radios, arrow keys move the
  selection. Its options are named by their visible labels (DEV, TEST, ACC, PROD), so voice control can use them.
- **The environments are one list** in the styles package (`environments`, `environmentOrder`), re-exported by
  both frameworks.

### App shell

- **Landmarks:** the rail and the sidebar each hold a `<nav>` with a name ("Main", and for example
  "Application"), the breadcrumb is a `<nav>` named "Breadcrumb", the page is the `<main>`, and the page
  header's title is the `<h1>`.
- **The current page is `aria-current="page"`**, which also styles it. That is what Angular's
  `routerLinkActive` sets (`ariaCurrentWhenActive="page"`), so the components need no router. In React,
  `current` sets it, and React Aria's `RouterProvider` lets the links navigate.
- **Rail items have only an icon.** Their label is their name and shows as a tooltip on the right. A tooltip
  that repeats the name is not also added as a description, so screen readers say it once (this holds for any
  tooltip).
- **The sidebar collapses.** The toggle in the rail hides and shows it. Below 1024px it starts closed and opens
  over the page. Escape, a click on the page or a click on a link in it closes it again, and Escape gives focus
  back to the toggle.

### Layout

- **Split view:** the WAI-ARIA window splitter, our own code in both on one model (`split-model.ts`). The
  separator is focusable, its value is the first pane's size in percent; arrows along the split move 5%, Home and
  End go to the limits, Enter collapses the first pane and brings it back.
- **Pane layout:** content panes on the left and/or right of a page, our own code in both on one model
  (`pane-model.ts`), the same separator as the split view but in pixels: the main area takes what the panes leave,
  so a pane keeps its width when the window grows. Arrows move 16px, Enter collapses. Dragged below half its
  minimum, a pane snaps closed (as in Flow, which used Allotment); it then opens again at the width it had.
  A closed pane leaves a strip along the edge (or nothing, `collapsed="hidden"`). The strip's open button sits
  where the header's collapse button was, so the control does not move; click the strip or drag it out. Focus
  follows: to the strip when the pane closes, to the collapse button when it opens. Not the navigation: that
  stays the app layout's sidebar, toggled from the rail.
- **Skip link:** the app layout starts with "Skip to content", shown when it gets keyboard focus; it moves
  focus to the main landmark.
- **Breakpoints are Tailwind's defaults** (sm 640, md 768, lg 1024, xl 1280, 2xl 1536), decided in #15. The
  apps run on laptops and desktops, these widths fit that, and Tailwind users already know them. Below `lg`
  (1024) the sidebar opens over the page. Use the names (`lg:`), never a width of your own.
- **Sections follow the density:** `gap-section` and `py-section` are 24px compact and 40px comfortable
  (`--ff-density-gap-section`).
- **Layout boxes are attributes in Angular** (`<main ff-container>`), so the app picks the element. In React,
  `as` does the same.
- **Options never become attributes the browser reads.** Angular also writes a static input to the element.
  So the stack's options are `alignItems` and `justifyContent`: an `align` attribute centres a div's text. And
  a component with a `title` input removes the attribute, or the whole card shows its title as a tooltip.

### Texts

- **Every text the components show or say themselves is in one list** (`messages.ts` in the styles package), in English;
  an app replaces them once (`provideFfMessages`, `MessagesProvider`). A text passed to a component wins. Dates and
  numbers follow the browser's locale.

### Text and code

- **Copy button:** the icon is a check mark for 2 seconds and "Copied" is announced; the button's name does not change.
  Browsers have no clipboard API on plain http, which our apps are also used on; there it uses the older copy command,
  without moving focus or selecting anything. When neither works, that is announced and no check mark shows.
- **Inline code** can have a copy button of its own (`copyable`), off by default. It copies the text that shows at the click.
- **Code block:** the code is a named region in the Tab order, so the keyboard can scroll it. It has no colours of its own;
  an app passes highlighted code, and the button still copies the plain text.
- **Links are underlined,** also without hovering. An external link has an icon and says "(opens in a new tab)".

### Feedback

- **Status is never colour only.** A status badge always has its glyph and label. The statuses
  (`statuses` in the styles package) are shared, so both frameworks use the same names, glyphs and labels.
- **Errors interrupt, the rest waits.** Error and warning banners and error toasts use `role="alert"`;
  info and success use `role="status"` or the toaster's polite live region.
- **Toasts close by themselves, except errors:** 5 s, warnings 8 s; error toasts stay until closed, so there
  is time to read them. A toast with a button (`action`, like Undo) stays too: nobody should have to race for it. The time stands still while the pointer or the focus is on the toasts. At most five show; older
  ones come back when those close, with the time they had left.
- **Toasts are above everything, also a modal,** at the end of `<body>`, so that a modal does not hide them from the mouse
  or a screen reader. Closing one does not close the modal, and focus goes back to where it was (with the keyboard first
  to the next toast). The keyboard stays inside an open modal, so there a toast is reached after closing it.
- **High contrast mode** (Windows) removes backgrounds: parts that are only a colour (a toggle, a slider, a meter) have a
  border there.
- **Announcements without a toast:** `announce(message, politeness)` from the styles package, re-exported by
  both, speaks a message through one shared live region; for changes that show no message, like "Draft saved".
- **Progress meter level follows the value:** busy from 70%, near limit from 85%, at limit at 100%.
  Screen readers hear the value and the level ("45% of 500m, Comfortable").

## Consequences

- A difference between the libraries is fixed in our components, not left to the app.
- A few fixes lean on library details (the CDK key manager, React Aria's controlled Tooltip). They are
  commented where they are made, and the parity tests fail if an update changes them.
- Values marked as extrapolated in the code (thresholds, durations, tooltip and popover styles) are open for
  WUIDS; changing them is a one-line change in the styles package.
