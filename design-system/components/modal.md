# Modal
Props: Type=Form|Confirm|Destructive
Backdrop: color.overlay.scrim.
```
# Form
Modal <board 480x314> flex:column gap0 ai:start jc:start sz:fix/auto bg:color.bg.surface border:1 color.border.default r:8 shadow:shadow.overlay
  header <board> flex:row gap16 pad20,24,20,24 ai:start jc:space-between sz:fill/auto
    titles <board> flex:column gap2 ai:start sz:fill/auto
      title <text> "Add certificate" text.title.section color.text.primary
      subtitle <text> "Upload a certificate for one environment…" text.body.regular color.text.secondary
    close = Icon button Ghost / sm (x)
  divider <rectangle 1px> bg:color.border.default
  body <board> flex:column gap16 pad20,24,20,24 ai:start sz:fill/auto
    slot → Utility/Slot
  divider
  footer <board> flex:row gap8 pad16,24,16,24 ai:center jc:end sz:fill/auto
    cancel = Button Secondary / md "Cancel"
    primary = Button Primary / md "Submit"
```
- **Confirm**: no dividers; body pad4,24,4,24 with `message <text> text.body.regular color.text.primary`; primary "Restart".
- **Destructive**: like Confirm, body also holds a summary box before the message:
  `summary <board 432> flex:column gap8 pad12,16,12,16 bg:color.bg.canvas border:1 color.border.default r:5` with rows of key (140px wide, text.body.small color.text.secondary) + value (text.mono.regular, or an Env chip). Primary button = Button Danger / md "Delete".
