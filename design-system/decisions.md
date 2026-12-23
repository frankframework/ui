# WeAreFrank! · Design System: decisions and rationale

> Export of the Penpot page "00 · Documentatie" (file "designsystem WIP"), translated: the page in Penpot is in Dutch.
> Working document · written while building · Phase 2 (Foundations) · 2026-09-30.
> Note: later sections partly replace older ones (for example §7 base 14px → §19 base 13px; the status names of §17 replace those of §11). When they conflict, the highest section and `tokens.css` win.

## 1 · Scope and audience
For application front ends (admin consoles, portals), not marketing sites. Audience: power users (technical, daily use, data-dense screens), but the UI must also be intuitive and accessible for less technical users. Mood: professional, but friendly and approachable. Tech stack: mainly Angular, one application in React, so the names of components and variants are framework-neutral and translate logically to code.

## 2 · Colour strategy: yellow is an accent, not a base
The brand yellow #FDC300 looks like a warning colour and is very in-your-face. So it is only an accent: logo, active navigation indicator, focus ring, small highlights. Never large areas; never a text colour on white (not enough contrast). The base of the UI is neutral (black/white + greys). On dark the yellow stands out nicely and may also be a text or icon accent.

## 3 · Neutral greys (slightly cool)
Deliberately a slightly cool grey: it balances the warm yellow, looks technical and professional, and avoids 'dirty' warm greys that clash with the yellow. 13 steps (0–950). Depth comes from borders + background tints, not from shadow.

## 4 · Action colour: indigo (#4F46E5)
Action buttons get a colour of their own, not yellow. Chosen: indigo. Why: indigo is the complementary (cool) counterpart of the warm yellow → the most visual separation, so an action is never confused with the yellow accent. A modern SaaS look that suits power-user tools, and it is far enough from the info blue. Light uses step 600, dark step 500 (one step lighter, to be readable on dark). Alternatives considered: classic blue (risk of confusion with info) and teal (risk of confusion with success).

