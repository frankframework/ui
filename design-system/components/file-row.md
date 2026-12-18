# File row
Props: State=Valid|Invalid|Current
```
# Valid
File row <board 480x62> flex:row pad12,16,12,16 ai:center jc:space-between sz:fix/auto bg:color.bg.surface border:1 color.border.default r:5
  file <board> flex:row gap12 ai:center sz:auto/auto
    File type tag "JAR"   → file-type-tag.md
    info <board> flex:column gap0 sz:auto/auto
      name <text> "documenten2archief-1.2.0.jar" text.body.strong color.text.primary
      meta <text> "24.3 MB" text.body.small color.text.secondary
  status <board> flex:row gap8 ai:center sz:auto/auto
    Tag Success with icon-leading <icon 12> (check) "Format valid"
    action <board 76x28> flex:row gap6 pad0,12,0,12 ai:center jc:center sz:auto/fix r:radius.md tok[height=size.control.sm]
      label <text> "Remove" text.body.strong color.text.link
```
- **Invalid**: border color.status.error.border; Tag Error "Invalid format" (no icon)
- **Current**: meta "Uploaded 7 Aug 2026"; no Tag; action label "Replace"
