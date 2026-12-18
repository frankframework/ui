# App rail
```
App rail <board 64x720> flex:column gap0 pad16,0,16,0 ai:center jc:space-between sz:fix/fix bg:color.bg.surface border:1 color.border.default tok[pTop/pBottom=space.4]
  rail-top <board 40x200> flex:column gap24 ai:center sz:auto/auto tok[gap=space.5]
    brand <board 40x40> flex:row ai:center jc:center sz:fix/fix bg:color.accent.brand r:radius.md
      mark <text> "!" Inter 18/800 color.text.primary
    items <board 40x136> flex:column gap8 ai:center sz:auto/auto tok[gap=space.2]
      Rail item ×3 (2nd Selected)   → rail-item.md
  logout <board 40x40> = Rail item Default, icon log-out
```
