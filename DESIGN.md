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
    fontSize: "clamp(3.5rem, 11vw, 9rem)"
    fontWeight: 600
    lineHeight: 0.9
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2rem, 4.6vw, 4rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  tagline:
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
  map-note:
    backgroundColor: "{colors.paper-hi}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "14px 16px"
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

This document replaces "The Topographic Sheet" (paper sheet, double neatline, five-plate printed map). The new direction is built and reviewed at `/descida` (`src/components/descida/`), which will become the home. The current home (`/`), the case pages (`/projetos/[slug]`), `/agora`, `/colophon` and the English routes still use the old sheet and are to be migrated to this system. When old code and this document disagree, this document wins.

What carries over from the old sheet: Archivo as the only family, the paper and ink neutrals, road red for the route, map lettering conventions, square corners, reserved slots for missing evidence, and the honesty rules. What is retired: the double neatline sheet, paper as the page ground for everything, the schematic contour map as the hero, the logarithmic scale bar as the signature, the "no shadows ever" rule, "no dark surfaces", and "sem escala" labels.

## Overview

**Creative North Star: "The Descent"**

The home is one continuous camera move. It opens in space on a real photograph of the Earth, passes through a band of sky, comes down over Brazil, west Bahia and a field of rectangular plots with a straight dirt road, drops through clouds into Rafael's own drone photo of that kind of field, closes in on a soybean leaf, then fades to black and lists every project. Each altitude holds the projects that live at that scale and place. The page is a portfolio by geography and by scale, the same idea as the old sheet, now told with real pictures instead of a drawn map.

Every picture is real and credited: NASA EPIC/DSCOVR for the Earth (28 Dec 2021, the same day as the drone photo), Sentinel-2 cloudless 2016 by EOX (CC BY 4.0) for the satellite zooms, Rafael's own photos for the ground. Nothing is generated, nothing is stock.

Text is clean and sits on the picture, the way a good editorial photo spread does it: one big headline and one sentence per screen, left-aligned in the upper-left where the image leaves room. Cartography survives only at the edges: coordinate ticks, a live scale bar, a centre coordinate, the image credit, and an altimeter. Projects are paper plates pinned to real places with a thin leader line, and they drift a little behind the ground as the camera moves.

**Key Characteristics:**
- Full-screen real imagery as the page; the interface recedes to the margins.
- One headline and one sentence per screen; nothing above the headline.
- Map marks only at the edges: graticule ticks, scale bar, coordinates, credits, altimeter.
- Paper plates pinned to real points with a leader line; the only boxes on the page.
- Black at both ends: the descent starts in space and ends on black with every project.
- One family, Archivo; one italic word in the whole page ("Do satélite à *folha*.").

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
**The Real Picture Rule.** Every image is a real photograph or real satellite data, credited on screen while it is visible. No generated imagery, no stock, no decorative textures. Where the right picture does not exist yet, show a reserved slot.

**The One Road Rule.** Red means the route. It is a line, never a fill, except for one primary action on a paper surface.

## Typography

**Family:** Archivo (variable, `wdth` axis, roman and italic), with Helvetica Neue, Arial. No second face, no monospace.

**Character:** a plain, confident grotesque set large and tight on photographs, like an editorial spread. Width (`wdth` 112%) is used only for spaced place lettering and the corner name mark.

### Hierarchy
- **Name display** (600, clamp(3.5rem, 11vw, 9rem), 0.9, −0.035em): "Rafael Moura" on the first screen, broken over two lines. The only text this big. It overrides the usual 6rem display cap because the brief asks for the name to dominate.
- **Tagline** (500, clamp(1.35rem, 2.4vw, 2rem)): "Do satélite à *folha*." under the name. The italic word is the only italic in the system.
- **Headline** (600, clamp(2rem, 4.6vw, 4rem), 1.02, −0.025em, balanced): one per screen, a short statement ("Dois lugares, 893 km em linha reta.").
- **Lede** (400, 1rem → 1.125rem, 1.375, max 34ch): the one sentence under a headline.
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
A tall scroll container (one unit = 100svh) holds a sticky full-screen stage and, layered above it, one section per stop. Each section's text box is sticky at 15–17svh from the top, 16px/32px side gutters, max 38rem wide, and fades out before the next section's text arrives, so there is never more than one headline on screen. The camera is driven by scroll position only; nothing moves on its own.

Stops, in order: Terra (name, tagline, positioning, CV and skip-to-projects buttons), Atmosfera (sky, no text), Brasil central (route LEM–BH; argos-ndvi pinned at LEM; one map note listing everything made in Belo Horizonte), Oeste da Bahia (FieldFlow), Talhão (rectangular plots and the dirt road, no text), Campo (clouds open onto the drone photo; Rodagem pinned on the road), Folha (leaf slot; AtlasLeaf), then a fade to black into the full project index and contacts.

The margins are fixed to the stage: name mark top-left (appears after the first screen, since the name is already huge there), CV / Projetos / Contato top-right, altimeter on the right edge (station names hidden on phones), scale bar plus frame width plus centre coordinate bottom-left, image credit bottom-right (short form on phones).

