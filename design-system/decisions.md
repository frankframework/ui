# WeAreFrank! · Design System — Beslissingen & rationale

> Export van Penpot-pagina "00 · Documentatie" (bestand "designsystem WIP").
> Werkdocument · vastgelegd tijdens opbouw · Fase 2 (Foundations) · 2026-09-30.
> Let op: oudere secties zijn deels achterhaald door latere (bv. §7 base 14px → §19 base 13px; §17 statusnamen vervangen §11). Bij conflict geldt de hoogste sectie en `tokens.css`.

## 1 · Scope & doelgroep
Voor applicatie-frontends (beheerconsoles, portals) — geen marketingsites. Doelgroep: power-users (technisch, dagelijks gebruik, data-dichte schermen), maar de UI moet ook intuïtief en toegankelijk zijn voor minder technische gebruikers. Sfeer: professioneel, maar vriendelijk en toegankelijk. Techstack: primair Angular, één applicatie in React — naamgeving van componenten/varianten framework-neutraal en logisch naar code te vertalen.

## 2 · Kleurstrategie: geel is accent, geen basis
Het brandgeel #FDC300 lijkt op een warning-kleur en is erg in-your-face. Daarom uitsluitend als accent: logo, actieve navigatie-indicator, focus-ring, kleine highlights. Nooit grote vlakken; nooit als tekstkleur op wit (contrast onvoldoende). De basis van de UI is neutraal (zwart/wit + grijsschaal). Op donker knalt het geel mooi en mag het ook als tekst-/icoon-accent.

## 3 · Neutrale grijsschaal (licht koel)
Bewust een licht koele grijstint: die balanceert het warme geel, oogt technisch/professioneel en voorkomt 'vuile' warme grijzen die met het geel vloeken. 13 stappen (0–950). Diepte komt van borders + achtergrondtinten, niet van schaduw.

## 4 · Actiekleur: Indigo (#4F46E5)
Actieknoppen krijgen een eigen kleur, niet geel. Gekozen: indigo. Onderbouwing: indigo is de complementaire (koele) tegenhanger van het warme geel → maximale visuele scheiding, zodat een actie nooit met het gele accent wordt verward. Modern/SaaS-uitstraling die past bij power-user tools, en het ligt ver genoeg van de info-blauw. Light gebruikt stap 600, dark stap 500 (een stap lichter voor leesbaarheid op donker). Overwogen alternatieven: klassiek blauw (risico op verwarring met info) en teal (risico op verwarring met success).

