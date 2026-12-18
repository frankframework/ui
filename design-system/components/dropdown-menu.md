# Dropdown menu
```
Dropdown menu <board 220x161> flex:column gap0 pad4,0,4,0 ai:start jc:start sz:fix/auto bg:color.bg.surface border:1 color.border.default r:8 shadow:shadow.overlay
  Menu item (Hover) <board 220x36> sz:fill/fix bg:color.bg.hover   → menu-item.md
    icon-leading <icon 16> stroke:color.text.primary
    label <text> "Restore to Test" text.body.regular color.text.primary
  Menu item <board 220x36> sz:fill/fix   "Restore to Acceptance"
  Menu item <board 220x36> sz:fill/fix   lucide:download  "Download configuration"
  divider <rectangle 220x1> bg:color.border.default
  Menu item (Destructive) <board 220x36> sz:fill/fix   "Delete version"
```
