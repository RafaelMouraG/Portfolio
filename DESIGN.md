---
name: Rafael Moura — Carta de trabalho
description: A personal portfolio set as an IBGE-style topographic sheet, with real geography, a logarithmic scale bar and printed-map plates.
colors:
  paper: "#f4f5f0"
  paper-hi: "#fbfbf8"
  paper-sunk: "#e8eae2"
  ink: "#1b1d1a"
  ink-2: "#3e433c"
  ink-3: "#5a6058"
  line: "#cdd0c6"
  line-strong: "#8f948b"
  sepia: "#87461a"
  contour: "#c9a383"
  contour-index: "#a9764f"
  hydro: "#1b59a3"
  hydro-tint: "#d6e4f1"
  veg: "#dde9cf"
  veg-deep: "#c9ddb5"
  veg-ink: "#2e5f24"
  road: "#b3241b"
  road-tint: "#f3dcd8"
typography:
  display:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(3rem, 7vw, 5.5rem)"
    fontWeight: 700
    lineHeight: 0.92
    letterSpacing: "-0.03em"
    fontVariation: "\"wdth\" 112"
  headline:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontVariation: "\"wdth\" 108"
  title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  body-sm:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "15.5px"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.43
  scale-figure:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 650
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontFeature: "\"tnum\" 1"
    fontVariation: "\"wdth\" 118"
  region-lettering:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    letterSpacing: "0.32em"
    fontVariation: "\"wdth\" 112"
  water-lettering:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 450
rounded:
  none: "0px"
  hairline: "1px"
  max: "2px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "36px"
  section: "96px"
components:
  button-primary:
    backgroundColor: "{colors.road}"
    textColor: "#ffffff"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-hi}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  button-ink-hover:
    backgroundColor: "{colors.road}"
    textColor: "{colors.paper-hi}"
  button-keycap:
    backgroundColor: "{colors.paper-hi}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  button-keycap-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-hi}"
  toggle:
    backgroundColor: "{colors.paper-hi}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "4px 10px"
  toggle-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-hi}"
  link:
    textColor: "{colors.hydro}"
  nav-bar:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-2}"
    height: "56px"
  sheet-frame:
    backgroundColor: "{colors.paper-hi}"
    rounded: "{rounded.none}"
    padding: "36px"
  map-inset:
    backgroundColor: "{colors.paper-hi}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  reserved-slot:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.none}"
    padding: "24px 20px"
---

# Design System: Rafael Moura — Carta de trabalho

## Overview

**Creative North Star: "The Topographic Sheet"**

The whole site is printed as a carta topográfica in the IBGE tradition: a light map-paper ground, five printing plates (black for lettering and line, sepia for relief and scale, blue for water and links, green for vegetation fills, red for roads and the route), a double neatline around the sheet, graticule crosses with degree values in the margin, and an alternating black and white scale bar. Content behaves like map content: projects are placed by real geography (western Bahia to Belo Horizonte) and by the physical scale their problem lives at, from a 10 cm leaf to a 786 km orbit, on a logarithmic bar that runs 10 cm to 1,000 km.

Density is that of a well-set reference sheet: generous whitespace inside ruled frames, information carried by hairlines and tables rather than by containers. One variable family (Archivo, with a width axis) does every job; character comes from map-lettering conventions (spaced caps for regions, italic for water, wide tabular figures for scales), not from a second typeface. Surfaces are flat paper; depth is drawn (contours, hypsometric tint, insets), never cast.

The sheet is honest about what it shows: relief is schematic and labelled as schematic, the BA to BH route is a straight dashed line labelled "em linha reta", projects without a physical scale say "sem escala" / "not to scale", and missing evidence appears as a dashed "Espaço reservado" slot, never as a fabricated image or quote. There is no dark theme.

**Key Characteristics:**
- Light map-paper ground with a pure-white sheet (`paper-hi`) inside a double neatline.
- Five-plate palette with strict plate roles; no hue outside the plates except the NDVI data ramp.
- One family, Archivo variable, with width (`wdth`) as the expressive axis.
- Square corners (0–2px), no shadows, hairline rules as structure.
- Map conventions as UI: scale bars, locators, graticule, leader lines, label halos.
- One orchestrated draw-in of contours on load; static under reduced motion.

