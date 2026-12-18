# Textarea
Props: State=Placeholder|Filled|Focus|Error|Disabled
```
# Placeholder
Textarea <board 320x88> flex:row gap0 pad8,12,8,12 ai:start jc:start sz:fix/fix bg:color.bg.surface border:1 color.border.strong r:5
  value <text> "Describe the change…" text.body.regular color.text.muted
```
- **Filled**:
```
  value <text> "Rotated the database credentials for Acc…" text.body.regular color.text.primary
```
- **Focus**:
```
Textarea <board 320x88> flex:row gap0 pad8,12,8,12 ai:start jc:start sz:fix/fix bg:color.bg.surface border:1 color.action.primary r:5
  value <text> "Rotated the database credentials for Acc…" text.body.regular color.text.primary
```
- **Error**:
```
Textarea <board 320x88> flex:row gap0 pad8,12,8,12 ai:start jc:start sz:fix/fix bg:color.bg.surface border:1 color.status.error.solid r:5
  value <text> "abc" text.body.regular color.text.primary
```
- **Disabled**:
```
Textarea <board 320x88> flex:row gap0 pad8,12,8,12 ai:start jc:start sz:fix/fix bg:color.bg.subtle border:1 color.border.default r:5
  value <text> "Read-only note" text.body.regular color.text.muted
```
