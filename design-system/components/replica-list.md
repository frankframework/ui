# Replica list
```
Replica list <board 300x163> flex:column gap0 ai:stretch jc:start sz:fix/auto bg:color.bg.surface border:1 color.border.default r:radius.md
  header <board 300x40> flex:row pad0,16,0,16 ai:center jc:space-between sz:fill/fix bg:color.bg.subtle tok[pLeft/pRight=space.4]
    title <text> "Running replica's" text.body.smallStrong color.text.primary
    meta <text> "1 of 3 ready" text.body.small color.text.muted
  divider <rectangle 1px> bg:color.border.default
  Replica row (Healthy) "replica 1"   → replica-row.md
  divider
  Replica row (Not ready) "replica 2"
  divider
  Replica row (Not ready) "replica 3"
```
