# Key-value row
Props: Value=Text|Mono|With tag
```
# Text
Key-value row <board 440x44> flex:row gap0 pad0,16,0,16 ai:center jc:start sz:fix/fix
  key <board 160x18> flex:row sz:fix/auto
    key <text> "Framework" text.body.small color.text.secondary
  value <board 27x20> flex:row gap10 ai:center sz:auto/auto
    value <text> "10.3" text.body.strong color.text.primary
```
- **Mono**: value text.mono.small color.text.primary
- **With tag**: value contains a Tag (Success tone, see tag.md)
