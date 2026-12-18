# Search
Props: State=Placeholder|Filled|Focus
```
# Placeholder
Search <board 280x32> flex:row gap8 pad0,12,0,12 ai:center jc:start sz:fix/fix bg:color.bg.surface border:1 color.border.strong r:5 tok[height=size.control.md]
  icon-leading <icon 16> stroke:color.text.muted   (search)
  value <text> "Search applications…" text.body.regular color.text.muted
```
- **Filled**: icon-leading color.text.secondary; value color.text.primary; + `icon-trailing <icon 16> stroke:color.text.secondary` (x, clear)
- **Focus**: as Filled + border color.action.primary
