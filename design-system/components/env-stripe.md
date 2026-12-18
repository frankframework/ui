# Env stripe
Props: Env=DEV|TEST|ACC|PROD
```
# DEV
Env stripe <board 600x4> flex:row sz:fix/fix bg:color.env.dev.solid
```
- **TEST**: bg:color.env.test.solid
- **ACC**: bg:color.env.acc.solid
- **PROD**: height 6, bg:color.env.prod.bar, plus child `accent <board 600x2> bg:color.env.prod.accent`
