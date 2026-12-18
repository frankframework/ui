# Icons

In code: Lucide 1.x (`@lucide/angular` / `lucide-react`; the older `lucide-angular` only supports Angular up to 21). In Penpot they are components named `Icon / <name>`, drawn from Lucide v0.468.
The list below uses the current Lucide names; `pnpm test` checks that they all exist. Lucide 1.x renamed four of them, so Penpot still uses the old names:

| Penpot (Lucide 0.468) | Code (Lucide 1.x) |
|---|---|
| circle-alert | circle-exclamation-point |
| filter | funnel |
| trash-2 | trash |
| triangle-alert | triangle-exclamation-point |

Sizes: 14 / 16 / 20 (`size-icon-sm|md|lg` in code). Stroke width 1.33 at 16px: that is Lucide's default (2 on its 24px grid), so never override it. Colour comes from the text colour of the context (`currentColor`).

activity, arrow-down, arrow-left, arrow-right, arrow-up, arrow-up-right, check, chevron-down, chevron-left, chevron-right, chevron-up, circle, circle-check, circle-dashed, circle-exclamation-point, circle-x, clock, cloud-upload, columns-3, copy, cpu, download, ellipsis, ellipsis-vertical, external-link, eye, eye-off, file, file-archive, file-badge, file-key, file-text, funnel, house, info, key-round, layout-grid, link, loader-circle, lock, log-out, minus, package, panel-left-close, panel-left-open, pencil, plus, refresh-cw, rotate-ccw, scroll-text, search, server, settings, sliders-horizontal, trash, triangle-exclamation-point, upload, user, x