### Plates on the image
Plates sit beside their pin with a 56px gap, on the side away from the text column, and never enter the upper-left headline area: when there is no room beside the pin, the plate drops below it. On phones (<640px) a plate docks at the bottom of the screen, 16px from the edges, and plates that share a stop take turns in time instead of sharing the screen.

### Reading pages (case pages, to migrate)
Same philosophy, applied to one project. Open on that project's own real picture at its scale, full screen, with the project name as the headline and one sentence. Then the long text: a single reading column (62–68ch) on paper or on black, sections separated by space and 1px rules, not boxes. Case pages may carry much more text than the descent; that is where projects without a physical scale (llm-bench, Enki) explain themselves.

## Imagery

- **Sources:** NASA EPIC (public domain), Sentinel-2 cloudless 2016 by EOX (CC BY 4.0; the 2017+ mosaics are CC BY-NC-SA and are not used), and Rafael's own photos. Credit text is shown while each image is on screen.
- **Framing for type:** pick or crop images so the upper-left is calm (sky, cloud, uniform field). Over dark scenes, text is Sheet White with a soft two-layer shadow and a top-left scrim (black 50% → 0 over the top 60%). Over light scenes (sky, clouds) text switches to Ink and the scrim is removed. Margin text above and below the horizon switches independently.
- **Satellite zooms** are nested mosaics centred on one real point (a straight dirt road between rectangular plots near 11.43°S 45.48°W), each 4× finer than the last, served at 4096px on desktop and 2048px on small screens, with soft circular edge masks so each level fades into the coarser one.
- **Privacy:** strip EXIF from every published photo. Never pin the farm's exact location; the farm is described only as being in the oeste da Bahia (it is in São Desidério). Cities are named on the map; the farm is not.

## Elevation & Depth

Depth comes from the camera: layers of real imagery at different scales, cloud and blur during transitions, and plates that lag slightly behind the ground. Plates floating over imagery cast one soft shadow (`0 10px 30px -12px rgb(2 3 4 / 0.55)`) so they read as held above the land. Nothing on a paper or black reading surface casts a shadow.

### Named Rules
**The Held Plate Rule.** Only a plate over a photograph may cast a shadow, and only that one soft shadow. No glows, no glass, no blur behind plates.

## Shapes

Square. 0px corners on plates, buttons and slots (2px maximum anywhere). Pins are 11px sheet-white circles with a 1.5px ink ring. Leader lines are 1.25px sheet-white. The route is a 2.5px road-red dash (12/7). Reserved slots are a 1px dashed sheet-white square on imagery.

## Components

### Plate card (project)
Sheet white, 1px ink border, 14px 16px padding, 19rem wide (full width minus 32px on phones), held-plate shadow. Content: title (card title), the project's one-line description (card body, ink at 80%), then a bottom row with the scale value in sepia on the left and "Abrir projeto" as an underlined link on the right. Projects without a physical scale show no scale value at all.

### Map note (place legend)
A plate that lists several projects at one pin: a title naming the place ("Feito em Belo Horizonte"), then ruled rows of project name (semibold) with the short scale value right-aligned in sepia, each row a link. Used when more than two projects share a place.

### Buttons on imagery
Primary: sheet-white fill, ink 0.875rem semibold text, 12px 20px, square. Hover: pure white. Secondary: transparent with a 1px sheet-white (80%) border and sheet-white text; hover adds a 10% white wash.

### Altimeter
A vertical list of stations on the right edge, evenly spaced over 48svh, each a 12px label plus a 12px tick; a small triangle marks the current position, moving continuously with scroll. Each station is a link that jumps to its stop. Colour follows the scene (sheet white over dark, ink over sky and clouds).

### Edge cartography
Longitude ticks along the top edge and latitude ticks along the lower left edge, 1px lines with 12px tabular labels, only while the view is from above and kept clear of the nav and the headline. A graphic scale bar (1-2-5 steps, half filled ink) with the live frame width ("quadro ≈ 2.390 km") and the centre coordinate. For the oblique drone photo the readout says "vista oblíqua · sem escala uniforme".

### Project index (end)
On black: a headline ("Todos os projetos, da órbita ao código."), then ruled rows (1px sheet white at 20–40%) on a 12rem / 16rem / 1fr grid: scale value (blank when there is none), name (1.25rem semibold, underlined on hover), description. Contacts and the CV follow as underlined links.

### Reserved slot
A dashed square where a real picture will go, with one sentence saying what it will show and when ("foto de uma folha de soja vista de cima… entra depois da próxima ida ao campo").

## Motion

Scroll-linked only. The camera zooms on a log scale between stops with a smoothstep ease and pans early when zooming in and late when zooming out, so the target stays on screen. Transitions use crossfades, cloud (blur up to 10px) and a sky band; the last stop fades to black. Plates follow their pin with light inertia (16% per frame). Margin colours change in 300ms. Under `prefers-reduced-motion` the camera jumps between rest positions with no continuous zoom and plates do not lag.

## Do's and Don'ts

### Do:
- **Do** use real, credited pictures for every scene, and a reserved slot where one is missing.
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
- **Don't** use italic beyond the single word in the tagline, or a second typeface.
- **Don't** publish photo metadata or the farm's exact location.
- **Don't** fabricate screenshots, quotes or numbers to fill a slot.
