# Table cell
Props: Type=Header|Text|Strong|Mono|Muted|Check|Cross|Dash|Actions
Base: `<board 160x52> flex:row gap8 pad0,16,0,16 ai:center jc:start sz:fix/fix` (Header: height 40).

| Type | content |
|---|---|
| Header | bg color.table.header.bg; text text.body.smallStrong color.text.secondary |
| Text | text.body.regular color.text.primary |
| Strong | text.body.strong color.text.primary |
| Mono | text.mono.regular color.text.primary |
| Muted | "— No value set" text.body.regular color.text.muted |
| Check | icon 16 (check) stroke color.status.success.solid |
| Cross | icon 16 (x) stroke color.status.error.solid |
| Dash | "—" text.body.regular color.text.muted |
| Actions | jc:end; Icon button Danger / sm (trash-2) |
