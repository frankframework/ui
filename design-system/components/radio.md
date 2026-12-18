# Radio
Props: State=Unselected|Selected|Disabled
```
# Unselected
Radio <board 52x20> flex:row gap8 pad0,0,0,0 ai:center jc:start sz:auto/auto
  control <board 16x16> flex:row gap0 pad0,0,0,0 ai:center jc:center sz:fix/fix bg:color.bg.surface border:1.5 color.border.strong r:999
  label <text> "Test" text.body.regular color.text.primary
```
- **Selected**: control border:5 color.action.primary (thick ring = dot)
- **Disabled**: control bg:color.bg.subtle border:1.5 color.border.default; label color.text.muted
