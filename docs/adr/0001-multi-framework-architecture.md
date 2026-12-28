# ADR 0001: One design, two frameworks

- **Status:** accepted
- **Date:** 2026-12-18
- **Issue:** #5 (research spike)

## Context

The library serves Angular apps (FC! Portal) and React apps (FF! Flow). Components must look and behave
the same in both, be styled with Tailwind, and stay simple enough that a developer can change a detail
without learning a build system.

We compared two approaches by building them:

- **A. Shared styles, native components.** One package holds the tokens, the Tailwind theme and a style
  "recipe" per component. Each framework gets thin native components that use that recipe. Behaviour and
  accessibility come from a headless library: Angular Aria + CDK and React Aria Components.
- **B. Web components.** Components are written once in Lit and used from both frameworks.

Compile-to-both tools (Mitosis and similar) were not prototyped: they add a third language that every
developer would have to learn, which works against "easy to change a detail".

## What was built

| Path                | What                                                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `packages/styles`   | `@frankframework/ui-styles`: tokens (`--ff-*`), Tailwind theme, recipes, precompiled `ui.css`                     |
| `packages/angular`  | `@frankframework/ui-angular`: `ff-button`, `ff-select`                                                            |
| `packages/react`    | `@frankframework/ui-react`: `Button`, `Select`                                                                    |
| `apps/playground-*` | The same page in both frameworks, light and dark (`?theme=dark`)                                                  |
| `tests/parity`      | Playwright: screenshots of both playgrounds compared pixel by pixel, and the same keyboard tests run against both |
| `spikes/lit-button` | Option B: the Button as a Lit web component. Removed after this ADR was accepted; see the git history             |

Button and Select were chosen because together they cover the hard parts: variants, states, an overlay,
keyboard navigation, and Angular forms.

## Results

**Option A:** Button and Select are pixel-identical in Angular and React, in light and dark, closed and open.
The Select passes the same keyboard tests in both (open, arrows, select, Escape, skip disabled options,
disabled select). All 12 parity tests pass.

**Option B:** the Lit Button is pixel-identical to the React Button too, but only after working around
the shadow DOM:

- Tailwind classes do not cross the shadow boundary. Every component type needs its own copy of
  preflight, the theme and the utilities: about 20 KB, shared through `adoptedStyleSheets`. Tokens (CSS
  variables) do cross it, so theming itself works.
- A submit button inside a shadow root does not submit the form around it. This needs `ElementInternals`
  plus a manual `requestSubmit()`, and even then pressing Enter in a form with several fields no longer
  submits it (tested).
- Consumers cannot add a class to the inner element; only `::part()` styling remains.
- Angular needs `CUSTOM_ELEMENTS_SCHEMA`, which switches off template type checking for these elements,
  and every form control needs an extra `ControlValueAccessor` wrapper anyway.
- There is no headless accessibility library for Lit at the level of Angular Aria or React Aria. We would
  write combobox, listbox, dialog and focus handling ourselves, for every complex component.

## Decision

**Option A.** Shared styles in `@frankframework/ui-styles`, native components in `@frankframework/ui-angular`
and `@frankframework/ui-react`, behaviour from Angular Aria + CDK and React Aria Components.

Why: it gives identical visuals, which was the hard requirement, and accessible behaviour that we don't
have to build ourselves. Developers work with native components they already know. Each component is
written twice, but each copy is small: it wires a headless library to the shared recipe. The parity tests
catch any drift between the two copies.

## Rules for new components

1. **All styling lives in the recipe** (`packages/styles/src/components/<name>.ts`). Framework components
   contain no Tailwind classes of their own. Interaction state (open, active, selected, disabled) is passed
   to the recipe as variants, so both frameworks render the same classes.
2. **The same DOM structure in both frameworks**, so the same classes land on the same elements.
3. **A playground section and parity tests per component**: screenshots per theme, plus keyboard tests that
   run against both frameworks.
