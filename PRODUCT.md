# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: hiring managers and technical leads filling **forward-deployed engineer (FDE)** and **backend** roles (internship / junior level). They arrive from a CV, LinkedIn or a referral, decide in about 30 seconds whether to keep reading, and then, if interested, dig into one or two projects to judge real engineering depth.

Secondary: recruiters screening non-technically (need name, level, location, availability, CV in seconds); data/AI-in-agro reviewers arriving via the data CV (`?lente=dados`).

## Product Purpose

Personal portfolio of Rafael Ganascini de Moura (Rafael Moura). It exists to get him hired into FDE or backend work by showing real systems built for real people and the engineering judgement behind them. Success: a visitor can answer "who is this, what level, what has he shipped, how do I reach him" within the first screen, and a tech lead finds enough depth in a case page to want an interview.

## Positioning

A software engineering student (PUC Minas, 6th semester, graduating Dec 2027; Java intern at Business Tec) who grew up on his family's soybean farm (Fazenda Moura) in western Bahia, and whose projects span real physical scales: a 10 cm soybean leaf (AtlasLeaf), the 1 m shop counter of a real client (Hortifruti Santa Luzia), a 12 km farm road (Rodagem), and a satellite orbiting at 786 km (argos-ndvi), plus meta/tooling work at scale "0". No neighbouring portfolio can truthfully claim that range or that origin.

Confirmed by owner: the honesty/metric-correction angle (AtlasLeaf 98.5% → 95%) is **not** part of the headline positioning; it stays inside the relevant case page.

## Operating Context

- Bilingual: Portuguese is primary at `/`; English mirror at `/en`. Routes: home, `/projetos/[slug]` (`/en/projects/[slug]`), `/agora` (`/en/now`), `/colophon`.
- Visitors arrive on desktop (recruiter/lead at work) and on phones (LinkedIn app).
- Query params `?lente=fde|dados` reorder projects for the data CV; `?modo=` is legacy.
- Three CV PDFs in `/public`: Dev PT-BR (primary), Dev EN, Dados PT-BR.

## Capabilities and Constraints

- Next.js 16 App Router, React 19, TypeScript, Tailwind v4; all content typed in `src/content/` (PT + EN parity enforced by types). No CMS, no backend.
- Interactive, deterministic project demos exist (bank-statement reconciliation, persist-before-fanout, confidence threshold, NDVI cloud mask, llm-bench explorer, offline queue, pomodoro).
- Owner-protected features: the ⌘K command palette and the Easter eggs (`legião`, `98.5`, console banner) must remain.
- Terminology: "FDE" must be defined where first used.

## Brand Commitments

- Name: Rafael Moura (full: Rafael Ganascini de Moura).
- Voice: plain, first-person, concrete, numbers with units; no hype.
- Owner's own line: "Prefiro medir certo a mostrar um número bonito." (About title.)

## Evidence on Hand

- Measured results: Hortifruti conciliation ~4 h/week → 15 min; boletos ~2 h/day → 10 min; grouping 3 h/week → 5 min. Other per-project metrics in `src/content/projetos.ts`.
- Assets: `public/hortifruti-banner.png` (client logo), `public/biblioo-logo-branca.png`, `public/fieldflow-home.png`, `public/fieldflow-login.png`, CV PDFs.
- Award: best project of the class 3× (Biblioo, Ávila Lótus, FeedbackFusion), PUC Minas.
- **Absent, must not be fabricated:** real screenshots of the Hortifruti system, client quotes/testimonials, field photos, real Sentinel tiles. Owner decision: leave clearly marked placeholder slots for redacted screenshots and quotes to be added later.

## Product Principles

1. Identity first: name, level, role sought and contact within the first screen.
2. Real work over decoration: every prominent visual must carry real project content or data.
3. Hierarchy reflects importance: real-client work outweighs side projects.
4. Depth lives on case pages; the home page is a scannable index.
5. Never invent numbers, quotes or artifacts.

## Accessibility & Inclusion

Keyboard-operable interactions, visible focus, `prefers-reduced-motion` respected, WCAG AA contrast for all text including labels, touch-friendly on phones (no scroll traps, no hover-only instructions).
