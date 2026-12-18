# Sidebar
Props: Level=Environment|Application
```
# Environment
Sidebar <board 248x720> flex:column gap16 pad24,16,24,16 ai:start jc:start sz:fix/fix bg:color.bg.surface border:1 color.border.default tok[gap/pLeft/pRight=space.4, pTop/pBottom=space.5]
  back-link <board> flex:row gap4 ai:center tok[gap=space.1]
    icon <icon 14> stroke:color.text.link   (arrow-left)
    label <text> "Applications" text.body.smallStrong color.text.link
  app <board> flex:row gap8 ai:center tok[gap=space.2]
    App logo (Frank!Framework / 40)
    meta <board> flex:column gap2 tok[gap=space.05]
      name <text> "Documenten2Archief" text.title.card color.text.primary
      type <text> "Frank!Framework" text.body.small color.text.muted
  divider <board 1px> sz:fill/fix bg:color.border.default
  nav <board> flex:column gap4 sz:fill/auto tok[gap=space.1]
    Nav item Selected "Overview" (sz:fill)   → nav-item.md
    Nav item Default "Resources"
    Nav item Default "Logs"
  divider
```
- **Application**: nav items = "Environments" (Selected), "Secret aliases", "Certificates", "Properties", "Configurations", "Settings"
