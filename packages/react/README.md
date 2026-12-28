# @frankframework/ui-react

React components of the Frank component library. The same components, with the same look and behaviour,
exist for Angular in `@frankframework/ui-angular`.

## Setup

```css
/* the app's global stylesheet, with Tailwind 4 */
@import '@frankframework/ui-styles/fonts.css';
@import 'tailwindcss';
@import '@frankframework/ui-styles/tailwind.css';
```

`tailwind.css` replaces Tailwind's default colours and sizes. Does the app still use those? Import
`@frankframework/ui-styles/tailwind-additive.css` instead.

Without Tailwind: import `@frankframework/ui-styles/ui.css` and `@frankframework/ui-styles/fonts.css` instead.
Theme and density: `<html data-theme="light|dark" data-density="compact|comfortable">`.

Toasts: wrap the app in `<ToastProvider>`, then `useToast().show({ title: 'Saved' })`.

## Use

```tsx
import { Button, FormField, TextInput } from '@frankframework/ui-react';

<FormField label="Name" required error={nameError}>
  <TextInput value={name} onChange={setName} />
</FormField>
<Button type="submit">Save</Button>
```

Every component passes native attributes (`id`, `data-*`, `aria-*`) on to its element. Form controls work controlled
and uncontrolled; `name` submits the value with a native form and `ref` focuses the control. Each component's source
starts with a usage example.

`onChange` always gives the value, never the event: a text (`''` when empty), a number or date (`null` when empty), or
`true`/`false`. With react-hook-form, use its `Controller`: `{...register('name')}` passes a handler that wants the event.

```tsx
<Controller name="name" control={control} render={({ field }) => <TextInput {...field} />} />
```

For a Checkbox or Toggle, give the value as `checked`:

```tsx
<Controller
  name="active"
  control={control}
  render={({ field: { value, ...field } }) => <Toggle {...field} checked={value} />}
/>
```

### Theme

`useTheme()` follows the system's dark mode and remembers what the user picks. To prevent a light flash while a dark
page loads, put the script in the `<head>`, before the styles:

```tsx
import { themeScript } from '@frankframework/ui-react';

<script dangerouslySetInnerHTML={{ __html: themeScript }} />;
```

### Texts in another language

The components' own texts ("Select all", "Page 2 of 3") are in English. Replace them once, for the whole app:

```tsx
import { MessagesProvider, type MessageOverrides } from '@frankframework/ui-react';

const dutch: MessageOverrides = { close: 'Sluiten', pageOf: (page, pages) => `Pagina ${page} van ${pages}` };

<MessagesProvider messages={dutch}>{app}</MessagesProvider>;
```

A text you pass to a component (`label`, `placeholder`) still wins. Dates, numbers and React Aria's own screen reader texts follow the
browser's locale, or that of React Aria's `I18nProvider`.

### Links and the router

Nav items, rail items and breadcrumb links are React Aria links. To let them navigate with your router instead of
reloading the page, wrap the app in React Aria's `RouterProvider` once
([how, per router](https://react-spectrum.adobe.com/react-aria/routing.html)). Mark the current page with
`current`:

```tsx
<NavItem href="/certificates" current={pathname === '/certificates'}>
  <ShieldCheck /> Certificates
</NavItem>
```

More: https://github.com/frankframework/ui
