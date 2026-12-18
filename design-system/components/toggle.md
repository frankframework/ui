# Toggle
Props: State=On|Off|Disabled
```
# On
Toggle <board 116x20> flex:row gap8 ai:center jc:start sz:auto/auto
  track <board 32x18> flex:row pad0,2,0,2 ai:center jc:end sz:fix/fix bg:color.action.primary r:999
    knob <ellipse 14x14> bg:color.bg.surface
  label <text> "Auto-restart" text.body.regular color.text.primary
```
- **Off**: track jc:start, bg:color.border.strong
- **Disabled**: track jc:start, bg:color.bg.subtle; label color.text.muted
Note: density tokens (density.control.toggleW/H, knob) exist but are not yet bound here.
