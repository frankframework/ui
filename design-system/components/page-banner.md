# Page banner
Props: Tone=Warning|Error|Info|Success
```
# Warning
Page banner <board 800x66> flex:row gap12 pad12,16,12,16 ai:start jc:start sz:fix/auto bg:color.status.warning.bg border:1 color.status.warning.border r:5
  icon <icon 16> stroke:color.status.warning.solid
  text <board 740x42> flex:column gap2 ai:start sz:fill/auto
    title <text> "Needs attention" text.body.strong color.status.warning.fg
    message <text> "Two replicas are not ready and RAM is ne…" text.body.regular color.text.primary
```
Other tones: replace `warning` with `error` / `info` / `success` in bg, border, icon (solid) and title (fg). Message stays color.text.primary.
Example titles: Error "Certificate expired", Info "Maintenance window", Success "Configuration applied".
