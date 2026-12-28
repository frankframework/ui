# Contributing

Thanks for helping out. This page explains how to run the project and how to add or change a component.
Why things are set up this way: [ADR 0001](docs/adr/0001-multi-framework-architecture.md).

## Getting started

Requires Node 24 (see `.nvmrc`) and pnpm 10.

```sh
pnpm install
pnpm dev:react      # React playground on http://localhost:5174
pnpm dev:angular    # Angular playground on http://localhost:4300
```

Both reload on every change, including changes to the shared styles. Add `?theme=dark` and/or
`?density=comfortable` to the address to switch the theme. After installing a new package, restart them.

## Before you open a pull request

CI runs all of this on every pull request; running it locally first saves a round trip.

```sh
pnpm format         # format everything with Prettier
pnpm lint           # ESLint
pnpm build          # build the packages
pnpm test           # unit and component tests of the packages
pnpm test:parity    # Angular and React must look and behave the same
pnpm test:baselines # nothing looks different from the approved screenshots (needs Docker)
pnpm test:packages  # the packed packages install and build in a small Angular and React app
pnpm build:storybook && pnpm test:a11y   # every story and open overlay passes axe (WCAG 2.1 AA), light and dark
```

`build:storybook` gives Node 8 GB of memory: with less it can run out.

**The approved screenshots** (`tests/parity/baselines/`) catch what the parity tests cannot: a change that is the same
in both frameworks. Did you change the look on purpose? Run `pnpm test:baselines --update-snapshots` and look at the
new images in your pull request. They are made in Playwright's Docker image, so they are the same on every computer.

**Firefox and WebKit** run the behaviour tests every night (workflow "Firefox and WebKit"). For a change in focus or
dragging, run them yourself: `pnpm test:browsers`.

When a parity test fails, open `tests/parity/playwright-report/index.html`: it shows the React screenshot,
the Angular screenshot and a diff. In CI, the same report is attached to the run as `parity-report`. A failing accessibility test names the rule, the
element and, for contrast, both colours. A colour fix goes in `packages/styles/src/contrast.css`, never in
`tokens.css`, which has the design's own values.

A pull request that changes a package (anything users of `@frankframework/ui-*` would notice) also needs a
changeset: run `pnpm changeset`, choose patch, minor or major and write a line for the changelog. Docs, tests and
the showcase need none.

## Releasing

All three packages share one version and are released together.

1. Pull requests add changesets (above).
2. On master, when CI passes, the Release workflow keeps a **"Version packages"** pull request open: it raises the version and
   writes the changelogs from the changesets.
3. Merging that pull request publishes to npm (with provenance) and makes a GitHub release.

During the pilot the repository is in pre-release mode: versions look like `0.1.0-next.2` and go out under the
`next` tag (`npm install @frankframework/ui-react@next`). To leave it, for the first stable version: run
`pnpm changeset pre exit` in a pull request; the next "Version packages" pull request then makes `0.1.0`.

The workflow does this in separate jobs, so that no job that runs our dependencies can publish: one makes the pull request,
one builds and packs, one only publishes the packed files, and one makes the tags and releases. After `pnpm build`,
`node scripts/publish.mjs pack release` shows what would be published (in `release/`), without publishing.

npm trusts this repository's `release.yml` (trusted publishing), so there is no npm token. Do not rename that file.

New versions of dependencies wait 5 days (`minimumReleaseAge` in `pnpm-workspace.yaml`). For an urgent fix, list the package
in `minimumReleaseAgeExclude` there.

The bot user opens the "Version packages" pull request with the secret `FRANKFRAMEWORK_BOT_PAT` (read and write on
contents and pull requests), so CI runs on it. Has the token expired? Then the release step fails: make a new one and
replace the secret.

## Upgrading React Aria, Angular Aria or the CDK

Angular copies some of React Aria's behaviour (number field, slider, tag group, tabs, toolbar, see
[ADR 0003](docs/adr/0003-interaction-behaviour.md)), so an upgrade can change React only. For every such upgrade:

1. Read the release notes for the components named above and for focus, overlays and dates.
2. Run `pnpm test:parity` and `pnpm test:browsers`. A difference means: decide which behaviour is right, and make
   both do it.
3. Try the number field, slider, tag group and date picker with a screen reader when the notes mention them: tests do
   not hear announcements.

## Where things live

