# Segment
Props: State=Default|Hover|Selected
```
# Default
Segment <board 66x28> flex:row gap6 pad0,12,0,12 ai:center jc:center sz:auto/fix r:radius.sm tok[height=size.control.sm, pLeft/pRight=space.3]
  label <text> "Option" text.body.regular color.text.secondary
```
- **Hover**: label color.text.primary
- **Selected**: bg:color.bg.surface border:1 color.border.default; label text.body.strong color.text.primary
