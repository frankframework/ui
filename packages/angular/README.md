# @frankframework/ui-angular

Angular components of the Frank component library. The same components, with the same look and behaviour,
exist for React in `@frankframework/ui-react`.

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

Toasts: put `<ff-toaster />` once in the root template, then `inject(FfToasts).show({ title: 'Saved' })`.

## Use

Components are standalone; import what you use.

```ts
import { FfButton, FfFormField, FfTextInput } from '@frankframework/ui-angular';
```

```html
<ff-form-field label="Name" required [error]="nameError()">
  <input ff-input formControlName="name" />
</ff-form-field>
<button ff-button type="submit">Save</button>
```

Form controls work with Angular forms (`formControlName`, `ngModel`) and with two-way binding (`[(value)]`,
`[(checked)]`). Each component's source starts with a usage example.

A date picker in which a wrong or out-of-range date is typed has the value `null` and the validation error `ffDate`. A
date from the form that is out of range keeps its value and gets the same error:

```html
<ff-form-field label="Start" [error]="start.hasError('ffDate') ? 'Not a date' : ''">
  <ff-date-picker [formControl]="start" />
</ff-form-field>
```

### Your own classes

A class on a component replaces the one of the component for the same thing, so no `!important`:

```html
<ff-card title="Versions" class="rounded-none">…</ff-card> <ff-modal title="Log" panelClass="w-200">…</ff-modal>
```

Modal, drawer, popover (`popoverClass`) and command palette show in an overlay; the element itself is empty.

### Typed data grid cells

`[cellOf]` tells the template which rows it gets, so `row` is typed; it does nothing else:

```html
<ff-data-grid aria-label="Adapters" [columns]="columns" [rows]="rows">
  <ng-template ff-data-grid-cell="name" [cellOf]="rows" let-row>{{ row.name }}</ng-template>
</ff-data-grid>
```

The templates of a feed, tree and reorder list have the same, as `[itemOf]`.

### Texts in another language

The components' own texts ("Select all", "Page 2 of 3") are in English. Replace them once, for the whole app:

```ts
import { provideFfMessages, type MessageOverrides } from '@frankframework/ui-angular';

const dutch: MessageOverrides = { close: 'Sluiten', pageOf: (page, pages) => `Pagina ${page} van ${pages}` };

bootstrapApplication(App, { providers: [provideFfMessages(dutch)] });
```

A text you pass to a component (`label`, `placeholder`) still wins. Give a signal instead of an object when the app switches
language while it runs. Dates and numbers follow the browser's locale.

### Links and the router

The library does not depend on the router. Nav items, rail items and breadcrumb links are plain `<a>` elements,
so `routerLink` works on them. The current page is marked with `aria-current="page"`, which `routerLinkActive`
sets for you:

```html
<a ff-nav-item routerLink="certificates" routerLinkActive="" ariaCurrentWhenActive="page">
  <svg lucideShieldCheck></svg> Certificates
</a>
```

More: https://github.com/frankframework/ui
