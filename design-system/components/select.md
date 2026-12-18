# Select
Props: State=Placeholder|Filled|Open|Disabled
```
# Placeholder
Select <board 240x32> flex:row gap8 pad0,12,0,12 ai:center jc:start sz:fix/fix bg:color.bg.surface border:1 color.border.strong r:5 tok[height=size.control.md]
  value <text> "Select an option" text.body.regular color.text.muted
  icon-trailing <icon 16> stroke:color.text.secondary   (chevron-down)
```
- **Filled**: value color.text.primary
- **Open**: border color.action.primary; value color.text.primary (menu: see dropdown-menu.md)
- **Disabled**: bg:color.bg.subtle, border color.border.default; value + icon color.text.muted
