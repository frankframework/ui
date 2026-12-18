# Progress meter
Props: Level=Comfortable|Busy|Near limit|At limit
```
# Comfortable
Progress meter <board 300x58> flex:column gap6 pad0,0,0,0 ai:start jc:start sz:auto/auto
  header <board 300x20> flex:row ai:center jc:space-between sz:fix/fix
    label <text> "Processor (CPU)" text.body.strong color.text.primary
    value <text> "45% of 500m" text.body.small color.text.secondary
  track <board 300x8> bg:color.bg.subtle r:999
    fill <rectangle 135x8> bg:color.status.success.solid r:999
  level <text> "Comfortable" text.body.smallStrong color.status.success.fg
```
| Level | fill / level text tone | example |
|---|---|---|
| Comfortable | color.status.success.* | 45% |
| Busy | color.status.info.* | 72% |
| Near limit | color.status.warning.* | 88% |
| At limit | color.status.error.* | 100% |