## Colors

A printed-map palette: neutral greenish paper and black plate, with four thematic plates each locked to one cartographic meaning.

### Primary
- **Road Red** (#b3241b): the road plate. Used for the primary action (CV button), the dashed BA→BH route and its distance label, map pins, scale-bar tick triangles, the locator pointer, and the measured "after" result figure in result tables. Hover state for ink buttons and plain list links. Its tint (`road-tint`, #f3dcd8) marks rejected rows in data tables and the alert toggle.

### Secondary
- **Hydrography Blue** (#1b59a3): the water plate. Rivers, the Três Marias reservoir outline, italic water names, every inline text link (underlined), and the focus ring. `hydro-tint` (#d6e4f1) fills water bodies and text selection.

### Tertiary
- **Relief Sepia** (#87461a): the contour plate's lettering colour. All scale figures, region names in spaced caps, the A–B terrain profile line, category tags, scale values in sheet indexes. Contours themselves use **Contour Tan** (#c9a383) at 0.7px and **Index Contour** (#a9764f) at 1.3px every 500 m.
- **Vegetation Green** (#dde9cf / `veg-deep` #c9ddb5): large area fills only: hover wash on sheet rows (`veg` at 55%), adjoining-sheet hover, diagram fills. **Vegetation Ink** (#2e5f24) is its text-strength partner for "accepted"/OK states and the dense end of the NDVI ramp.

### Neutral
- **Map Paper** (#f4f5f0): page ground, nav bar, reserved slots.
- **Sheet White** (#fbfbf8): the sheet inside the neatline, feature articles, insets, map base, label halos.
- **Sunk Paper** (#e8eae2): recessed wells in lab demos.
- **Black Plate** (#1b1d1a): all primary text, neatlines, 1px frame borders, scale-bar black segments, pressed toggles.
- **Ink 2** (#3e433c): secondary text, body copy under titles, nav links at rest.
- **Ink 3** (#5a6058): tertiary text, graticule crosses, dashed placeholder borders, struck-through superseded figures.
- **Rule** (#cdd0c6) and **Strong Rule** (#8f948b): hairline dividers between rows (`line-strong`) and quieter diagram strokes (`line`).

### Named Rules
**The Plate Rule.** Every colour belongs to a plate and a plate means one thing. Blue is water, links and focus; sepia is relief and scale; green is area; red is road, route, pins and the single primary action. A new element picks its plate by meaning, never by taste.

**The One Road Rule.** Road red fills at most one button per view (the primary action). Elsewhere it appears as line, marker or figure, not as a second filled surface.

## Typography

**Display Font:** Archivo (variable, `wdth` axis, roman and italic) with Helvetica Neue, Arial
**Body Font:** Archivo, same family
**Label/Mono Font:** Archivo with tabular figures; there is no monospace face (`font-mono` resolves to Archivo).

**Character:** One grotesque stretched and condensed like map lettering: wide and heavy for the name and scale figures, normal width for reading, italic only for water.

### Hierarchy
- **Display** (700, clamp(3rem, 7vw, 5.5rem), 0.92, width 112%): the name H1 on the home sheet. Case pages use the same treatment at clamp(2.5rem, 6vw, 4.5rem), width 110%.
- **Headline** (700, 2.25rem → 3rem, width 108%, −0.02em): section heads such as "Projetos, por escala"; the About title at 600, 1.875rem → 2.25rem.
- **Title** (600, 1.5rem, −0.01em): sheet-row titles, case section titles, secondary section heads.
- **Body** (400, 1.125rem, 1.625; case articles 1.7): lead paragraphs, max 56–62ch. **Body small** (15.5px, 1.625) for descriptions, max 62–68ch.
- **Label** (600, 0.875rem): table headers, figure numbers ("Figura 1."), definition terms, "Fora da régua física". Sentence case, no tracking.
- **Scale figure** (650, width 118%, tabular, sepia): "10 cm", "1 m", "786 km"; 1.875–2.25rem in rows, 3.75–4.5rem on the feature article, 0.875rem on scale-bar ticks.
- **Map lettering**: regions in spaced caps (500, width 112%, 0.32em, sepia, 14px); water in italic (450, hydro, 13–15px); places upright (600–700, ink, 14–17px); graticule values 600, 12px, tabular.

### Named Rules
**The One Family Rule.** Archivo does everything. Hierarchy comes from weight, width (100–118%) and size; never introduce a mono or a second display face.

**The Lettering Convention Rule.** Spaced caps are reserved for regions and relief on the map. Italic is reserved for water. Any other uppercase tracked label is out of system.

**The Twelve Pixel Floor.** No rendered text below 12px, including map lettering at mobile widths (map labels step up via `max-sm` sizes, e.g. 12→15px, 15→18px) and scale-bar decade labels.

## Layout

The home opens on one full-width sheet: a double neatline frame (max 80rem) holding the map at full bleed, an identity panel set into its top-left corner on desktop (max 33rem, 1px ink border, 36px padding), and a collar strip along the bottom edge carrying the logarithmic scale bar and the off-ruler list. On mobile the identity panel stacks above the map, the map becomes a 34rem crop, and the sheet keeps its neatline with 12px page margins.

Below the sheet the page is a single 80rem column (16–24px gutters) of sections separated by 80–96px and introduced by a 2px ink rule. Sections use a label column plus text column at desktop (19rem / 1fr for the current role, 14rem / 1fr on case articles, 1fr / 22rem for about and timeline). Case pages narrow to 72rem.

Lists are ruled, not boxed: sheet rows sit between 1px rules with 28px vertical padding, on a 9rem / 1fr / 15rem / 2rem grid at desktop (scale figure + locator, title + description, result, arrow), collapsing to two columns at `sm` and one below.

Text measure is capped everywhere (56–68ch). Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty`.

## Elevation & Depth

Flat. The system has no shadows: all shadow tokens resolve to `none`. Depth is drawn the way a map draws it: contour lines and a six-band hypsometric tint for terrain, a double neatline (1px inner, 2.5px outer at 5px offset) for the sheet edge, and 1px ink or strong-rule borders for insets. Layering is tonal: page `paper`, sheet `paper-hi`, wells `paper-sunk`.

### Named Rules
**The Printed Sheet Rule.** Nothing floats above the paper. If an element needs separation, give it a rule or a frame, not a shadow.

## Shapes

Square. Radii are capped at 2px system-wide (sm 0, md 1px, lg and above 2px), so even inherited rounded utilities render as nearly sharp corners. Frames are 1px black plate lines; the sheet itself gets the double neatline. Section openers use a 2px ink top rule. Dashed strokes carry meaning: the dashed road-red route (12/7), dashed scale segments in a locator for projects off the physical ruler, and dashed 2px ink-3 borders for reserved evidence slots. Map markers are geometric: a filled red dot inside a red ring for settlements, a black square for Brasília, downward red triangles for scale ticks.

## Components

### Buttons
Flat printed blocks with a 1px border; colour inversion on hover, 140ms.
- **Shape:** square (0px).
- **Primary (CV / live demo):** road red fill, white 0.95rem semibold text, 10px 16px, leading 16px icon. Hover: ink fill and border.
- **Ink (open the case study):** ink fill, sheet-white text, trailing arrow. Hover: road red.
- **Keycap (copy email, secondary links):** sheet-white fill, 1px ink border, ink text. Hover: inverts to ink fill. Copy email swaps its label and icon to a confirmation for 2.2s and falls back to a `mailto` link if copying fails.

### Links
Hydrography blue, 1px underline at 0.2em offset, 0.95rem medium in action rows. Row-level links (sheet rows, adjoining sheets) underline only the title on hover and wash the row in vegetation green.

### Toggles (lab demos)
Square, 1px ink border, 12px medium text, 4px 10px. Pressed (`aria-pressed`): ink fill, sheet-white text. Semantic variants use their plate: OK (veg fill, veg-ink border), alert (road-tint fill, road border), sepia.

### Navigation (sheet collar)
Sticky 56px bar on map paper with a 1px ink bottom rule. Name at left in bold, width 112%. Links 0.95rem medium in ink-2, hover road red; the current page is ink with a 2px underline. Search (⌘K) and language switch are 32px keycap boxes. On small screens Colophon and Contact drop out; search collapses to its icon.

### Sheet Frame (neatline)
The page-level container for the home hero and the case header: sheet-white, double neatline, internal sections divided by 1px ink rules.

### Scale Bar (signature)
A logarithmic bar from 10 cm to 1,000 km in seven alternating black/white segments, 10px tall in a 1px ink frame, decade labels below at 12px tabular (odd decades hidden on mobile). Project ticks above it are red triangles with the project name in ink and its scale in sepia; on mobile names move to a list beneath the bar. Projects without a physical scale sit in a separate "Fora da régua física" list with "sem escala" / "not to scale" or a time scale ("10 ms"). Hovering or focusing a tick, pin or off-ruler entry dims every other `data-escala` mark to 38% opacity across map, bar and sheet rows.

### Locator (signature)
A miniature of the scale bar (140×14 viewBox, max 8.5rem) with a red pointer at the project's scale and the region name in sepia small caps (12px, 0.12em). Off-ruler projects show dashed, unfilled segments plus "fora da régua física".

### Topographic Map (signature)
Real hydrography (São Francisco, Grande, das Velhas, Três Marias) over schematic marching-squares contours at 100 m equidistance, a six-band hypsometric tint, graticule crosses with margin degree values, and settlement pins with leader lines to stacked project labels (name in ink, scale in sepia). All map lettering carries a 4px sheet-white halo (`paint-order: stroke`). The map generalises on mobile: secondary rivers, regions, leader lines and the route label are hidden, and remaining labels step up in size.

### Reserved Slot
Missing evidence (client screenshots, quotes) is shown as a 2px dashed ink-3 box on map paper with "Espaço reservado" / "Reserved slot" in semibold and a one-line description of what will go there.

### Insets and Figures
Demos and diagrams sit in map insets: sheet-white, 1px strong-rule or ink frame, tabular figures, with a figcaption under a hairline that begins "Figura N." in semibold ink.

### Terrain Profile (footer)
A schematic A–B elevation profile from western Bahia to Belo Horizonte, sepia line over hairline grid, the São Francisco crossing marked in blue italic, captioned "perfil esquemático, relevo exagerado".

### Motion
One orchestrated draw-in on load: contours and the route trace in with `stroke-dashoffset` over 1.8s (cubic-bezier(0.16, 1, 0.3, 1)), staggered 0.25s and 0.7s, while the hypsometric tint fades in over 1.2s. Hover transitions are 140–180ms colour or opacity changes. Under `prefers-reduced-motion` everything renders in its final, visible state.

## Do's and Don'ts

### Do:
- **Do** keep corners square: 0px on buttons, frames and toggles; nothing above 2px.
- **Do** use the double neatline (1px inner, 2.5px outer at 5px) for a page-level sheet, and 1px ink frames for insets.
- **Do** set scale figures in sepia, wide (118%) and tabular; say "sem escala" / "not to scale" for projects without a physical scale.
- **Do** letter the map by convention: spaced caps in sepia for regions, italic hydro blue for water, upright ink for places, tabular figures for coordinates, a 4px sheet-white halo behind every label.
- **Do** reserve road red for the primary action, the route, pins and scale pointers, and the measured result figure.
- **Do** use hydrography blue for links and the 2px focus ring (2px offset).
- **Do** keep all rendered text at 12px or larger, including map lettering on mobile.
- **Do** mark missing evidence with a dashed reserved slot, and label schematic relief and straight-line distances as such.
- **Do** separate content with rules (1px `line-strong` between rows, 2px ink above sections) rather than boxes.

### Don't:
- **Don't** add shadows, glows or blurred elevation of any kind.
- **Don't** use rounded cards or pill buttons; don't lay projects out as a card grid.
- **Don't** dress text as code: no monospace face, no terminal or console styling, no dark theme.
- **Don't** put eyebrows or kickers (small uppercase tracked labels) above headings.
- **Don't** use gradient text or decorative gradients; the hypsometric tint is the only graded fill and it encodes elevation.
- **Don't** introduce a hue outside the five plates (the NDVI data ramp sepia → #d6bf74 → #93b55e → veg-ink is the one data-encoding exception).
- **Don't** draw invented geometry presented as real: routes stay straight and labelled, relief stays labelled schematic.
- **Don't** fabricate screenshots, quotes or numbers to fill a slot.
