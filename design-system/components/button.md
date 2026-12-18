# Button
Props: Type=Primary|Secondary|Ghost|Danger|Danger outline; Size=sm|md|lg; State=Default|Hover|Focus|Disabled
```
# Primary / md / Default
Button <board 75x32> flex:row gap8 pad0,16,0,16 ai:center jc:center sz:auto/fix bg:color.action.primary r:radius.md tok[height=size.control.md]
  label <text> "Button" text.body.strong color.text.onAction
```
Optional `icon-leading` / `icon-trailing` <icon 16> in the label colour (see page-header.md).

## Sizes
| Size | height | padding x | gap |
|---|---|---|---|
| sm | 28 (size.control.sm) | 12 | 6 |
| md | 32 (size.control.md) | 16 | 8 |
| lg | 40 (size.control.lg) | 20 | 8 |

## Types × states
| Type | Default | Hover |
|---|---|---|
| Primary | bg color.action.primary; label color.text.onAction | bg color.action.hover |
| Secondary | bg color.bg.surface, border 1 color.border.strong; label color.text.primary | bg color.bg.hover |
| Ghost | no bg; label color.text.link | bg color.action.subtle |
| Danger | bg color.status.error.solid; label color.text.onAction | bg color.status.error.fg |
| Danger outline | bg color.bg.surface, border 1 color.status.error.border; label color.status.error.fg | bg color.status.error.bg |

- **Focus**: Default look + 2px outer ring #FDC300 (= color.focus.ring). In Penpot the ring is drawn on Primary, Ghost and Danger only; Secondary and Danger outline Focus look the same as Default, which is probably an omission.
- **Disabled** (all types): bg color.bg.subtle, no border; label color.text.muted