| Path                                | What                                                                                                                                                       |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `design-system/`                    | The design, exported from Penpot. Start at `design-system/README.md`                                                                                       |
| `packages/styles/src/components/`   | One style recipe per component, shared by both frameworks                                                                                                  |
| `packages/styles/src/theme.css`     | Tailwind theme: maps names like `bg-surface` to the tokens. Apps import it through `tailwind.css` or `tailwind-additive.css`                               |
| `packages/styles/src/density.css`   | Everything that differs between compact and comfortable                                                                                                    |
| `packages/styles/src/tokens.css`    | The design's tokens, prefixed with `--ff-`. A token changes in Penpot? Change it here and in `design-system/tokens.css`                                    |
| `packages/angular/src/<component>/` | Angular component                                                                                                                                          |
| `packages/react/src/<component>/`   | React component                                                                                                                                            |
| `apps/playground-*`                 | The same page in both frameworks, used by the parity tests                                                                                                 |
| `tests/parity/`                     | Playwright: `visual.spec.ts` (same look), `behaviour/` (one file per component), `composition.spec.ts` (components inside each other), `baselines.spec.ts` |
| `packages/*/test/`                  | Unit and component tests, on the built packages                                                                                                            |
| `tests/consumer/`                   | The small apps that `pnpm test:packages` installs the packages in                                                                                          |
| `apps/storybook-*`                  | The showcase: a Storybook per framework, composed into one site. The docs pages are in `storybook-react`                                                   |
| `apps/storybook-shared/`            | The story catalogue both Storybooks follow, and the shared controls                                                                                        |

## Adding a component

Work through these in order. Use Button and Select as examples.

1. **Read the spec** in `design-system/components/<name>.md`. Missing or unclear? Extrapolate from similar
   components and show it at WUIDS, or design it in Penpot first.
2. **Recipe** in `packages/styles/src/components/<name>.ts`, exported from `packages/styles/src/internal.ts`.
   (`index.ts` is the public API for apps: only add what an app needs.)
   - Import `tv` from `../tv.js`, never from `tailwind-variants` directly.
   - All classes live here. Interaction state (open, active, selected, …) is passed in as a variant, because
     Angular Aria and React Aria name their states differently.
   - Use theme names only (`bg-surface`, `h-control-md`, `px-inset-md`, `text-body`), no raw colours or pixel
     values. A new theme name goes in `theme.css` _and_ in `themeNames` in `tv.ts`; `pnpm test` checks this.
   - Sizes that should grow in comfortable density come from `density.css`.
3. **Angular** in `packages/angular/src/<name>/`, exported from `public-api.ts`.
   - Class `Ff<Name>`, selector `ff-<name>`. Wraps a native element? Use an attribute selector
     (`button[ff-button]`) so the native element keeps its behaviour.
   - Signal inputs (`input()`, `model()`). Form controls implement `ControlValueAccessor`.
   - Behaviour and accessibility from Angular Aria or the CDK.
4. **React** in `packages/react/src/<name>/`, exported from `index.ts`.
   - Component `<Name>`. Behaviour from React Aria Components. Hooks or context? Start the file with `'use client'`.
5. **Same DOM structure in both**, so the same classes land on the same elements.
6. **Playground**: add a section to both `apps/playground-angular/src/app/app.html` and
   `apps/playground-react/src/App.tsx`, with a heading, a short description and every variant and state.
   Keep the two pages identical.
7. **Parity tests**: add the section to `sections` in `tests/parity/helpers.ts` for the screenshots, and put keyboard
   tests for anything interactive in `tests/parity/behaviour/<name>.spec.ts`. Can it hold, or sit in, another
   component? Add that to `composition.spec.ts`. Say in a test what is right, not only that both do the same.
8. **Stories** in `apps/storybook-react/src/stories/` and `apps/storybook-angular/src/stories/`: add the
   component to the catalogue in `apps/storybook-shared/README.md` and write the same stories in both.
   `pnpm build:storybook` fails when the two lists differ.

## Rules

- **Icons**: Lucide's own components, sized with `size-icon-sm|md|lg`, decorative ones `aria-hidden`; no wrapper
  ([ADR 0002](docs/adr/0002-icons-and-fonts.md)). Use the names from `design-system/icons.md`.
- **Native attributes** (`id`, `data-*`, `aria-*`, `className`): every React component passes them on to its outer
  element, or for a form control to where React Aria puts them. `test/components.test.mjs` checks this. In Angular they
  land on the host by themselves.
- **No text in a component** that a user sees or hears: add it to `messages.ts` in the styles package, so apps can
  translate it.
- **Prop names**: `variant` for the visual kind, `size` for `sm` / `md` / `lg`. `onChange` gives the value; the rest is in
  [ADR 0004](docs/adr/0004-api-rules.md).
- **The app's class wins.** React: `styles.root({ class: className })`. Angular: the `class` input with `mergeClasses`, as
  in any component; `test/classes.test.mjs` fails when a component has no such input.
- **No browser globals at import or construction time** (`window`, `document`), so server rendering stays possible.
- **Never set a font size on `html`**: Tailwind sizes are in rem and would all shrink.
- **Readable over clever**: someone should be able to change a colour or a padding without reading the whole file.

## Things that are easy to get wrong