## 5 · Semantic (status) colours, separate from the branding
Success = green (#16A34A). Warning = orange (#E8730E), deliberately away from the brand yellow and from red. Error = red (#DC2626). Info = sky blue (#0284C7), deliberately far from the indigo action colour so that 'information' and 'clickable' are not confused. There is no yellow status (it would clash with the brand accent). Status is never colour alone: always an icon or label too (worked out in phase 3).

## 6 · Light and dark mode through token themes
Two themes (Light/Dark) each activate a set of semantic tokens: roles such as bg, surface, text, border, action and status. Components only bind to those roles, so one component works in both modes by itself, with little maintenance. The raw colours (primitives) do not depend on the theme.

## 7 · Typography
Inter (Google Fonts) for the UI; JetBrains Mono for logs and code. A compact scale with a base of 14px, suited to data-dense screens. Line heights about 1.2–1.5; headings 16–28px.

## 8 · Shape: spacing, radius, borders
Spacing on a 4px grid with fine steps at the low end (2/4/8/12 … 64) for compact density. A small corner radius (default 5px) for a modern, tight look. No shadows (at most subtle on hover); depth through 1px borders and background tints.

## 9 · Token architecture and naming
Three layers: primitives (raw values) → semantic.light / semantic.dark (roles that refer to primitives) → themes. The names are token-like and translate one-to-one to CSS variables. Penpot uses dot notation (color.action.primary) instead of the slash of the assignment; logically the same as color/action/primary, and it translates to --color-action-primary.

## 10 · What there is now (end of phase 2)
Built in Penpot: 75 primitive tokens (colour/spacing/radius/borderwidth), 2×34 semantic role tokens, the themes Light + Dark, 10 typography styles as library assets, and the Foundations reference page (01). Next step: phase 3, status indicators and DTAP marking.

## 11 · Status indicators
Five statuses: Running (green ●), Starting (blue ◐), Warning (orange ▲), Failed (red ✕) and Stopped (grey ■). Every status always through colour + shape icon + label, so that it stays recognisable without colour (greyscale, colour blindness). Three levels in one component family: dot indicator (compact, for tables), badge/pill (default) and banner (prominent, at the top of a detail screen or as an empty state).

## 12 · DTAP marking
Principle: 'quiet environments, loud Production'. The text label (DEV/TEST/ACC/PROD) is the primary carrier; colour is a calm, technical hint without the meaning of a status or an alarm, and deliberately nothing from the red family, because that suggests a problem. Development = slate grey, Test = teal, Acceptance = violet. Production deliberately breaks with the whole family: solid black + white text + a thin yellow accent line → reads as 'serious / this is real', not as 'wrong'. Every environment has a top bar that escalates from a hairline (Dev/Test/Acc) to a fully solid bar (Production). That violet is near the indigo action, or teal near the success green, is no problem in practice: DTAP always appears as non-clickable chrome with a text label, in another context than buttons and status.

## 13 · State and next steps
End of phase 3. Added in Penpot: DTAP primitives (slate/teal/violet) + env role tokens in both themes, and page 02 (status indicators at 3 levels + DTAP chips and the top bar escalation in context). Next step: phase 4, components (buttons, search bar, cards, pop-ups, navigation).

## 14 · Components (phase 4)
Built as real Penpot variants (visible in the assets panel), with framework-neutral names. Button (Type × Size = 12 variants) with a visual state matrix (default/hover/active/focus/disabled; focus = 2px yellow ring). Search (State: default/focus/filled/disabled). Card (Type: basic/status/actions). Toast (Status: success/warning/error/info). Modal/dialog and navigation (side + top) as composed examples: the modal in a standard and a destructive variant; navigation with the yellow accent for the active state (left indicator in the side nav, underline in the top nav). Defaults: buttons and inputs Medium (34px), radius 5px, no shadows. Note: the icon slots in the navigation are still placeholders. Next step: phase 5, a representative example screen in light and dark.

## 15 · Example screens (phase 5)
Two real Cloud Portal screens rebuilt in the design system's style: (1) the Applications overview with application cards and, per application, the TAP environments as status dots (green = running, orange = warning, dashed grey = not deployed), and (2) the application detail page with a vertical TAP timeline, version information, CPU/RAM indicators and the Kubernetes replica bar. Restyled with Inter, our neutrals and surfaces (white cards with a 1px border instead of grey areas), status colours for the dots, and the yellow accent for the active navigation. A deliberate difference from the original: the active nav uses a yellow left indicator + dark text instead of yellow text on white (contrast). Nav and rail icons are still placeholders.

## 16 · Example screens: intuitiveness (merge with the Lovable prototype)
The two example screens were revised on the basis of a Lovable prototype, with a focus on intuitiveness. Overview: full-width application cards with a 3-column TAP panel per app (status dot + environment + status label · version), an 'X applications · N needs attention' summary, search at the top right, and a legend that explains the status colours. The status set was extended with 'Starting up' (blue) and 'Nothing deployed' (grey). Detail: a Version overview card with promotion context ('Test is ahead…'), and per environment a card with a status badge, an explanation in plain language ('All 3 copies have been running normally since…'), actions (Console / View details / Promote), and metrics with understandable labels: Running copies as blocks (each block = one copy), CPU/RAM with 'Comfortable / Busy / Near limit'. Promote connectors show the flow Test → Acceptance → Production. Design system choices in the merge: Lovable's dark action buttons → our indigo primary; the active nav as a subtle yellow-tinted pill; grey areas → white surfaces with a border.

## 17 · Status consistency (one canonical set)
The statuses were aligned with the product terms and applied consistently everywhere: Healthy (● green), Needs attention (▲ orange), Starting up (◐ blue), Failed (✕ red), Nothing deployed (○ grey). Every status = colour + shape icon + label. Applied to the status views (page 02), as a reusable Status component in the assets panel (page 03), and in both example screens (status dots in the TAP panels, the badges on the detail page and the legends). So the example screens use the same status language and style as the design system.

## 18 · Density: static vs web app
Front end distinguishes two contexts: static, informative sites (Docs, Reference, frankframework.org), which are calm, playful, for reading and read-only; and web applications for power users (FF! Flow, FF! Console, FC! Portal), which are complex, systematic, for configuring, with compact data that it is all about. In between are the in-between sites (FF! Insights, FF! Hub): static until you log in, and then an application.

Decision: do not maintain separate component sets. We add a second theme axis, density, with the values Compact and Comfortable, next to the existing mode axis (light/dark). In Penpot only one theme per theme group is active at a time, and groups are independent; so mode × density gives 4 combinations from one and the same component set. The current, compact style is the Compact baseline; Comfortable is the airier, more playful layer over it.

Applied to the three tiers: static sites run on Comfortable; web applications on Compact; in-between sites start on Comfortable and switch to Compact once, after login: one theme switch, the same components.

| Token | Compact (app) | Comfortable (static) |
|---|---|---|
| Text (body / heading) | 14 / 24 | 16 / 32 |
| Radius (control / card) | 5 / 8 | 10 / 14 |
| Control height | 32 | 44 |
| Padding (x / y) | 12 / 8 | 18 / 12 |
| Section gap | 24 | 40 |
| Heading font | Inter | Inter |
| Surface tint | white | soft warm (#FFFDF5) |

_(The table as in Penpot; the current token values are in `tokens.css`, among others body compact = 13, comfortable heading font = Poppins.)_

Implementation: two token sets, density.compact and density.comfortable (the same token names, other values), plus a theme group 'density'. Components bind their fontSize, radius, padding and gap to these tokens, so that a theme switch changes them live. Bound now: Text input, Information box and Chip (validated: switching to Comfortable makes the fields larger and rounder live). Still to do: make Toggle/Radio/Checkbox and the example screens density-aware.

When to make a separate component: only for really context-specific elements, such as a marketing hero (static only) or a dense data table with inline editing (app only). Shared atoms (button, input, chip, badge, checkbox …) stay one component, driven by the theme.

## 19 · DS v2: portal screens as the source (Nov 2026)
The iPaaS portal screens (page 04) are now the source for the design system. Components are rebuilt on the page "03 · Components"; the old set is on "99 · Archive (v1 components)".

Decisions of phase 1 (Foundations):
- Font: Inter (not Inter Tight). Base 13px. 7 styles + 2 mono: typography tokens text.* and text styles in the library.
- TEST environment: teal (color.env.test.*); the earlier wine variant is dropped.
- Control heights: sm 28 · md 32 · lg 40 (size.control.*). Icons 14/16/20 (size.icon.*).
- Radius stays sm 3 · md 5 · lg 8 · pill.
- Shadow only for overlays (shadow.overlay) and hover on clickable cards (shadow.hover). Scrim: color.overlay.scrim.
- New UI roles: color.nav.selected.bg, color.text.link, color.table.header.bg.
- Icons: Lucide v0.468, components "Icon / <name>", the same as @lucide/angular / lucide-react.

Next phases: 2 base components · 3 composed components · 4 app frame · 5 portal patterns · 6 convert screens + spec for front end.

## Neutrals back to cool (Dec 2026)

The primitive tokens `color.neutral.*` were warm (beige, for example 50 = #FCF8F5), against decision 1 and all the designs (pages 01–04 use the cool greys). Set back to the cool scale of the Foundations page (50 = #F8F9FA … 950 = #0D0F11); 450 (no swatch) = #9CA3AD, between 400 and 500. `border.control` (light) now refers to 500, as drawn. The library sets muted text in light to 600, because 500 does not reach WCAG AA on white (3.1:1).
