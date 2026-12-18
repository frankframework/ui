# Page banner grouped
Props: Tone=Error|Warning
```
# Error
Page banner grouped <board 800x176> flex:column gap10 pad12,16,12,16 ai:start jc:start sz:fix/auto bg:color.status.error.bg border:1 color.status.error.border r:5
  header <board 768x20> flex:row ai:center jc:space-between sz:fill/auto
    title <board> flex:row gap10 ai:center sz:auto/auto
      icon <icon 16> stroke:color.status.error.solid   (triangle-alert)
      title <text> "3 issues need attention" text.body.strong color.status.error.fg
    summary <text> "1 error · 2 warnings" text.body.smallStrong color.status.error.fg
  issues <board 768x122> flex:column gap0 sz:fill/auto bg:color.bg.surface r:5
    issue row <board 768x40> flex:row gap10 pad10,12,10,12 ai:center sz:fill/auto
      icon <icon 14> stroke:color.status.error.solid   (per-issue severity: error → circle-x, warning → triangle-alert in color.status.warning.solid)
      issue <text> "Certificate expired" text.body.strong color.text.primary
      detail <text> "The Acceptance certificate for ipaas-dat…" text.body.small color.text.secondary
    divider <rectangle 768x1> bg:color.border.default
    issue row … (repeat)
```
- **Warning**: container + header use color.status.warning.* instead of error.
