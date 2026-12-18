# Card
Props: Type=Basic|With action|Section
```
# Basic
Card <board 560x182> flex:column gap0 ai:start jc:start sz:fix/auto bg:color.bg.surface border:1 color.border.default r:radius.lg
  header <board 560x54> flex:row pad16,20,16,20 ai:center jc:space-between sz:fill/auto
    title <text> "Versions" text.title.card color.text.primary
    meta <text> "Updated 9 Oct 2026" text.body.small color.text.muted
  body <board> flex:column pad16,20,16,20 ai:start sz:fill/auto
    slot → Utility/Slot (content placeholder)
```
- **With action**: header pad16,20,0,20 and `meta` replaced by action button (Button Secondary / sm "Edit": h28, pad0,12, border color.border.strong). Adds `divider` + `footer <board> flex:row gap8 pad16,20,16,20 ai:center jc:start sz:fill/auto` holding Button Primary / md "Apply configuration" + Button Secondary / md "Manage configurations".
- **Section**: header is `flex:column gap2 pad16,20,16,20` with title + `description <text> text.body.small color.text.secondary`; then `divider`; body pad0 with full-width slot.
