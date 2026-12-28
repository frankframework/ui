# Design system reference (export from Penpot)

Source: Penpot file **"designsystem WIP"**, exported 2026-12-18. Use these files as the reference when writing UI code. **Read only the files you need.**
Use the Penpot MCP only to check visuals (screenshots) or when this export may be out of date.

| Need | Read |
|---|---|
| Colours, spacing, radius, typography, shadows, themes | `tokens.css` (CSS custom properties) |
| Why a choice was made (colour strategy, DTAP, status, density) | `decisions.md` (translated from Dutch) |
| Icon names | `icons.md` (Lucide) |
| One component's structure, variants and tokens | `components/<name>.md` |

## Key rules (summary of decisions.md)
- **Only use semantic tokens** (`--color-bg-*`, `--color-text-*`, `--color-action-*`, `--color-status-*`, `--color-env-*`) in components, never primitives or hex values.
- Themes: `[data-theme="light|dark"]` × `[data-density="compact|comfortable"]` on a root element. Defaults are light + compact. Apps use compact; static sites use comfortable.
- Brand yellow is only an accent (logo, selected nav, focus ring). Never use it as a large area or as text on white. Actions use indigo (`--color-action-primary`).
- Status = colour **+** glyph/icon **+** label. Canonical set: Healthy ● · Needs attention ▲ · Starting up ◐ · Failed ✕ · Nothing deployed ○.
- DTAP: DEV slate · TEST teal · ACC violet · PROD solid dark bar + yellow accent.
- Font: Inter at a 13px base; JetBrains Mono for code and values. Typography tokens are `font` shorthands: `font: var(--text-body-regular)`.
- Depth comes from 1px borders and background tints. Shadows are used only for overlays (`--shadow-overlay`) and hover on clickable cards (`--shadow-hover`).
- Focus: 2px outer ring `--color-focus-ring`. The library draws it in indigo, not yellow: yellow on white has too little contrast (`packages/styles/src/contrast.css`, #35).
- Framework: Angular (primary) and React. Keep component and prop names framework-neutral, matching the Penpot variant names.

## Spec notation (`components/*.md`)
```
name <board WxH> flex:<dir> gap<n> pad<t,r,b,l> ai:<align-items> jc:<justify-content> sz:<h>/<v> bg:<token> border:<w> <token> r:<radius> tok[prop=token]
```
- `sz` = horizontal/vertical sizing: `fix` = fixed px, `auto` = hug content, `fill` = stretch.
- Token names use dots (`color.text.primary`). The CSS variable is `--color-text-primary`.
- `<icon 16> stroke:<token>` = a Lucide icon at that size and colour.
- `→ other.md` = a nested component; read that file for its details.
- The first variant is shown in full. Other variants list only the lines that differ, or a table.
- Dimensions are from the Penpot main component; text strings are example content.

## Components
**Form controls:** button, icon-button, text-input, textarea, select, search, checkbox, radio, radio-group, toggle, segment, segmented-control, form-field, file-drop-area
**Feedback / status:** status-badge, tag, file-type-tag, toast, page-banner, page-banner-grouped, progress-meter, empty-state
**Environment (DTAP):** env-chip, env-stripe, env-switcher, env-summary
**Navigation / layout:** app-rail, rail-item, sidebar, nav-item, breadcrumb, page-header, app-logo, card, modal, dropdown-menu, menu-item, utility-slot
**Data display:** table-row, table-cell, filter-toolbar, key-value-list, key-value-row, version-list, replica-list, replica-row, file-row

Not exported: page "99 · Archive (v1 components)" (obsolete) and the example screens (pages 04–06). Ask for a screenshot through the Penpot MCP if you need them.
