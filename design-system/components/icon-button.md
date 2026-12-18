# Icon button
Props: Type=Ghost|Outline|Danger|Primary; Size=sm|md; State=Default|Hover
Base: `<board> flex:row ai:center jc:center sz:fix/fix`, icon 16. sm = 28×28, md = 32×32 (size.control.md). r:5, Primary r:999.

| Type | Default | Hover |
|---|---|---|
| Ghost | no bg; icon color.text.secondary | bg color.bg.hover; icon color.text.primary |
| Outline | bg color.bg.surface, border 1 color.border.strong; icon color.text.primary | bg color.bg.hover |
| Danger | no bg; icon color.status.error.solid | bg color.status.error.bg; icon color.status.error.fg |
| Primary (round) | bg color.action.primary; icon color.text.onAction | bg color.action.hover |
