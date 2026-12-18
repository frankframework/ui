# Status badge
Props: Status=Healthy|Needs attention|Starting up|Failed|Nothing deployed|Not ready|Starting; Size=sm|md
```
# Healthy / sm
Status badge <board 75x20> flex:row gap4 pad0,8,0,8 ai:center jc:start sz:auto/fix bg:color.status.success.bg r:999
  glyph <text> "●" Inter 8/600 color.status.success.solid
  label <text> "Healthy" text.body.smallStrong color.status.success.fg
```
Size md: height 24, gap6, pad0,10,0,10, adds `border:1 color.status.<x>.border`, glyph Inter 9/600.

| Status | glyph | tone (bg / glyph=solid / label=fg / md border) |
|---|---|---|
| Healthy | ● | color.status.success.* |
| Needs attention | ▲ | color.status.warning.* |
| Starting up | ◐ | color.status.info.* |
| Failed | ✕ | color.status.error.* |
| Nothing deployed | ○ | bg color.bg.subtle, glyph color.text.muted, label color.text.secondary, md border color.border.default |
| Not ready | ● | color.status.warning.* |
| Starting | ● | color.status.info.* |
