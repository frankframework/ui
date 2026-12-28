# CLAUDE.md

## Design system

The design reference (tokens, component specs, icons, design decisions) is exported from Penpot to `design-system/`.
Start at `design-system/README.md` and read only the files you need. Use the Penpot MCP only for visual checks or when the export may be out of date.

## Working on the code

[CONTRIBUTING.md](CONTRIBUTING.md) is leading: where things live, how to add a component, the rules, and what we learned
from earlier bugs. Read "Rules", "Things that are easy to get wrong" and "What we learned" before changing a component.
Why things are as they are: `docs/adr/` (0003 behaviour, 0004 names of options).

Before you change something:

- **Every component exists twice.** Change `packages/angular` and `packages/react` together, with the same DOM. Classes go
  in the recipe in `packages/styles`, logic without a framework in a model next to it, texts in `messages.ts`.
- **Look for the shared piece first:** `useControlled`, `FormControlBase`, `RadioValue`, `useFieldControlProps`, `domId`,
  `mergeClasses`, `gridRowId`, `placeItem`, the `text-field` recipe. Two copies that must stay equal become one.
- **Do not guess a design value.** Not in `design-system/`? Say "extrapolated (#35)" in a comment.
- **`packages/styles/src/tokens.css` has the design's values**, the same as `design-system/tokens.css`: change both together,
  and only when the design changes. A contrast fix goes in `contrast.css`.
- **Never edit** a file in `.changeset/pre/` that is already released.

Before you say it is done:

- A test that failed before the change and says what is right, not only that both frameworks do the same.
- `pnpm format && pnpm lint && pnpm test && pnpm typecheck`, and `pnpm test:parity` when anything visible or interactive changed.
- `pnpm build:storybook && pnpm test:a11y` when a story, a colour or a role changed.
- A changeset (`.changeset/<name>.md`), and a line in `docs/migrating.md` for a breaking change.
- Changed on purpose how something looks? Say that the baselines need `pnpm test:baselines --update-snapshots` (Docker).

The tests of the packages run on `dist`: build first, or you test the old code. Run one Playwright suite at a time.
