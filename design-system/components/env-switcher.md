# Env switcher
Props: Selected=DEV|TEST|ACC|PROD
```
# DEV
Env switcher <board 265x32> flex:row gap2 pad2,2,2,2 ai:center jc:start sz:auto/auto bg:color.bg.subtle r:radius.md tok[padding/gap=space.05]
  segment DEV (selected) <board 60x28> flex:row gap6 pad0,12,0,12 ai:center sz:auto/fix bg:color.env.dev.bg border:1 color.env.dev.border r:radius.sm tok[pLeft/pRight=space.3, height=size.control.sm]
    dot <ellipse 6x6> bg:color.env.dev.solid
    label <text> "DEV" text.label color.env.dev.fg
  segment TEST (unselected) <board 66x28> same layout, no bg/border
    dot <ellipse 6x6> bg:color.border.strong
    label <text> "TEST" text.label color.text.muted
  segment ACC, segment PROD (unselected, as TEST)
```
Selected segment uses `color.env.<env>.bg / .border / .solid (dot) / .fg (label)`.
Exception PROD selected: bg:color.env.prod.bar, no border, dot color.env.prod.accent, label color.env.prod.onBar.
