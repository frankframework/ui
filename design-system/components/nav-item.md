# Nav item
Props: State=Default|Hover|Selected
```
# Default
Nav item <board 216x32> flex:row gap12 pad8,12,8,12 ai:center jc:start sz:fix/fix r:radius.md tok[pRight/gap/pLeft=space.3, pTop/pBottom=space.2, height=size.control.md]
  icon <icon 16> stroke:color.text.muted
  label <text> "Overview" text.body.regular color.text.secondary
```
- **Hover**: bg:color.bg.hover; icon stroke + label color.text.primary
- **Selected**: bg:color.nav.selected.bg; icon stroke color.nav.selected.fg; label text.body.strong color.nav.selected.fg