4. **Recipes use the `tv` from `packages/styles/src/tv.ts`**, never the one from `tailwind-variants`
   directly (see findings).
5. **Prop names:** `variant` for the visual kind (no clash with the native `type`), `size` for `sm`/`md`/`lg`.
6. **Angular:** classes are named `Ff<Name>`, selectors start with `ff-`. Components that wrap a native
   element use an attribute selector (`button[ff-button]`) so the native element and its behaviour stay.
   Form controls implement `ControlValueAccessor`; re-evaluate Signal Forms once they are stable.
7. **SSR-safe code:** no `window`/`document` access at import or construction time. It costs nothing now
   and keeps server rendering possible later.

## Findings

Problems hit during the spike, and what was done about them:

- **The class merger silently dropped our classes.** `tailwind-variants` removes conflicting classes, but
  only knows Tailwind's default names: it read `text-body-strong` as a colour and dropped it next to
  `text-on-action`. Buttons rendered at weight 400 instead of 600 in _both_ frameworks, so the parity test
  could not notice. Fix: a configured `tv` that knows our theme names, plus a unit test (`pnpm test`) that
  fails when `tailwind.css` gets a name the merger doesn't know.
- **Never set the font size on `html`.** Tailwind sizes are in rem. Setting `html { font-size: 13px }` made
  every size 19% too small (a 36px option became 29.25px). The body text size now goes on `body`.
- **Angular Aria 22.3 details** (written down in the Select component):
  - `readonly` on a non-input combobox stops it from opening; leave it off.
  - `selectionMode="explicit"` is needed, otherwise arrow keys select and close.
  - Reading `#option.active()` / `selected()` in a `[class]` binding throws NG0950, because Angular evaluates
    it before the option's inputs are set. The state is derived in the component instead.
- **Sub-pixel positions.** React Aria rounds a popover's position to whole pixels, the CDK does not. On a
  trigger at a fractional position the popups differ by less than 1px: invisible, but enough to change
  anti-aliasing. The playgrounds keep the layout on whole pixels; this is not something to fix in the
  components.
- **Icons:** `lucide-angular` only supports Angular up to 21. Its successor is `@lucide/angular`.
- **tsc output needs file extensions.** Imports inside packages are written with `.js`, otherwise the built
  packages only work through a bundler.
- **Angular dev server and workspace packages.** The dev server bundles a linked workspace package from
  source and then cannot resolve that package's own dependencies. `tailwind-variants` is hoisted in
  `.npmrc`, and the styles package is used from its build output (`pnpm build:styles`, which the root
  scripts run first).

## Other choices made

- **Three packages, not four.** Tokens live inside `@frankframework/ui-styles` (`tokens.css`); a separate
  tokens package would only add release overhead.
- **Tokens are prefixed `--ff-`** so they cannot clash with Tailwind's or an app's variables. The Tailwind
  theme uses per-property namespaces (`--background-color-*`, `--text-color-*`, `--border-color-*`), so
  `bg-surface` and `text-primary` exist, but meaningless combinations like `text-surface` do not.
- **Apps without Tailwind** can import the precompiled `@frankframework/ui-styles/ui.css` (68 KB, 12.5 KB
  gzipped with all components; it was 21 KB when this was decided). Apps with Tailwind import `tailwind.css` and only get the classes they use.
- **pnpm workspaces only**, no Nx or Turborepo. Reconsider when builds become slow.
- **Density** (decided after this ADR): two densities next to light/dark, set with `data-density`:
  `compact` (default, apps for power users) and `comfortable` (docs and landing pages). All values that
  differ live in `packages/styles/src/density.css`; components only use theme names such as
  `h-control-md` and `px-inset-md`.

## Consequences

- Every component exists twice. A behaviour change must be made in both; the parity tests show where they
  differ.
- We depend on two headless libraries that evolve separately. Angular Aria is young (see findings); keep it
  pinned and test upgrades with the parity tests.
- The next steps are #11 (the package setup, which this PoC already follows) and then component work per
  epic.
