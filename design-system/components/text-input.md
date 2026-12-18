# Text input
Props: State=Placeholder|Filled|Focus|Error|Disabled
```
# Placeholder
Text input <board 240x32> flex:row gap8 pad0,12,0,12 ai:center jc:start sz:fix/fix bg:color.bg.surface border:1 color.border.strong r:5 tok[height=size.control.md]
  value <text> "Placeholder" text.body.regular color.text.muted
```
- **Filled**: value color.text.primary
- **Focus**: border color.action.primary; value color.text.primary
- **Error**: border color.status.error.solid; value color.text.primary; + `icon-trailing <icon 16> stroke:color.status.error.solid`
- **Disabled**: bg:color.bg.subtle, border color.border.default; value color.text.muted