- **Angular: one component per element.** `<button ff-button>` is already a component, so anything else that
  sits on a button (a menu trigger, a tooltip) must be a directive. A component also replaces the element's
  content with its template, which is why `input[ff-input]` and `textarea[ff-textarea]` are directives too.
- **Angular: an element that renders elsewhere takes no room.** `<ff-modal>` renders its dialog in an
  overlay; give such a host `class: 'hidden'`, or it becomes an empty flex item with a gap around it.
- **When the libraries differ, pick one behaviour and make both do it**, then add a parity test. The
  choices so far are in [ADR 0003](docs/adr/0003-interaction-behaviour.md); add new ones there.
- **Angular renders a moment after an event** (zoneless); React renders keyboard events at once. When the next
  key press depends on the new state (a quick Tab after an arrow key), call `detectChanges()` after the change,
  as `FfTabs` does. The parity tests press keys fast enough to catch this.
- **Keyboard focus in menus:** style `data-focus-visible`, not `:focus-visible` (see ADR 0003).
- **Shared data goes in the styles package**, next to the recipes: the statuses, toast durations, meter
  levels. Then both frameworks read the same values.
- **Parity screenshots of overlays:** the CDK keeps half pixels, React Aria rounds. Before opening an
  overlay in a test, call `fitWindowToPage` (no scrolling) and `alignToWholePixel` on the trigger.
- **Values without a design** (extrapolated): say so in a comment, and add them to the WUIDS list
  ([#35](https://github.com/frankframework/ui/issues/35)) so the design team can confirm them.

## What we learned

Mistakes that were in the library, in both frameworks or for a long time, because no test could see them.

**Tests**

- **Parity proves equal, not right.** About 20 kinds of controls had no focus ring, in both frameworks, and every parity
  test passed. Also write down what is right: "has an outline of 2px", "keeps the value".
- **Write the failing test first** for a bug, and see it fail. A test that searches for something and finds nothing to
  check also passes: assert that it found some.
- **Every form control goes through the contract test** (`forms.test.mjs`, `form-contract.test.mjs`): it shows, changes,
  disables, resets and submits its value. Both read the exports, so a new control that is not in them fails.

**Styles**

- **`outline-none` turns off `focus-visible:outline-2` on the same element** in Tailwind 4 (it sets
  `--tw-outline-style`). Leave it out where a ring is set.
- **A state selector on a group also matches what is inside it.** A label turned grey because one button in the field was
  disabled. Name the element: `input:disabled`, not `:disabled`.
- **Do not share a colour name between a filled background and an icon.** They need a different contrast.
- A target is at least 24 by 24 px; `after:absolute after:-inset-1` makes it larger without moving anything.

**State**

- **Never change a value the user did not touch.** A stored date outside the limits was emptied by showing it. Show the
  problem and keep the value.
- **Compute, do not store.** Whether a date is wrong follows from its text and the limits; kept apart it goes out of date
  when the limits change.
- **Remember ids, not indexes,** for anything that lives longer than one render: the row being edited, the item being
  dragged, the active command. The list changes in the meantime.

**Angular**

- **`writeValue` must not call `onChange`,** and must not make the form dirty.
- **Close overlays in `onDestroy`.** The CDK keeps a dialog open, and the page inert, when the component that opened it
  goes away.
- **An Angular Aria listbox reports `[]`** when the chosen option is chosen again, and also when a filter hides it. Look at
  which of the two it is.
- **Plain fields that a subscription changes do not render** without zones. Use signals.
- Call `onValidatorChange` only when the result differs: each call emits `valueChanges`.
- **The app may refuse a change.** After `onChange`, put the native input back to the value the app holds. (React does that
  itself for a controlled input.)
- Ids from app data go through `domId()`: a space in an id breaks `aria-controls`.

**React**

- **`{...props}` comes first, then what the component needs,** and handlers of both run. The other way around, an app
  removes the role or the state by accident.
- **Events from a portal bubble through the React tree.** A context menu in a dialog also reached the menu around it. Check
  that `event.target` is inside the element.
- **An `IntersectionObserver` only reports changes.** After a short page the end is still in view and nothing happens; make
  a new observer after each load.
- A value the app may or may not hold: `useControlled`, not a new copy of it.
- **Rows of a data grid render only when they change** (a test counts them). Do not pass a new function or object to a row on
  every render.
- **The first component costs an app about 29 KB gzipped:** nearly all of it is `tailwind-variants` with the class merger,
  once per app. That is what lets the app's classes win. Another merger would have to know our theme names too (`tv.ts`).

## Commits and pull requests

- Keep commits focused, with a short message that says what changed and why.
- Mention the issue in the pull request (`Part of #12`, or `Closes #12` when it is fully done).
- Dependency updates come from Renovate, grouped per week; see `.github/renovate.json`.
