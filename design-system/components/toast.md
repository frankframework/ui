# Toast
Props: Status=Success|Error|Warning|Info
```
# Success
Toast <board 360x64> flex:row gap12 pad12,12,12,16 ai:start jc:start sz:fix/auto bg:color.bg.surface border:1 color.border.default r:radius.lg shadow:shadow.overlay tok[pTop/pRight/pBottom/gap=space.3, pLeft=space.4]
  status-icon <board 20x20> sz:auto/fix
    icon <icon 20> stroke:color.status.success.solid   (circle-check)
  body <board> flex:column gap2 ai:start sz:fill/auto tok[gap=space.05]
    title <text> "Configuration applied" text.body.strong color.text.primary
    message <text> "Version 1.1.0 is now running on Test." text.body.small color.text.secondary
  close = Icon button Ghost / sm (x)
```
Other statuses: only the icon changes (Error: circle-x color.status.error.solid · Warning: triangle-alert color.status.warning.solid · Info: info color.status.info.solid).
