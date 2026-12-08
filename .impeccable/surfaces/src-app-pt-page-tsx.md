---
version: 1
slug: "src-app-pt-page-tsx"
primary_target: "src/app/(pt)/page.tsx"
related_targets: ["src/app/(en)/en/page.tsx","src/components/Home.tsx","src/components/PaginaCase.tsx"]
---

Scope: portfolio home (PT `/`, EN `/en`) plus the related case, now and colophon pages that share its world. Visitor mode: Experience (portfolio meant to get hired; identity and real work lead).

Audience & job: FDE/backend hiring managers and tech leads (30-second scan, then one case deep-dive); recruiters on phones. Action: open CV / copy email; open a case. Proof: measured Hortifruti results, real geography BA→BH, per-project scale. Constraints: keep ⌘K palette and Easter eggs; honesty angle stays inside cases; no invented evidence; marked slots for missing screenshots/quotes.

## Direction contract

THESIS: The portfolio is a topographic sheet of Rafael's work: real geography (western Bahia → Belo Horizonte) and a map scale bar that runs from a 10 cm leaf to a 786 km orbit. It refuses the dark-terminal dev portfolio, the cream editorial page, and the card grid.

OWN-WORLD: Map-paper white ground, black plate for type, sepia contour plate for relief and scale figures, hydrography blue for water and links, vegetation green tint as large area fills, road red for routes and the primary action. Archivo (variable width) set in map lettering conventions: spaced caps for regions, italic for water, upright for places, tabular figures. Neatlines, graticule ticks, alternating black/white scale-bar segments, leader lines from labels to features. No rounded cards, no shadows, no mono costume.

STORY: Visitors learn who Rafael is (name, level, role sought) at once, see where his work happens and at what scale, open the Hortifruti sheet for measured client results, scan the other sheets by scale, then take the CV or email.

FIRST VIEWPORT: A full-width neatline map frame. Top-left inside it: H1 "Rafael Moura" large, the role line, the status line, and the CV (road red) and copy-email actions. The map body behind and to the right: contours, the São Francisco river, the BA→BH route as a dashed road-red straight line labelled "892 km em linha reta" (straight, not a road trace: drawing a real road would invent geometry we do not have), settlement pins with project names. Along the bottom edge: the logarithmic scale bar (10 cm → 786 km) with project ticks linking to the sheets.

FORM: Pick card "Topographic Sheet" (IBGE carta topográfica), my top-ranked grounded candidate, chosen by the user over the roll; seed:76cad2a5f89162d9

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Signature interaction: hovering or focusing a scale-bar tick highlights its pin on the map and its sheet row (the same `data-escala` key); clicking scrolls to the sheet. Motion grammar: one orchestrated draw-in of contours and the route on load (stroke-dashoffset, ease-out, already-visible under reduced motion).

Unresolved: real Hortifruti screenshots and a client quote (placeholder slots, owner to supply).
