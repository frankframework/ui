# Menu item
Props: State=Default|Hover|Destructive|Disabled
```
# Default
Menu item <board 220x36> flex:row gap10 pad0,12,0,12 ai:center jc:start sz:fix/fix
  icon-leading <icon 16> stroke:color.text.secondary
  label <text> "Restore to Test" text.body.regular color.text.primary
```
- **Hover**: bg:color.bg.hover; icon color.text.primary
- **Destructive**: icon color.status.error.solid; label color.status.error.fg
- **Disabled**: icon + label color.text.muted
