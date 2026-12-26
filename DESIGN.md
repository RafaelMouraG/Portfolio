---
name: Rafael Moura — A descida
description: A portfolio told as one camera descent from orbit to a soybean leaf, over real imagery, with clean type on the picture and map marks only at the edges.
colors:
  space: "#000000"
  paper: "#f4f5f0"
  paper-hi: "#fbfbf8"
  paper-sunk: "#e8eae2"
  ink: "#1b1d1a"
  ink-2: "#3e433c"
  ink-3: "#5a6058"
  line: "#cdd0c6"
  line-strong: "#8f948b"
  sepia: "#87461a"
  hydro: "#1b59a3"
  hydro-tint: "#d6e4f1"
  veg-ink: "#2e5f24"
  road: "#b3241b"
  road-tint: "#f3dcd8"
  sky-top: "#6f93b8"
  sky-bottom: "#eef3f6"
typography:
  name-display:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(3rem, min(11vw, 16svh), 9rem)"
    fontWeight: 600
    lineHeight: 0.9
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2rem, min(4.6vw, 8.5svh), 4rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  role-line:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(1.35rem, 2.4vw, 2rem)"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  lede:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.375
  body:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.65
  card-title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.25
  card-body:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.375
  margin:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    fontFeature: "\"tnum\" 1"
  place-lettering:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "12.5px"
    fontWeight: 600
    letterSpacing: "0.16em"
    fontVariation: "\"wdth\" 112"
rounded:
  none: "0px"
  max: "2px"
spacing:
  gutter-sm: "16px"
  gutter: "32px"
  stack: "12px"
  section: "96px"
components:
  plate-card:
    backgroundColor: "{colors.paper-hi}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "14px 16px"
    width: "19rem"
  button-on-image:
    backgroundColor: "{colors.paper-hi}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "12px 20px"
  button-on-image-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.paper-hi}"
    rounded: "{rounded.none}"
    padding: "12px 20px"
  index-row:
    backgroundColor: "{colors.space}"
    textColor: "{colors.paper-hi}"
    padding: "20px 0"
  reserved-slot:
    backgroundColor: "transparent"
    textColor: "{colors.paper-hi}"
    rounded: "{rounded.none}"
    padding: "24px"
---

# Design System: Rafael Moura — A descida

## Status

This document replaces "The Topographic Sheet" (paper sheet, double neatline, five-plate printed map). The descent is the home (`/` and `/en`, `src/components/descida/`) and the case pages (`/projetos/[slug]`, `src/components/PaginaCase.tsx`) follow it; both close with the same project index and contacts (`IndiceProjetos.tsx`, `RodapeContato.tsx`). `/agora`, `/colophon` and the social preview images still use the old sheet and are to be migrated. When old code and this document disagree, this document wins.

What carries over from the old sheet: Archivo as the only family, the paper and ink neutrals, road red for the route, map lettering conventions, square corners, reserved slots for missing evidence, and the honesty rules. What is retired: the double neatline sheet, paper as the page ground for everything, the schematic contour map as the hero, the logarithmic scale bar as the signature, the "no shadows ever" rule, "no dark surfaces", and "sem escala" labels.

## Overview

**Creative North Star: "The Descent"**

The home is one continuous camera move. It opens in space on a real photograph of the Earth, passes through a band of sky, comes down over Brazil, west Bahia and a field of rectangular plots with a straight dirt road, drops through clouds into Rafael's own drone photo of that kind of field, closes in on a soybean leaf that fills the screen, then fades to black, where every project, a short text about Rafael and the contacts are listed. Each altitude holds the project that best belongs to that scale and place. The page is a portfolio by geography and by scale, the same idea as the old sheet, now told with real pictures instead of a drawn map.

Every picture is real and credited: NASA EPIC/DSCOVR for the Earth (28 Dec 2021, the same day as the drone photo), Sentinel-2 cloudless 2016 by EOX (CC BY 4.0) for the satellite zooms, Rafael's own photos for the ground. Nothing is generated, nothing is stock. One photo, the leaf, was enlarged with AI, and its credit says so.

