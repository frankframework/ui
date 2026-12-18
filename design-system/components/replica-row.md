# Replica row
Props: Status=Healthy|Not ready|Starting|Failed
```
# Healthy
Replica row <board 300x40> flex:row pad0,16,0,16 ai:center jc:space-between sz:fix/fix bg:color.bg.surface tok[pLeft/pRight=space.4]
  name <text> "replica 1" text.mono.regular color.text.primary
  Status badge (Healthy / sm)   → status-badge.md
```
Other states: Status badge Not ready / Starting / Failed (sm).
