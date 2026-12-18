# ui-components

The Frank component library, for Angular and React. One design, two native implementations, identical
styling. How and why: [docs/adr/0001-multi-framework-architecture.md](docs/adr/0001-multi-framework-architecture.md).

| Package                                           | Contents                                                                           |
| ------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `packages/styles` (`@frankframework/ui-styles`)   | Tokens, Tailwind theme and a style recipe per component, shared by both frameworks |
| `packages/angular` (`@frankframework/ui-angular`) | Angular components                                                                 |
| `packages/react` (`@frankframework/ui-react`)     | React components                                                                   |

Design reference: [design-system/README.md](design-system/README.md).

## Working on it

Requires Node 24 and pnpm 10.

```sh
pnpm install
pnpm dev:react      # playground on http://localhost:5174, reloads on every change
pnpm dev:angular    # playground on http://localhost:4300, reloads on every change
pnpm test           # unit tests of the styles package
pnpm test:parity    # compares Angular and React screenshots and keyboard behaviour
pnpm build          # builds all packages
```

In the playgrounds, `?theme=dark` and `?density=comfortable` switch the theme (combine with `&`).

Changing how a component looks: edit its recipe in `packages/styles/src/components/`. Both frameworks pick it up.
Changing compact or comfortable sizes: edit `packages/styles/src/density.css`.

Adding or changing a component: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[Apache License 2.0](LICENSE)
