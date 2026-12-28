# Moving an app to the library

For apps that have components and styles of their own. Work screen by screen: old and new can live side by side.
Experiences from the pilots go in [#26](https://github.com/frankframework/ui/issues/26).

## Supported versions

| Package                      | Needs                            |
| ---------------------------- | -------------------------------- |
| `@frankframework/ui-angular` | Angular 22, with CDK and Aria    |
| `@frankframework/ui-react`   | React 19                         |
| `@frankframework/ui-styles`  | Tailwind CSS 4.3, or no Tailwind |

Browsers: the current versions of Chrome, Edge, Firefox and Safari. Pull requests are tested in Chromium; every
night the behaviour is also tested in Firefox and WebKit (Safari's engine).

- **Before 1.0**, a minor version (`0.2.0`) can contain breaking changes; the changelog says what to do. Pin the
  version.
- **From 1.0**, breaking changes only come in a major version. Dropping a major version of Angular or React is one.
- **Public** is what the packages export, except `@frankframework/ui-styles/internal`: that can change in any
  version. The DOM and the class names inside a component are not public either: use its options, or `className` /
  `class` on its outer element.

## Changes before 1.0

From `0.x` to the version with [ADR 0004](adr/0004-api-rules.md). TypeScript finds nearly all of these.

**React**

| Before                                                           | After                                                                             |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `<TextInput onChange={(e) => setX(e.target.value)} />`           | `<TextInput onChange={setX} />`; also `Textarea`, `PasswordInput` and `TimeField` |
| `<Checkbox onChange={(e) => setX(e.target.checked)} />`          | `<Checkbox onChange={setX} />`; also `Toggle`                                     |
| `<TextInput {...register('x')} />` (React Hook Form)             | `<Controller>`, see [the React README](../packages/react/README.md)               |
| `<TextInput value={3} />`                                        | Text only: `String(3)`, or a `NumberField`                                        |
| An empty `NumberField` is `NaN`                                  | It is `null`                                                                      |
| `<PageBanner tone="error">`, `<PageBannerGrouped tone>`          | `status`                                                                          |
| `{ severity: 'error', title }` in a grouped banner               | `{ status: 'error', title }`                                                      |
| `onPress` on `Link`, `NavItem`, `SidebarBack` and `RailItem`     | `onClick`                                                                         |
| A prop could replace a component's `role` or state               | It cannot any more                                                                |
| `onFocus` and `onBlur` also fired between the parts of a control | Only when the focus enters or leaves the whole control                            |

**Angular**

| Before                                                           | After                                                                                    |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `<ff-page-banner tone="error">`, `<ff-page-banner-grouped tone>` | `status`                                                                                 |
| `{ severity: 'error', title }` in a grouped banner               | `{ status: 'error', title }`                                                             |
| `undefined` for no environment in `ff-env-switcher`              | `null`                                                                                   |
| `class="p-0"` on a component worked by chance                    | It always wins. Look at places where a class of yours did nothing: it does something now |
| `FeedEntry` accepted any field                                   | It only has `id`. Use your own type; `[itemOf]` gives it to the template                 |

**Both:** a stored date outside `min` and `max` is no longer emptied. The field shows the error, and an Angular form is
invalid (`ffDate`) until the user changes it.

## Steps

1. **Install** the package and import the styles ([README](../README.md#getting-started)). What changes at once depends on
   the app:
   - **It uses Tailwind 4:** import `tailwind-additive.css` instead of `tailwind.css`. The library's names come next to
     Tailwind's own, so `bg-blue-500` and `text-sm` keep working. Only names that both have get the library's value:
     `rounded-sm`, `rounded-md`, `rounded-lg`, `font-sans` and `font-mono`.
   - **It does not use Tailwind:** import the precompiled `ui.css`. With it, or when you add Tailwind now, Tailwind's
     preflight resets the browser's default styles (margins, headings, lists, buttons). The components need that. It
     sits in a CSS layer, so any style of the app itself wins; look for places that relied on the browser's defaults.
2. **Theme.** The library is leading: replace the app's colours and sizes by the library's names (`bg-surface`,
   `text-muted`, `px-inset-md`). Set `data-theme` and `data-density` on `<html>`. Is there a dark mode already? Let
   `FfTheme` or `useTheme()` take it over, so there is one switch.
3. **Small components first:** button, icon button, status badge, tag, spinner. They hold no state and are used
   everywhere, so you see soon whether the theme is right.
4. **Forms,** one form at a time. Put each control in a form field and remove your own label, error and `aria-*`
   code: the field does that. In Angular the controls work with your existing `FormGroup`.
5. **Overlays:** modal, menu, tooltip, toasts. Move all of one kind together, and remove the old service or portal.
   Do not open a new modal from an old one: each keeps the focus to itself.
6. **App shell** last: rail, sidebar, page header. It changes every page at once.
7. **Remove** the old components and styles. Replace `tailwind-additive.css` by `tailwind.css`: Tailwind's own colours and
   sizes are then gone, so what still used them shows. Look for leftovers: hard-coded colours, `z-index`, a font size on
   `html` (it shrinks everything in the library).

## What to check on every screen

- The keyboard: Tab through it, and open and close every overlay.
- Dark mode and, if the app uses it, comfortable density.
- Texts: an app that is not in English translates the components' own texts, once
  ([Angular](../packages/angular/README.md#texts-in-another-language), [React](../packages/react/README.md#texts-in-another-language)).
- Tests that look for the old class names or DOM. Look for roles and names instead (`getByRole('button', { name })`).

Something missing or different from what you had? Open an issue before you build around it.
