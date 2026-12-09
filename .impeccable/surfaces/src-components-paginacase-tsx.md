---
version: 1
slug: "src-components-paginacase-tsx"
primary_target: "src/components/PaginaCase.tsx"
related_targets: ["src/app/(pt)/projetos/[slug]/page.tsx","src/app/(en)/en/projects/[slug]/page.tsx"]
---

Scope: project case pages, PT `/projetos/[slug]` and EN `/en/projects/[slug]`, rendered by `src/components/PaginaCase.tsx`. Visitor mode: Read (one project, read in depth), opening as Experience (the project's own picture leads).

Audience & job: tech leads and hiring managers who chose one project from the home and want engineering depth; recruiters on phones skimming role, result and links. Action: open the live system or the code; move to the next project; reach the CV/email at the end. Proof: the measured result, the role, the real pictures, the lab demos (AtlasLeaf, argos-ndvi, Biblioo), the llm-bench pilot table and charts. Constraints: real credited pictures only; reserved slot where none exists; no farm location or photo metadata; no scale label for escala "0"; PT/EN parity; /descida untouched.

## Direction contract

THESIS: Each case is one stop of the descent held still: the project's own picture at its scale, full screen, then a long quiet reading column. It refuses the old topographic sheet (neatline, scale bar, locator, sepia scale figures) and the case-study template of metric tiles and card grids.

OWN-WORLD: A descida, unchanged: full-bleed real imagery or black stage, sheet-white type with the soft shadow and top-left scrim, margin cartography only (name mark, nav, scale value, credit) at 12px tabular. Reading surface is paper, single 62–68ch column, sections divided by space and 1px rules, figures unboxed with captions. End on black: ruled index rows of every project, then contacts. Square corners; road red only as the one primary action on paper.

STORY: The visitor sees what and where the project is in one glance, reads the problem, the hard part, what was built and the result, tries the lab, reads what went wrong, then picks the next project from the black index or takes the CV.

FIRST VIEWPORT: 100svh. Photo cases: picture full-bleed, scrim top-left, headline (project name) + one sentence upper-left at 15–17svh, buttons on imagery (live / code). Screen cases: black stage, the real screenshot large, anchored bottom-right and cropped by the viewport edge, text upper-left on black. Margins: name mark top-left, Projetos / Currículo / EN top-right, scale value bottom-left (omitted for escala "0"), credit bottom-right.

FORM: seed: none (pinned) — "Open full screen on that project's own real picture at its scale, with the project name as the headline and one sentence under it. Follow with a long reading column (62–68ch) on paper or black."

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
