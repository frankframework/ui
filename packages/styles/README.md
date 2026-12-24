# @frankframework/ui-styles

The shared part of the Frank component library: design tokens, the Tailwind theme, fonts and one style recipe
per component. `@frankframework/ui-angular` and `@frankframework/ui-react` both use it, so components look the
same in both frameworks. Apps normally get it through one of those.

| Import                                            | What                                                                                                                                           |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `@frankframework/ui-styles/tailwind.css`          | Tokens, density and the Tailwind theme. Import after `@import 'tailwindcss'`. Replaces Tailwind's default colours and sizes                    |
| `@frankframework/ui-styles/tailwind-additive.css` | The same, but Tailwind's defaults keep working: for moving an existing app step by step                                                        |
| `@frankframework/ui-styles/fonts.css`             | Inter, JetBrains Mono and Poppins                                                                                                              |
| `@frankframework/ui-styles/ui.css`                | Everything precompiled, for apps without Tailwind. Includes Tailwind's reset of the browser's default styles                                   |
| `@frankframework/ui-styles/tokens.css`            | Only the CSS variables (`--ff-*`)                                                                                                              |
| `@frankframework/ui-styles`                       | `themeStore`, `themeScript`, `themeScriptHash`, `chartColors`, `readChartColors`, `announce`, `defaultMessages`, `environments` and `statuses` |
| `@frankframework/ui-styles/internal`              | The recipes (`button()`, `select()` …) and models behind the components. Not for apps: can change in any version                               |

Theme and density: `<html data-theme="light|dark" data-density="compact|comfortable">`.

More: https://github.com/frankframework/ui
