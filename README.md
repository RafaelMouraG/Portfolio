# Portfólio (Field Unit · FU-01) — Rafael Ganascini de Moura

Portfólio pessoal reconstruído no conceito **Field Unit** (inspirado em instrumentos Braun / Teenage Engineering Field + *liner notes* técnicas nos cases), focado em **Dev Backend e Forward Deployed Engineer (FDE)**, com ponte para dados/IA no agro e evals de agentes.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4. Sem CMS e sem banco — todo o conteúdo vive tipado em `src/content/`.

**Tipografia & ícones:** `Funnel Display` (títulos e destaques) · `Funnel Sans` (texto e interface) · `JetBrains Mono` (visores, métricas e rótulos serigrafados `.silk`) · `lucide-react` (ícones finos, sem emojis).

## Rodando

```bash
npm install
npm run dev
```

## Rotas

- `/` e `/en` — Home *Field Unit* (aceita `?modo=30s|3min|lossless` e `?lente=fde|dados`, além de compatibilidade com `?area=dados`). A lente não tem chave na tela: vem da URL (ex.: links do currículo de dados) ou do `⌘K` e só reordena os projetos.
- `/projetos/[slug]` e `/en/projects/[slug]` — Encarte completo (*Liner Notes*) para os 7 projetos principais (`hortifruti-santa-luzia`, `rodagem`, `biblioo`, `atlasleaf`, `argos-ndvi`, `llm-bench`, `enki`) e 2 casos de arquivo preservados (`fieldflow`, `biblioteca-de-grafos`).
- `/agora` e `/en/now` — Field log do que está ativo no momento.
- `/colophon` e `/en/colophon` — Arquitetura do site, transparência sobre agentes, slot reservado para export CSV do `Enki`, bandas em rotação e setup (`LarpMachine`, MacBook, áudio).

## Editando conteúdo

- `src/content/perfil.ts` e `src/content/perfil.en.ts`: tese, status, bloco do estágio (`Business Tec`), origem, stack, reconhecimentos, lista complementar, `/agora` e `/colophon`.
- `src/content/projetos.ts` e `src/content/projetos.en.ts`: fonte única dos cases (anatomia FDE em 4 atos + *Notas de gravação*). Os tipos garantem paridade entre PT e EN.

## Destaques técnicos

- **Paleta Magnesium Field Day + toggle físico `DAY | NIGHT`:** chassi claro em pedra/magnésio quente com telas **OLED verde-obsidiana embutidas** (fósforo esmeralda, âmbar e vermelhão), alternável para chassi escuro *Night Ops* na barra superior (ou via `⌘K`).
- **Console OLED interativo no hero (`ConsoleHero.tsx`):** 4 canais com teclas físicas — `SIGNAL` (osciloscópio `<canvas>` reativo ao cursor + filtro SNR), `ROTA BA/BH` (arco geodésico clicável), `PITCH×REAL` (auditor honesto) e `BENCH` (comparador do piloto `llm-bench`).
- **Hierarquia de projetos:** 3 cases em destaque com lab completo (`Hortifruti`, `Biblioo`, `AtlasLeaf`) e os demais em grade compacta com mini-visor; cada card mostra um número medido, ou um selo quando não há número.
- **Seção Comparar (`MatrizProjetos.tsx`):** matriz de adjacência interativa (homenagem à biblioteca de grafos) cruzando projetos × capacidades FDE com crosshair e inspetor OLED.
- **Chave de profundidade (`30s · 3min · Lossless`):** radio group acessível por setas, no cabeçalho de Projetos, que expande os cards inline e sincroniza com a URL.
- **Tokens de chassi (`globals.css`):** raios curtos de instrumento, escala de texto miúdo (`text-3xs`, `text-2xs`, `text-md`) e `.tema-visor`, que leva blocos feitos com os tokens claros para dentro do visor escuro (usado nos simuladores dos cases).
- **7 mini-labs OLED jogáveis direto na home (`LabsCompactos.tsx`) + 3 labs completos nos cases:**
  - `Hortifruti Santa Luzia`: parser/conciliador de extratos `Sicoob.pdf` e `BB.pdf`.
  - `Rodagem`: fila offline-first no SQLite + isolamento de valores financeiros (`motorista × dono`).
  - `Biblioo`: simulador de *persist-before-fanout* com queda/restauração do RabbitMQ, reprocessamento e descarte de duplicados por `event_id` (mini na home + completo no case).
  - `AtlasLeaf`: calibrador de limiar de confiança (ancorado em `0,565 → 96,7% / 97,9%`) + tabela real do holdout Motorola (`2.477` imagens).
  - `argos-ndvi`: grade do talhão fictício de `~47,0 ha` em LEM-BA com cena limpa/nublada, máscara `SCL`, `--area-minima`, zoneamento absoluto/relativo e supressão de alerta em estádio inicial.
  - `llm-bench`: explorador do piloto (`Tempo`, `Custo`, `Testes`) + modo forense das entregas vazias do MiMo (`0 B` / 32k tokens).
  - `Enki`: mini timer pomodoro funcional (25:00 / 05:00), seletor de cores de destaque e cicler MPRIS de faixas.
- **Diagramas vivos em SVG/SMIL (`DiagramaVivo.tsx`):** alternáveis em cada card (`LAB AO VIVO | DIAGRAMA`), pausados sob `prefers-reduced-motion`.
- **Paleta rápida (`⌘K` / `Ctrl+K`):** navegação, troca de tema/modo/lente/idioma e dois easter eggs (`legião` e `98.5`).
- **Relógio de BH + mini-pomodoro silencioso** (`RelogioPomodoro.tsx`) e **micro-sons táteis opcionais** via Web Audio API (`SFX`, desligado por padrão).
