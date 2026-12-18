# Checkbox
Props: State=Unchecked|Checked|Indeterminate|Disabled
```
# Unchecked
Checkbox <board 99x20> flex:row gap8 pad0,0,0,0 ai:center jc:start sz:auto/auto
  control <board 16x16> flex:row ai:center jc:center sz:fix/fix bg:color.bg.surface border:1.5 color.border.strong r:3
  label <text> "Acceptance" text.body.regular color.text.primary
```
- **Checked**: control bg:color.action.primary, no border; `icon <icon 12> stroke:color.text.onAction` (check)
- **Indeterminate**: same as Checked with minus icon
- **Disabled**: control bg:color.bg.subtle border:1.5 color.border.default; label color.text.muted
