# Tag
Props: Tone=Neutral|Success|Warning|Error|Info|Indigo|Brand
```
# Neutral
Tag <board 72x20> flex:row gap4 pad0,8,0,8 ai:center jc:start sz:auto/fix bg:color.bg.subtle r:999
  label <text> "Read-only" text.label color.text.secondary
```
Optional `icon-leading <icon 12>` in label colour (see file-row.md).

| Tone | bg | label |
|---|---|---|
| Neutral | color.bg.subtle | color.text.secondary |
| Success | color.status.success.bg | color.status.success.fg |
| Warning | color.status.warning.bg | color.status.warning.fg |
| Error | color.status.error.bg | color.status.error.fg |
| Info | color.status.info.bg | color.status.info.fg |
| Indigo | color.action.subtle | color.text.link |
| Brand | color.nav.selected.bg | color.text.primary |
