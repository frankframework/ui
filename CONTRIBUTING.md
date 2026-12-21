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
pnpm test           # unit tests of the styles package
pnpm test:parity    # Angular and React must look and behave the same
pnpm build:storybook && pnpm test:a11y   # every story passes axe (WCAG 2.1 AA), light and dark
```

When a parity test fails, open `tests/parity/playwright-report/index.html`: it shows the React screenshot,
the Angular screenshot and a diff. In CI, the same report is attached to the run as `parity-report`. A failing accessibility test names the rule, the
element and, for contrast, both colours. A colour fix goes in `packages/styles/src/contrast.css`, never in the
generated `tokens.css`.

A pull request that changes a package (anything users of `@frankframework/ui-*` would notice) also needs a
changeset: run `pnpm changeset`, choose patch, minor or major and write a line for the changelog. Docs, tests and
the showcase need none.

## Releasing

All three packages share one version and are released together.

1. Pull requests add changesets (above).
2. On master, the Release workflow keeps a **"Version packages"** pull request open: it raises the version and
   writes the changelogs from the changesets.
3. Merging that pull request publishes to npm (with provenance) and makes a GitHub release.

During the pilot the repository is in pre-release mode: versions look like `0.1.0-next.2` and go out under the
`next` tag (`npm install @frankframework/ui-react@next`). To leave it, for the first stable version: run
`pnpm changeset pre exit` in a pull request; the next "Version packages" pull request then makes `0.1.0`.

`node scripts/publish.mjs --dry-run` shows what would be published, without publishing.

## Where things live

| Path                                | What                                                                                                             |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `design-system/`                    | The design, exported from Penpot. Start at `design-system/README.md`                                             |
| `packages/styles/src/components/`   | One style recipe per component, shared by both frameworks                                                        |
| `packages/styles/src/tailwind.css`  | Tailwind theme: maps names like `bg-surface` to the tokens                                                       |
| `packages/styles/src/density.css`   | Everything that differs between compact and comfortable                                                          |
| `packages/styles/src/tokens.css`    | Generated from `design-system/tokens.css` (`pnpm --filter @frankframework/ui-styles tokens`), never edit by hand |
| `packages/angular/src/<component>/` | Angular component                                                                                                |
| `packages/react/src/<component>/`   | React component                                                                                                  |
| `apps/playground-*`                 | The same page in both frameworks, used by the parity tests                                                       |
| `tests/parity/`                     | Playwright tests that compare the playgrounds                                                                    |
| `apps/storybook-*`                  | The showcase: a Storybook per framework, composed into one site. The docs pages are in `storybook-react`         |
| `apps/storybook-shared/`            | The story catalogue both Storybooks follow, and the shared controls                                              |

## Adding a component

Work through these in order. Use Button and Select as examples.

1. **Read the spec** in `design-system/components/<name>.md`. Missing or unclear? Extrapolate from similar
   components and show it at WUIDS, or design it in Penpot first.
2. **Recipe** in `packages/styles/src/components/<name>.ts`, exported from `packages/styles/src/index.ts`.
   - Import `tv` from `../tv.js`, never from `tailwind-variants` directly.
   - All classes live here. Interaction state (open, active, selected, …) is passed in as a variant, because
     Angular Aria and React Aria name their states differently.
   - Use theme names only (`bg-surface`, `h-control-md`, `px-inset-md`, `text-body`), no raw colours or pixel
     values. A new theme name goes in `tailwind.css` _and_ in `themeNames` in `tv.ts`; `pnpm test` checks this.
   - Sizes that should grow in comfortable density come from `density.css`.
3. **Angular** in `packages/angular/src/<name>/`, exported from `public-api.ts`.
   - Class `Ff<Name>`, selector `ff-<name>`. Wraps a native element? Use an attribute selector
     (`button[ff-button]`) so the native element keeps its behaviour.
   - Signal inputs (`input()`, `model()`). Form controls implement `ControlValueAccessor`.
   - Behaviour and accessibility from Angular Aria or the CDK.
4. **React** in `packages/react/src/<name>/`, exported from `index.ts`.
   - Component `<Name>`, native props passed through. Behaviour from React Aria Components.
5. **Same DOM structure in both**, so the same classes land on the same elements.
6. **Playground**: add a section to both `apps/playground-angular/src/app/app.html` and
   `apps/playground-react/src/App.tsx`, with a heading, a short description and every variant and state.
   Keep the two pages identical.
7. **Parity tests** in `tests/parity/parity.spec.ts`: screenshots per theme and density, plus keyboard tests
   for anything interactive, run against both frameworks.
8. **Stories** in `apps/storybook-react/src/stories/` and `apps/storybook-angular/src/stories/`: add the
   component to the catalogue in `apps/storybook-shared/README.md` and write the same stories in both.
   `pnpm build:storybook` fails when the two lists differ.

## Rules

- **Icons**: Lucide's own components, sized with `size-icon-sm|md|lg`, decorative ones `aria-hidden`; no wrapper
  ([ADR 0002](docs/adr/0002-icons-and-fonts.md)). Use the names from `design-system/icons.md`.
- **Prop names**: `variant` for the visual kind, `size` for `sm` / `md` / `lg`.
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

## Commits and pull requests

- Keep commits focused, with a short message that says what changed and why.
- Mention the issue in the pull request (`Part of #12`, or `Closes #12` when it is fully done).
- Dependency updates come from Renovate, grouped per week; see `.github/renovate.json`.
