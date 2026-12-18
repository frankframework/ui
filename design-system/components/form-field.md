# Form field
Props: State=Default|Error|Disabled
```
# Default
Form field <board 320x82> flex:column gap6 pad0,0,0,0 ai:start jc:start sz:fix/auto
  label row <board 51x20> flex:row gap4 pad0,0,0,0 ai:center jc:start sz:auto/auto
    label <text> "Name" text.body.strong color.text.primary
    required <text> "*" text.body.strong color.status.error.solid
  control <board 320x32> sz:fill/fix  = Text input (Placeholder), see text-input.md
  helper <text> "Lowercase letters, numbers and dashes." text.body.small color.text.secondary
```
- **Error**: control = Text input Error (red border + trailing error icon); helper color.status.error.fg
- **Disabled**: label color.text.muted; control = Text input Disabled; helper color.text.muted
