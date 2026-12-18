# Env chip
Props: Env=DEV|TEST|ACC|PROD; Size=sm|md
```
# DEV / sm
Env chip <board 52x20> flex:row gap6 pad0,8,0,8 ai:center jc:start sz:auto/fix bg:color.env.dev.bg border:1 color.env.dev.border r:5
  dot <ellipse 6x6> bg:color.env.dev.solid
  label <text> "DEV" text.label color.env.dev.fg
```
- **md**: height 24 (otherwise identical)
- **TEST / ACC**: same pattern with color.env.test.* / color.env.acc.*
- **PROD**: bg:color.env.prod.bar, no border, dot color.env.prod.accent, label "PRODUCTION" color.env.prod.onBar
