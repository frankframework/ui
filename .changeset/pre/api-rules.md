---
'@frankframework/ui-styles': minor
'@frankframework/ui-angular': minor
'@frankframework/ui-react': minor
---

**Breaking:** one set of names for options in both frameworks (ADR 0004). Before and after are in
[docs/migrating.md](https://github.com/frankframework/ui/blob/master/docs/migrating.md#changes-before-10).

- React: `onChange` of text inputs, checkbox and toggle gives the value instead of the event; an empty number field is
  `null` instead of `NaN`; links and nav items have `onClick` instead of `onPress`.
- Both: a page banner has `status` instead of `tone`, and its issues `status` instead of `severity`.
- Angular: a class of the app replaces the component's own instead of the order of the CSS deciding.
