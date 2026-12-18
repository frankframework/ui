# Page header
Props: Type=Application|Detail|Overview
```
# Application
Page header <board 1063x82> flex:column gap8 ai:start sz:fix/auto tok[gap=space.2]
  Breadcrumb (2 levels)   → breadcrumb.md
  title-row <board> flex:row gap16 ai:center jc:space-between sz:fill/auto tok[gap=space.4]
    title-group <board> flex:column gap4 ai:start sz:auto/auto tok[gap=space.1]
      title <text> "Documenten2Archief" text.title.page color.text.primary
      meta <text> "Frank!Framework" text.body.regular color.text.secondary
```
```
# Detail
Page header flex:column gap8
  Breadcrumb (2 levels: app › env)
  title-row flex:row gap16 ai:center jc:space-between
    title-group flex:row gap16 ai:center
      Env chip (TEST / md)
      title <text> text.title.page color.text.primary
      Status badge (Needs attention / md)
    actions flex:row gap12 tok[gap=space.3]
      Button Secondary / md, icon-leading (rotate-ccw) "Restart"
      Button Secondary / md "Console" + icon-trailing (external-link)
```
```
# Overview
Page header flex:row gap16 ai:center jc:space-between sz:fix/auto
  title-group flex:column gap4
    title <text> "Applications" text.title.page color.text.primary
    meta <text> "2 applications" text.body.small color.text.secondary
  actions flex:row gap12
    Button Primary / md, icon-leading (plus) "Create application"
```
