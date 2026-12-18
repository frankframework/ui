# Breadcrumb
Props: Levels=2|3|4
```
# 2
Breadcrumb <board 221x18> flex:row gap6 pad0,0,0,0 ai:center jc:start sz:auto/auto
  link <text> "Applications" text.body.small color.text.secondary
  separator <icon 12> stroke:color.text.muted
  current <text> "Documenten2Archief" text.body.smallStrong color.text.primary
```
- **3** (+2 nodes): same pattern, repeated `link` + `separator` before `current`.
- **4** (+4 nodes): same pattern, two `link` + `separator` pairs before `current`.
