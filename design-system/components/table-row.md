# Table row
Props: State=Header|Default|Hover|Expanded
Width 960; `flex:column` = `row` + `divider <rectangle 1px> bg:color.border.default`.
```
# Header
row <board 960x40> flex:row ai:center sz:fill/fix bg:color.table.header.bg
  expand <board 40x40> pad0,0,0,16 (empty)
  Table cell Header "Name" (sz:fill)
  Table cell Header "Test" (140) · "Acceptance" (140) · "Production" (140)
  Table cell Header " " (64, actions column)
```
```
# Default
row <board 960x52> flex:row ai:center sz:fill/fix
  expand <board 40x52> pad0,0,0,16
    icon <icon 16> stroke:color.text.secondary   (chevron-right; chevron-down when expanded)
  Table cell Strong "db-password" (sz:fill)
  Table cell Check / Cross / Cross (140 each)
  Table cell Actions (64)
```
- **Hover**: row bg:color.bg.canvas
- **Expanded**: Default row, then:
```
expanded panel <board 960> flex:row pad16,24,16,24 sz:fill/auto bg:color.bg.canvas
  values <board 912> flex:column sz:fill/auto bg:color.bg.surface border:1 color.border.default r:5
    sub header <board 36> bg:color.table.header.bg: Table cell Header "Environment" (140) + "Value" (fill)
    env row <board 52> flex:row ai:center sz:fill/fix
      env <board 140> pad0,16: Env chip (sm)
      Table cell Mono "••••••••" (fill)   | or Muted "— No value set"
      actions flex:row gap8 pad0,16 jc:end: Button Secondary / sm "Show", "Edit", Button Danger outline / sm "Delete"   | or Button Primary / sm "Add"
    divider … (one env row per TEST / ACC / PROD)
```