## 5 · Semantische (status)kleuren — los van branding
Success = groen (#16A34A). Warning = oranje (#E8730E), bewust weg van het brandgeel én van rood. Error = rood (#DC2626). Info = sky-blauw (#0284C7), bewust ver van de indigo-actiekleur zodat 'informatie' en 'klikbaar' niet worden verward. Er is geen gele status (zou botsen met het brand-accent). Status is nooit alleen kleur: altijd ook icoon of label (uitwerking in fase 3).

## 6 · Light & dark mode via token-thema's
Twee thema's (Light/Dark) activeren elk een set semantische tokens — rollen zoals bg, surface, text, border, action en status. Componenten binden alleen aan die rollen, dus één component werkt automatisch in beide modes; onderhoudsarm. De ruwe kleuren (primitives) zijn thema-onafhankelijk.

## 7 · Typografie
Inter (Google Fonts) voor de UI; JetBrains Mono voor logs/code. Compacte schaal met base 14px, geschikt voor data-dichte schermen. Regelhoogtes ca. 1.2–1.5; koppen 16–28px.

## 8 · Vormgeving: spacing, radius, borders
Spacing op een 4px-grid met fijne stappen aan de onderkant (2/4/8/12 … 64) voor compacte dichtheid. Kleine hoekradius (default 5px) voor een moderne, strakke look. Geen schaduwen (hoogstens subtiel bij hover); diepte via 1px borders en achtergrondtinten.

## 9 · Token-architectuur & naamgeving
Drie lagen: primitives (ruwe waarden) → semantic.light / semantic.dark (rollen die naar primitives verwijzen) → thema's. Naamgeving is token-achtig en 1-op-1 naar CSS-variabelen te vertalen. Penpot gebruikt punt-notatie (color.action.primary) i.p.v. de slash uit de opdracht; logisch identiek aan color/action/primary en vertaalt naar --color-action-primary.

## 10 · Wat staat er nu (einde fase 2)
Gebouwd in Penpot: 75 primitive-tokens (kleur/spacing/radius/borderwidth), 2×34 semantische rol-tokens, thema's Light + Dark, 10 typografie-stijlen als library-assets, en de Foundations-referentiepagina (01). Volgende stap: fase 3 — statusindicatoren & DTAP-markering.

## 11 · Statusindicatoren
Vijf statussen: Running (groen ●), Starting (blauw ◐), Warning (oranje ▲), Failed (rood ✕) en Stopped (grijs ■). Elke status altijd via kleur + vorm-icoon + label, zodat de status ook zonder kleur herkenbaar blijft (grijstinten/kleurenblind). Drie niveaus in één component-familie: dot-indicator (compact, voor tabellen), badge/pill (default) en banner (prominent, voor bovenaan een detailscherm of als empty-state).

## 12 · DTAP-markering
Principe: 'rustige omgevingen, luide Productie'. Het tekstlabel (DEV/TEST/ACC/PROD) is de primaire drager; kleur is een kalme, technische hint zonder status- of alarmbetekenis — bewust géén rood-familie, want dat suggereert een probleem. Development = slate-grijs, Test = teal, Acceptance = violet. Productie wijkt bewust af van de hele familie: solide zwart + witte tekst + dunne gele accentlijn → leest als 'serieus / dit is echt', niet als 'fout'. Elke omgeving heeft een topbalk die escaleert van hairline (Dev/Test/Acc) naar een volledig solide balk (Productie). Eventuele nabijheid van violet↔indigo-actie of teal↔success-groen is in de praktijk geen probleem: DTAP verschijnt altijd als niet-klikbare chrome met tekstlabel, in een andere context dan knoppen/status.

## 13 · Stand & vervolg
Einde fase 3. Toegevoegd in Penpot: DTAP-primitives (slate/teal/violet) + env-rol-tokens in beide thema's, en pagina 02 (statusindicatoren in 3 niveaus + DTAP-chips en topbalk-escalatie in context). Volgende stap: fase 4 — componenten (buttons, search bar, cards, pop-ups, navigatie).

## 14 · Componenten (fase 4)
Gebouwd als echte Penpot-varianten (zichtbaar in de assets-panel), framework-neutraal benoemd. Button (Type × Size = 12 varianten) met visuele state-matrix (default/hover/active/focus/disabled; focus = 2px gele ring). Search (State: default/focus/filled/disabled). Card (Type: basic/status/actions). Toast (Status: success/warning/error/info). Modal/dialog en navigatie (side + top) als samengestelde voorbeelden: modal in standaard- en destructieve variant; navigatie met het gele accent voor de actieve state (links-indicator in de side-nav, underline in de top-nav). Defaults: knoppen/inputs Medium (34px), radius 5px, geen schaduwen. NB: de icoon-slots in de navigatie zijn nu nog placeholders. Volgende stap: fase 5 — representatief voorbeeldscherm in light én dark.

## 15 · Voorbeeldschermen (fase 5)
Twee echte Cloud Portal-schermen nagebouwd in de design-system-stijl: (1) Applications-overzicht met applicatiekaarten en per applicatie de TAP-omgevingen als statusbolletjes (groen = running, oranje = warning, grijs-gestippeld = niet gedeployed), en (2) de applicatie-detailpagina met verticale TAP-tijdlijn, versie-informatie, CPU/RAM-indicatoren en de Kubernetes-replica-balk. Herstyled met Inter, onze neutrals en surfaces (witte kaarten met 1px border i.p.v. grijze vlakken), statuskleuren voor de bolletjes, en het gele accent voor de actieve navigatie. Bewuste afwijking t.o.v. het origineel: de actieve nav gebruikt een gele links-indicator + donkere tekst i.p.v. gele tekst op wit (contrast). Nav-/rail-iconen zijn nog placeholders.

## 16 · Voorbeeldschermen — intuïtiviteit (merge met Lovable-prototype)
De twee voorbeeldschermen zijn herzien op basis van een Lovable-prototype, met focus op intuïtiviteit. Overzicht: volledige-breedte applicatiekaarten met per app een 3-koloms TAP-paneel (statusbolletje + omgeving + statuslabel · versie), een 'X applications · N needs attention'-samenvatting, search rechtsboven, en een legenda die de statuskleuren uitlegt. Statusset uitgebreid met 'Starting up' (blauw) en 'Nothing deployed' (grijs). Detail: een Version overview-kaart met promotie-context ('Test is ahead…'), en per omgeving een kaart met status-badge, mensentaal-uitleg ('All 3 copies have been running normally since…'), acties (Console / View details / Promote), en metrics met begrijpelijke labels: Running copies als blokjes (elk blok = één kopie), CPU/RAM met 'Comfortable / Busy / Near limit'. Promote-connectoren tonen de flow Test → Acceptance → Production. Design-system-keuzes bij de merge: Lovable's donkere actieknoppen → onze indigo primary; de actieve nav als subtiele geel-getinte pill; grijze vlakken → witte surfaces met border.

## 17 · Status-consistentie (één canonieke set)
De statussen zijn gelijkgetrokken naar de product-termen en overal consistent toegepast: Healthy (● groen), Needs attention (▲ oranje), Starting up (◐ blauw), Failed (✕ rood), Nothing deployed (○ grijs). Elke status = kleur + vorm-icoon + label. Toegepast op de status-weergaven (pagina 02), als herbruikbaar Status-component in de assets-panel (pagina 03), én in beide voorbeeldschermen (statusbolletjes in de TAP-panelen, de badges op de detailpagina en de legenda's). Hierdoor gebruiken de voorbeeldschermen dezelfde statustaal en -stijl als het design system.

## 18 · Density: static vs web-app
Frontend onderscheidt twee contexten: statische, informatieve sites (Docs, Reference, frankframework.org) — rustig, speels, leesgericht, read-only — en web-applicaties voor power-users (FF! Flow, FF! Console, FC! Portal) — complex, systematisch, configuratief, met compacte data waar het om draait. Daartussen zit een inbetween-fase (FF! Insights, FF! Hub): een site die statisch is tot je inlogt en dan verandert in een applicatie.

Besluit: géén aparte componentsets onderhouden. We voegen een tweede thema-as toe — density, met de waarden Compact en Comfortable — náást de bestaande mode-as (light/dark). In Penpot is per thema-groep maar één thema tegelijk actief, en groepen zijn onafhankelijk; dus mode × density levert 4 combinaties op uit één en dezelfde componentset. De huidige, compacte stijl is de Compact-baseline; Comfortable is de luchtigere, speelsere laag eroverheen.

Toepassing op de drie tiers: statische sites draaien op Comfortable; web-applicaties op Compact; inbetween-sites starten op Comfortable en schakelen ná login één keer naar Compact — één themawissel, dezelfde componenten.

| Token | Compact (app) | Comfortable (static) |
|---|---|---|
| Tekst (body / heading) | 14 / 24 | 16 / 32 |
| Radius (control / card) | 5 / 8 | 10 / 14 |
| Control-hoogte | 32 | 44 |
| Padding (x / y) | 12 / 8 | 18 / 12 |
| Section-gap | 24 | 40 |
| Heading-font | Inter | Inter |
| Surface-tint | wit | zacht warm (#FFFDF5) |

_(Tabel zoals in Penpot; de actuele tokenwaarden staan in `tokens.css` — o.a. body compact = 13, comfortable heading-font = Poppins.)_

Implementatie: twee token-sets density.compact en density.comfortable (dezelfde tokennamen, andere waarden) plus een thema-groep ‘density’. Componenten binden hun fontSize, radius, padding en gap aan deze tokens, zodat een themawissel ze live omzet. Nu gebonden: Text input, Information box en Chip (gevalideerd: wisselen naar Comfortable maakt de velden live groter en ronder). Nog te doen: Toggle/Radio/Checkbox en de voorbeeldschermen density-bewust maken.

Wanneer wél een apart component: alleen voor echt context-specifieke elementen — een marketing-hero (static-only) of een dichte data-tabel met inline-edit (app-only). Gedeelde atomen (button, input, chip, badge, checkbox …) blijven één component, thema-gedreven.

## 19 · DS v2 — portal-schermen als bron (nov 2026)
De iPaaS-portal-schermen (pagina 04) zijn nu de bron voor het design system. Componenten worden opnieuw opgebouwd op pagina "03 · Components"; de oude set staat op "99 · Archive (v1 components)".

Besluiten fase 1 (Foundations):
- Font: Inter (niet Inter Tight). Base 13px. 7 stijlen + 2 mono — typography-tokens text.* én tekststijlen in de library.
- TEST-omgeving: teal (color.env.test.*) — de eerdere wijn-variant vervalt.
- Control-hoogtes: sm 28 · md 32 · lg 40 (size.control.*). Iconen 14/16/20 (size.icon.*).
- Radius blijft sm 3 · md 5 · lg 8 · pill.
- Schaduw alléén voor overlays (shadow.overlay) en hover op klikbare kaarten (shadow.hover). Scrim: color.overlay.scrim.
- Nieuwe UI-rollen: color.nav.selected.bg, color.text.link, color.table.header.bg.
- Iconen: Lucide v0.468, componenten "Icon / <naam>", gelijk aan @lucide/angular / lucide-react.

Volgende fasen: 2 basiscomponenten · 3 samengestelde componenten · 4 app-frame · 5 portal-patronen · 6 schermen omzetten + spec voor FE.

## Neutrals terug naar koel (dec 2026)

De primitive-tokens `color.neutral.*` waren warm (beige, b.v. 50 = #FCF8F5), in strijd met besluit 1 en met alle ontwerpen (pagina 01–04 gebruiken de koele grijzen). Teruggezet naar de koele schaal van de Foundations-pagina (50 = #F8F9FA … 950 = #0D0F11); 450 (geen swatch) = #9CA3AD, tussen 400 en 500. `border.control` (light) wijst nu naar 500, zoals getekend. De library zet muted tekst in light op 600, want 500 haalt geen WCAG AA op wit (3,1:1).
