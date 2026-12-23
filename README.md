<div align="center">

<a href="https://frankframework.github.io/ui/">
  <img src="docs/assets/banner.svg" alt="Frank!Framework UI: one design, two native implementations, for Angular and React" width="100%" />
</a>

<br />

[![Angular](https://img.shields.io/badge/Angular-native-DD0031?style=for-the-badge&logo=angular&logoColor=white)](packages/angular)
[![React](https://img.shields.io/badge/React-native-149ECA?style=for-the-badge&logo=react&logoColor=white)](packages/react)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind-4-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)](packages/styles)
[![Storybook](https://img.shields.io/badge/Showcase-Storybook-FF4785?style=for-the-badge&logo=storybook&logoColor=white)](https://frankframework.github.io/ui/)

[![npm](https://img.shields.io/npm/v/@frankframework/ui-react/next?label=npm%20%40next&color=FDC300&labelColor=000&style=flat-square)](https://www.npmjs.com/package/@frankframework/ui-react)
[![Accessibility checks: axe](https://img.shields.io/badge/a11y-checked%20with%20axe-4F46E5?style=flat-square&labelColor=000)](docs/adr/0003-interaction-behaviour.md)
[![Licence](https://img.shields.io/badge/licence-Apache%202.0-FDC300?style=flat-square&labelColor=000)](LICENSE)
[![Node 24](https://img.shields.io/badge/node-24-4F46E5?style=flat-square&labelColor=000)](package.json)

### 🎨 One design · ⚡ two frameworks · 🎯 identical pixels

**[🚀 Open the showcase](https://frankframework.github.io/ui/)** &nbsp;•&nbsp;
**[📦 Get started](#-get-started)** &nbsp;•&nbsp;
**[🧩 Components](#-components)** &nbsp;•&nbsp;
**[🛠️ Contribute](#%EF%B8%8F-working-on-it)**

</div>

---

## ✨ Why Frank!Framework UI?

<table>
<tr>
<td width="33%" valign="top">

### 🔁 Two native implementations

Real Angular components and real React components. No wrappers, no web-component bridge.
Same names, same options, same keyboard behaviour.

</td>
<td width="33%" valign="top">

### 🎨 One shared style layer

Tokens, a Tailwind 4 theme and one style recipe per component. Change a recipe and both frameworks update.

</td>
<td width="33%" valign="top">

### 🧪 Parity is tested

Screenshot and keyboard parity tests compare Angular and React. axe checks every story and
open overlay against the WCAG 2.1 AA rules it can test; own tests cover the keyboard, focus and border contrast.
No audit by people with a screen reader yet.

</td>
</tr>
<tr>
<td valign="top">

### 🌗 Light & dark

Follows the OS, remembers what the user picks and doesn't flash light while a dark page loads.

</td>
<td valign="top">

### 📏 Two densities

`compact` for apps people use all day, `comfortable` for docs and landing pages.

</td>
<td valign="top">

### 🧩 70+ components

From buttons to a data grid, command palette and a complete app shell.

</td>
</tr>
</table>

> [!TIP]
> How and why it's built this way: [ADR 0001 · Multi-framework architecture](docs/adr/0001-multi-framework-architecture.md).
> Design reference: [design-system/README.md](design-system/README.md).

## 📦 Packages

| Package                                             | What's inside                                                                      |
| --------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 🎨 [`@frankframework/ui-styles`](packages/styles)   | Tokens, Tailwind theme and a style recipe per component, shared by both frameworks |
| 🅰️ [`@frankframework/ui-angular`](packages/angular) | Angular components                                                                 |
| ⚛️ [`@frankframework/ui-react`](packages/react)     | React components                                                                   |

## 🚀 Get started

### 1️⃣ Install

Install the package for your framework. It brings the shared styles along.

> [!NOTE]
> During the pilot there are only pre-releases, hence `@next`.

```sh
npm install @frankframework/ui-angular@next    # Angular
npm install @frankframework/ui-react@next      # React
```

### 2️⃣ Add the styles

With Tailwind 4 (recommended), in the app's global stylesheet:

```css
@import '@frankframework/ui-styles/fonts.css'; /* Inter, JetBrains Mono, Poppins */
@import 'tailwindcss';
@import '@frankframework/ui-styles/tailwind.css'; /* tokens, theme and the components' classes */
```

> [!IMPORTANT]
> `tailwind.css` replaces Tailwind's default colours, radii, shadows and font sizes: `bg-blue-500` and `text-sm` stop
> working, so that an app keeps to the design. An existing app that uses them imports `tailwind-additive.css` instead,
> until they are gone ([migration guide](docs/migrating.md)).

Your app can then use the same theme names as the components (`bg-surface`, `text-muted`, `px-inset-md` …).

<details>
<summary><b>Not using Tailwind?</b></summary>

<br />

Import `@frankframework/ui-styles/ui.css` (precompiled) and `fonts.css` instead. It includes Tailwind's reset of the
browser's default styles (margins, headings, lists), which the components need.

</details>

### 3️⃣ Pick a theme and density _(optional)_

Set both on `<html>`. Both have defaults.

```html
<html data-theme="light" data-density="compact"></html>
```

| Attribute      | Values                                                                                                               |
| -------------- | -------------------------------------------------------------------------------------------------------------------- |
| `data-theme`   | ☀️ `light` · 🌙 `dark`                                                                                               |
| `data-density` | 🗜️ `compact` for apps used all day · 🛋️ `comfortable` for docs and landing pages (larger controls, Poppins headings) |

To follow the OS's dark mode and remember what the user picks, use `FfTheme` (Angular) or `useTheme()` (React),
and put `themeScript` in the page's `<head>` so a dark page does not flash light while loading. See the
showcase's Theming page.

Is your app not in English? The components' own texts can be translated: [Angular](packages/angular/README.md#texts-in-another-language) · [React](packages/react/README.md#texts-in-another-language).

### 4️⃣ Set up toasts _(if you use them)_

Do this once, at the root.

<table>
<tr><th>🅰️ Angular</th><th>⚛️ React</th></tr>
<tr>
<td>

```html
<ff-toaster />
```

```ts
inject(FfToasts).show({ title: 'Saved' });
```

</td>
<td>

```tsx
<ToastProvider>{app}</ToastProvider>
```

```ts
useToast().show({ title: 'Saved' });
```

</td>
</tr>
</table>

### 5️⃣ Use components

Every component has the same name and options in both frameworks: `FfButton` / `<button ff-button>` in Angular is
`Button` in React. Each file starts with a usage example.

Moving an existing app, and which versions are supported: [Moving an app to the library](docs/migrating.md).

## 🧩 Components

| Group                    | Components                                                                                                                                                                       |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 📐 **Layout**            | Container, Stack, Grid, Page section, Panel, Divider, Split view, Pane layout                                                                                                    |
| 👆 **Actions**           | Button (icons, loading), Icon button, Toolbar                                                                                                                                    |
| ✍️ **Form controls**     | Form field, Text input, Textarea, Select, Combobox, Search, Checkbox, Radio group, Toggle, Segmented control, Number field, Slider, Tag group, Date picker, Calendar, Time field |
| 📁 **Files**             | File drop area, File row                                                                                                                                                         |
| 🔔 **Feedback & status** | Status badge, Tag, File type tag, Page banner, Grouped page banner, Toast, Progress meter, Empty state, Spinner, Announcer                                                       |
| 💬 **Menus & dialogs**   | Dropdown menu, Context menu, Modal, Popover, Tooltip, Command palette                                                                                                            |
| 📊 **Data display**      | Card, Key-value list, Table (sorting, row details, yes/no mark), Filter toolbar, Tabs, Document tabs, Disclosure, Accordion, Tree, Pagination, Data grid, Reorder list, Feed     |
| 🌍 **Environments**      | Env chip, Env stripe, Env switcher, Env summary                                                                                                                                  |
| 🏠 **App shell**         | App layout (with skip link), App rail, Sidebar, Nav item, Breadcrumb, Page header, App logo                                                                                      |

Every component, in every variant and state, is in the **[showcase](https://frankframework.github.io/ui/)** (a
Storybook with both frameworks, docs pages, controls and theme and density switches) and on the playground pages
(see below). How they behave, and why the two frameworks behave the same: [ADR 0003](docs/adr/0003-interaction-behaviour.md).

## 🛠️ Working on it

> [!IMPORTANT]
> Requires **Node 24** and **pnpm 10**.

```sh
pnpm install
pnpm dev:react        # ⚛️  playground on http://localhost:5174, reloads on every change
pnpm dev:angular      # 🅰️  playground on http://localhost:4300, reloads on every change
pnpm dev:storybook    # 📚 the showcase on http://localhost:6006 (React and, composed in, Angular on 6007)
pnpm test             # 🧪 unit tests of the styles package
pnpm test:parity      # 🔁 compares Angular and React screenshots and keyboard behaviour
pnpm test:a11y        # ♿ checks every story and open overlay with axe; run pnpm build:storybook first
pnpm build            # 📦 builds all packages
pnpm build:storybook  # 🏗️  builds the showcase into apps/storybook-react/dist
```

In the playgrounds, `?theme=dark` and `?density=comfortable` switch the theme (combine with `&`).

| I want to…                             | Edit                                                                         |
| -------------------------------------- | ---------------------------------------------------------------------------- |
| 🎨 change how a component looks        | its recipe in `packages/styles/src/components/` (both frameworks pick it up) |
| 📏 change compact or comfortable sizes | `packages/styles/src/density.css`                                            |
| ➕ add or change a component           | see [CONTRIBUTING.md](CONTRIBUTING.md)                                       |

## 📜 Licence

[Apache License 2.0](LICENSE)

<div align="center">
<br />
<sub>Built with 💛 by the <a href="https://github.com/frankframework">Frank!Framework</a> team</sub>
</div>
