# Frank!Framework UI

![Frank!Framework: Angular and React components](docs/assets/banner.svg)

The component library for Frank!Framework web apps, for Angular and React.

Both frameworks have their own native components, with the same names, options, look and keyboard behaviour. They share
one style layer: design tokens, a Tailwind CSS 4 theme and a style recipe per component.

- [Showcase](https://frankframework.github.io/ui/): every component in every variant and state, in both frameworks
- [Moving an app to the library](docs/migrating.md), and which versions are supported
- [Contributing](CONTRIBUTING.md)

## Packages

| Package                                          | Contents                                                                     |
| ------------------------------------------------ | ---------------------------------------------------------------------------- |
| [`@frankframework/ui-angular`](packages/angular) | Angular components                                                           |
| [`@frankframework/ui-react`](packages/react)     | React components                                                             |
| [`@frankframework/ui-styles`](packages/styles)   | Tokens, Tailwind theme and style recipes; installed along with the other two |

## Getting started

### Install

During the pilot there are only pre-releases, hence `@next`.

```sh
npm install @frankframework/ui-angular@next    # Angular
npm install @frankframework/ui-react@next      # React
```

### Add the styles

With Tailwind 4 (recommended), in the app's global stylesheet:

```css
@import '@frankframework/ui-styles/fonts.css'; /* Inter, JetBrains Mono, Poppins */
@import 'tailwindcss';
@import '@frankframework/ui-styles/tailwind.css'; /* tokens, theme and the components' classes */
```

Your app can then use the same theme names as the components (`bg-surface`, `text-muted`, `px-inset-md`).

`tailwind.css` replaces Tailwind's default colours, radii, shadows and font sizes: `bg-blue-500` and `text-sm` stop
working, so that an app keeps to the design. An existing app that uses them imports `tailwind-additive.css` instead,
until they are gone ([migration guide](docs/migrating.md)).

Without Tailwind, import `@frankframework/ui-styles/ui.css` (precompiled) and `fonts.css`. It includes Tailwind's reset
of the browser's default styles (margins, headings, lists), which the components need.

### Use a component

Angular:

```html
<button ff-button>Save</button>
```

React:

```tsx
import { Button } from '@frankframework/ui-react';

<Button>Save</Button>;
```

The package READMEs have more: forms, toasts, theming and translating the components' own texts
([Angular](packages/angular/README.md), [React](packages/react/README.md)).

### Theme and density

Set both on `<html>`. Both are optional.

```html
<html data-theme="light" data-density="compact"></html>
```

| Attribute      | Values                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| `data-theme`   | `light` or `dark`                                                                                             |
| `data-density` | `compact` for apps used all day, `comfortable` for docs and landing pages (larger controls, Poppins headings) |

To follow the OS's dark mode and remember what the user picks, use `FfTheme` (Angular) or `useTheme()` (React), and put
`themeScript` in the page's `<head>` so a dark page does not flash light while loading. See the showcase's Theming page.

## Accessibility

axe checks every story and open overlay against the WCAG 2.1 AA rules it can test. Our own tests cover the keyboard, focus
and border contrast. People with a screen reader have not audited the library yet. How the components behave:
[ADR 0003](docs/adr/0003-interaction-behaviour.md).

## Development

Requires Node 24 and pnpm 10.

```sh
pnpm install
pnpm dev:react        # playground on http://localhost:5174
pnpm dev:angular      # playground on http://localhost:4300
pnpm dev:storybook    # showcase on http://localhost:6006
```

[CONTRIBUTING.md](CONTRIBUTING.md) covers the tests, adding a component and releasing. Background:
[why the library is built this way](docs/adr/0001-multi-framework-architecture.md) and the
[design reference](design-system/README.md).

## Licence

[Apache License 2.0](LICENSE)