Text is clean and sits on the picture, the way a good editorial photo spread does it: one big headline and one sentence per screen, left-aligned in the upper-left where the image leaves room. The first screen is the exception: it has to answer who, what level, what he wants and what he has delivered before anyone scrolls. Cartography survives only at the edges: coordinate ticks, a live scale bar, a centre coordinate, the image credit, and an altimeter. Projects are paper plates pinned to real places with a thin leader line, and they drift a little behind the ground as the camera moves.

**Key Characteristics:**
- Full-screen real imagery as the page; the interface recedes to the margins.
- One headline and one sentence per screen; nothing above the headline. The first screen adds role, situation, one measured result and three actions.
- Map marks only at the edges: graticule ticks, scale bar, coordinates, credits, altimeter.
- Paper plates pinned to real points with a leader line; the only boxes on the page.
- Black at both ends: the descent starts in space and ends on black with every project.
- One family, Archivo; one italic word in the whole page ("Do satélite à *folha*", at the leaf stop).

## Colors

The pictures carry the colour. The interface uses the old neutrals plus black, and keeps road red for one meaning.

### Neutrals
- **Space** (#000000): the stage behind the Earth photo, the fade at the end, and the ground of the final project index. Pure black so the photo's own black edges disappear.
- **Sheet White** (#fbfbf8): every text set on imagery, plate backgrounds, the primary button on imagery, pins and leader lines.
- **Ink** (#1b1d1a): text on plates, and any interface text that sits over a light scene (sky, clouds).
- **Ink 2 / Ink 3** (#3e433c / #5a6058): secondary text on paper surfaces.
- **Paper** (#f4f5f0), **Rule** (#cdd0c6), **Strong Rule** (#8f948b): paper reading surfaces and hairlines between rows.

### Accents
- **Road Red** (#b3241b): the dashed straight-line route between Luís Eduardo Magalhães and Belo Horizonte. On paper surfaces it may also fill the single primary action. Never a second filled surface in the same view.
- **Relief Sepia** (#87461a): scale values on plates ("786 km · satélite & geo", "1 m").
- **Hydrography Blue** (#1b59a3): inline text links and the focus ring on paper surfaces.
- **Sky** (#6f93b8 → #a9c3da → #dde8f0 → #eef3f6): the atmosphere band between space and Brazil, a vertical gradient that stands for looking up at sky with no ground.

### Named Rules
**The Real Picture Rule.** Every image is a real photograph or real satellite data, credited on screen while it is visible. No generated imagery, no stock, no decorative textures. If a real photo was enlarged or retouched with AI, the on-screen credit says it ("Foto: Rafael Moura, ampliada com IA"). Where the right picture does not exist yet, show a reserved slot.

**The One Road Rule.** Red means the route. It is a line, never a fill, except for one primary action on a paper surface.

## Typography

**Family:** Archivo (variable, `wdth` axis, roman and italic), with Helvetica Neue, Arial. No second face, no monospace.

**Character:** a plain, confident grotesque set large and tight on photographs, like an editorial spread. Width (`wdth` 112%) is used only for spaced place lettering and the corner name mark.

### Hierarchy
- **Name display** (600, clamp(3rem, min(11vw, 16svh), 9rem), 0.9, −0.035em): "Rafael Moura" on the first screen, broken over two lines and pulled 0.055em left so the stems line up with the text column. The only text this big. It overrides the usual 6rem display cap because the brief asks for the name to dominate.
- **Role line** (500, clamp(1.35rem, 2.4vw, 2rem)): what he does, under the name ("Desenvolvedor full stack, Java e TypeScript"). Not a slogan.
- **Headline** (600, clamp(2rem, min(4.6vw, 8.5svh), 4rem), 1.02, −0.025em, balanced): one per screen, a short statement ("Dois lugares, 893 km em linha reta.").
- **Lede** (400, 1rem → 1.125rem, 1.375, max 34ch): the one sentence under a headline. The leaf stop's lede holds the only italic word in the system.
- **Body** (400, 1.125rem, 1.65, max 62–68ch): long reading on case pages, on paper or black.
- **Card title / card body** (600 1.125rem / 400 0.875rem): plates.
- **Margin** (500, 12px, tabular): scale bar values, coordinates, credits, altimeter stations.
- **Place lettering** (600, 12.5px, 0.16em, uppercase, `wdth` 112%): city names on the imagery ("LUÍS EDUARDO MAGALHÃES", "BELO HORIZONTE"), with a dark paint-order halo.

### Named Rules
**The Headline Stands Alone Rule.** No eyebrow, kicker or small label above a headline or a card title. Context such as altitude and place lives in the margins or below the text.

**The One Family Rule.** Archivo does every job. Hierarchy comes from size and weight.

**The Twelve Pixel Floor.** No rendered text below 12px, including map lettering and credits on phones.

## Layout

### The descent (home)
A tall scroll container (one unit = 100svh) holds a sticky full-screen stage and, layered above it, one section per stop. Each section's text box is sticky at 11svh (phones) or 14–17svh from the top, 16px/32px side gutters, max 38rem wide, and fades out in place before the next section's text arrives, so there is never more than one headline on screen and no text slides under the nav. If a text box is taller than the screen it scrolls normally instead, so it can be read to the end. The camera is driven by scroll position only; nothing moves on its own.

The whole descent is about eight screens. Keep it there: no stretch longer than about 0.7 of a screen may go by without a headline or a project plate, and "Ver os projetos" on the first screen skips it.

Stops, in order: **Terra** (name, role, who he is and what he is looking for, one measured result from the real client linked to its case, then CV, projects and copy-email buttons), **Atmosfera** (a short band of sky, no text), **Brasil central** (route LEM–BH; Hortifruti Santa Luzia, the real client, pinned at Belo Horizonte with its measured result), **Oeste da Bahia** and **Talhão** (one dive onto one rectangular plot; argos-ndvi stays pinned to it the whole way), **Campo** (clouds open onto the drone photo; Rodagem pinned on the road), **Folha** (the leaf photo, full screen; AtlasLeaf), then a fade to black into the project index, the about section and the contacts.

On the first screen nothing is read over the Earth. The disc sits between the text and the altimeter and shrinks to fit; on portrait screens, or when that strip is too narrow, it rises from below the text as a horizon instead.

The margins are fixed to the stage: name mark top-left (appears after the first screen, since the name is already huge there), CV / Projetos / Sobre / Contato / language top-right (Sobre and Contato hidden on phones), altimeter on the right edge (station names hidden on phones), scale bar plus frame width plus centre coordinate bottom-left, image credit bottom-right (short form on phones). They fade out with the last scene.

### Plates on the image
One plate per stop. Plates sit beside their pin with a 56px gap and never enter the upper-left headline area. On the leaf, the plate sits bottom-left, over the hand, so the leaf stays clear. On phones (<640px) a plate docks at the bottom of the screen, 16px from the edges, and the camera places the pins in the strip left between the text and the plate. On short screens (≤500px tall: a phone on its side, high zoom) the plate docks on the right, beside the text. As height runs out, a plate drops its stack and neighbours lines, then the real client's drops its description before its result; if text and plate still cannot share the screen, the text stays and the plate goes, since every project is in the index.

### Reading pages (case pages, to migrate)
Same philosophy, applied to one project. Open on that project's own real picture at its scale, full screen, with the project name as the headline and one sentence. Then the long text: a single reading column (62–68ch) on paper or on black, sections separated by space and 1px rules, not boxes. Case pages may carry much more text than the descent; that is where projects without a physical scale (llm-bench, Enki) explain themselves.

## Imagery

- **Sources:** NASA EPIC (public domain), Sentinel-2 cloudless 2016 by EOX (CC BY 4.0; the 2017+ mosaics are CC BY-NC-SA and are not used), and Rafael's own photos. Credit text is shown while each image is on screen.
- **Framing for type:** pick or crop images so the upper-left is calm (sky, cloud, uniform field). Over dark scenes, text is Sheet White with a soft two-layer shadow and a top-left scrim (black 50% → 0 over the top 60%). Over light scenes (sky, clouds) text switches to Ink and the scrim is removed. In the drone photo the switch follows the horizon, not time: each margin label, each altimeter station included, is ink while it sits over bright cloud (the top 42% of the photo) and Sheet White below that. The leaf is bright, so it gets a scrim under the text (left on wide screens, top on phones) and under the altimeter. Check contrast on pixels, with the text hidden, not by eye.
- **Satellite zooms** are nested mosaics centred on one real point (a straight dirt road between rectangular plots near 11.43°S 45.48°W), each 4–8× finer than the last, served at 4096px on desktop and 2048px on small screens, with soft circular edge masks so each level fades into the coarser one. Once a level covers the screen, the coarser ones behind it turn transparent and stop scaling: left to follow the zoom they grow hundreds of times over and freeze phones for seconds. Until a mosaic loads, its place is a flat soil color, never black.
- **Privacy:** strip EXIF from every published photo. Never pin the farm's exact location; the farm is described only as being in the oeste da Bahia (it is in São Desidério). Cities are named on the map; the farm is not.

## Elevation & Depth

Depth comes from the camera: layers of real imagery at different scales, cloud and blur during transitions, and plates that lag slightly behind the ground. Plates floating over imagery cast one soft shadow (`0 10px 30px -12px rgb(2 3 4 / 0.55)`) so they read as held above the land. Nothing on a paper or black reading surface casts a shadow.

### Named Rules
**The Held Plate Rule.** Only a plate over a photograph may cast a shadow, and only that one soft shadow. No glows, no glass, no blur behind plates.

## Shapes

Square. 0px corners on plates, buttons and slots (2px maximum anywhere). Pins are 11px sheet-white circles with a 1.5px ink ring. Leader lines are 1.25px sheet-white. The route is a 2.5px road-red dash (12/7). Reserved slots are a 1px dashed sheet-white square on imagery.

## Components

### Plate card (project)
Sheet white, 1px ink border, 14px 16px padding, 19rem wide (full width minus 32px on phones), held-plate shadow. Content: title (card title), the project's one-line description (card body, ink at 80%), the first three items of the stack (12.5px), then a bottom row with the scale value in sepia on the left and "Abrir projeto" as an underlined link on the right. Projects without a physical scale show no scale value at all.

The real client's plate also shows its measured result, before the stack ("4h → 15min", 1.25rem semibold, with what was measured beside it). It is the only plate that does.

When other projects share the place, a last ruled line names them as links ("Também em Belo Horizonte: Biblioo, llm-bench, Enki, Rede musical"). They get no plate of their own.

### Buttons on imagery
Primary: sheet-white fill, ink 0.875rem semibold text, 12px 20px, square. Hover: pure white. Secondary: transparent with a 1px sheet-white (80%) border and sheet-white text; hover adds a 10% white wash.

### Altimeter
A vertical list of stations on the right edge, evenly spaced over 48svh, each a 12px label plus a 12px tick; a small triangle marks the current position, moving continuously with scroll. Each station is a link that jumps to the point where its scene is fully formed. Each station takes its own colour from the scene behind it (sheet white over dark, ink over sky and clouds), because a horizon can cut the list in half.

### Edge cartography
Longitude ticks along the top edge and latitude ticks along the lower left edge, 1px lines with 12px tabular labels, only while the view is a map from above and kept clear of the nav and the headline. Over the Earth photo there are no ticks and no centre coordinate: it is a sphere, and the map projection would give wrong numbers. A graphic scale bar (1-2-5 steps, half filled ink) with the live frame width ("quadro ≈ 2.390 km") and the centre coordinate. For the oblique drone photo the readout says "vista oblíqua · sem escala uniforme".

### Project index (end)
On black: a headline ("Todos os projetos, a começar pelo cliente real."), then ruled rows (1px sheet white at 20–40%) on a 10rem / 13rem / 1fr / 15rem grid: scale value (blank when there is none), name (1.25rem semibold, underlined on hover), description, measured result with what it measures (right-aligned). The order is importance, not scale: it is the order of `src/content/projetos.ts`, the real client first and in larger type. Archived projects go last, under "Arquivo". Every case page closes with the same index, with the open case marked "(esta página)".

### About (home only)
After the index, on the same black: his own line as the headline ("Prefiro medir certo a mostrar um número bonito."), two short paragraphs and the award in a 62ch column, the timeline as ruled rows beside it, then the stack in four plain-text groups. No photo, no icons, no skill bars.

### Contacts (end)
Email, LinkedIn, GitHub and CV as underlined links at 1.125rem, then a small ruled row: full name, Agora, Sobre o site, Buscar (⌘K), the other language, back to top.

### Architecture diagram (case pages)
"O sistema por dentro": one drawing per project, from the spec in `src/content/arquiteturas.ts`, rendered on the server as inline SVG by `Arquitetura.tsx`. Sheet-white boxes with a 1px border inside sunken groups, 1.5px ink arrows with right angles, Archivo at 13px or more. The only colour is in the product icons (`public/arquitetura/`, original brand colours). Each box says in plain words what the part does; technology names come after. From 1024px it is shown at its natural 904px; below that, the same content is a list, and the drawing opens on request and scrolls sideways inside its own frame. Draw only what exists in the project's code, and say in the caption what was left out.

### Plain words outside the case
On the plates, the index and link previews, machine-learning, AI and satellite projects say what they do for someone, in the description and in the result, with no model, metric or format names (`linha` and `simples` in `projetos.ts`). The stack line still lists the tools. The technical version (`abertura`, `resumo`, `metrica`) belongs to the case page.

### Reserved slot
A dashed square where a real picture will go, with one sentence saying what it will show and when. The descent has none left; the case pages still use it (Hortifruti's redacted screenshots and quotes).

## Motion

Scroll-linked only. The camera zooms on a log scale between stops with a smoothstep ease and pans early when zooming in and late when zooming out, so the target stays on screen. Transitions use crossfades, cloud (blur up to 10px) and a sky band; the last stop fades to black. Plates follow their pin with light inertia (16% per frame). Text fades in place. Margin colours change in 300ms. In-page links glide through the descent; changing page, or coming back from a case with the browser's back button, lands on the exact spot at once. Under `prefers-reduced-motion` the camera jumps between rest positions with no continuous zoom, plates do not lag and in-page links jump.

## Do's and Don'ts

### Do:
- **Do** use real, credited pictures for every scene, say so when one was enlarged with AI, and use a reserved slot where one is missing.
- **Do** put the real client before every personal project: in the first screen's proof, on the first plate and at the top of the index.
- **Do** give each screen one headline and one sentence, upper-left, over the calmest part of the image.
- **Do** keep cartography at the edges: ticks, scale bar, coordinates, credits, altimeter.
- **Do** pin projects to the real place they belong to, with a leader line, and keep plates out of the headline area.
- **Do** switch text to ink over light scenes and back to sheet white over dark ones.
- **Do** label straight-line distances "em linha reta" and compute them from the real coordinates.
- **Do** leave projects without a physical scale unlabelled, and let their case page explain them in text.
- **Do** keep the name huge on the first screen.

### Don't:
- **Don't** put eyebrows, kickers or small labels above headlines or card titles.
- **Don't** use generated, stock or decorative imagery, or invent geometry presented as real.
- **Don't** let plates bob or float on their own; movement comes from the scroll.
- **Don't** add glass, glows, gradient text, or shadows anywhere except the one held-plate shadow.
- **Don't** use rounded cards or pill buttons, or lay out projects as a grid of identical cards over the imagery.
- **Don't** use italic beyond the single word at the leaf stop, or a second typeface.
- **Don't** lengthen the descent past eight screens or add a stop with nothing to say.
- **Don't** publish photo metadata or the farm's exact location.
- **Don't** fabricate screenshots, quotes or numbers to fill a slot.
