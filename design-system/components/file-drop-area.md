# File drop area
Props: Size=Large|Compact; State=Default|Drag over|Error
```
# Large / Default
File drop area <board 480x136> flex:column gap8 pad0 ai:center jc:center sz:fix/fix bg:color.bg.canvas border:1.5 dashed color.border.strong r:5
  icon chip <board 40x24> flex:row ai:center jc:center sz:fix/fix bg:color.action.subtle r:999
    icon <icon 14> stroke:color.action.primary   (cloud-upload)
  line <board> flex:row gap4 ai:center sz:auto/auto
    instruction <text> "Drag & drop your file here, or" text.body.regular color.text.primary
    browse <text> "browse files" text.body.strong color.text.link
  hint <text> "Supports .pem, .crt, .cer, .p12 and .pfx…" text.body.small color.text.muted
```
```
# Compact / Default
File drop area <board 480x56> flex:row gap12 pad0,16,0,16 ai:center jc:space-between sz:fix/fix (same bg/border/r as Large)
  text <board> flex:row gap10 ai:center sz:auto/auto
    icon chip <board 28x24> (as Large)
    line (as Large)
  hint <text> ".jar · max 50 MB" text.body.small color.text.muted
```
- **Drag over** (both sizes): bg:color.action.subtle, border dashed color.action.primary
- **Error** (both sizes): bg:color.status.error.bg, border dashed color.status.error.solid; icon chip bg:color.bg.surface, icon color.status.error.solid; instruction "File type not supported." color.status.error.fg; browse "Choose another file"
