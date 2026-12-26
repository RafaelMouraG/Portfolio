import type { Projeto } from "./projetos";

export const projetosEn: Projeto[] = [
  {
    slug: "hortifruti-santa-luzia",
    codigo: "01",
    titulo: "Hortifruti Santa Luzia",
    escala: "1m",
    escalaRotulo: "1 m · real client",
    local: "bh",
    destaque: true,
    status: "shipped to client",
    contexto: "team of 6 · real client",
    papel: "Backend: communication layer, PDF statement parser, and banking, tax, and WhatsApp integrations.",
    fronteiras: ["Sicoob & BB PDFs", "mTLS certificate", "Focus NFe", "WhatsApp Business"],
    linha:
      "Invoicing, bank reconciliation, and tax notes for a real produce distributor — from kick-off to staff training.",
    resumo:
      "Financial automation and operations system for a real produce store, replacing manual spreadsheets with PDF bank statement parsing, mTLS banking API integration, tax invoice issuance, and a WhatsApp chatbot.",
    legenda: "two different bank statements normalized into one internal format",
    metrica: {
      valor: "4h → 15min",
      rotulo: "weekly reconciliation · billing 2h → 10min/day",
    },
    stack: [
      "Java 21",
      "Spring Boot 4",
      "MySQL",
      "Apache PDFBox",
      "Sicoob API",
      "Focus NFe",
      "WhatsApp API",
      "Railway",
    ],
    links: {
      demo: "https://www.hortifrutisl.zone.id/",
    },
    capturas: [
      {
        src: "/hortifruti-banner.png",
        alt: "Hortifruti Santa Luzia brand banner",
        largura: 1600,
        altura: 400,
      },
    ],
    case: {
      realidade:
        "The store ran three critical workflows by hand: issuing bank slips, matching statements against incoming payments, and generating tax invoices. Reconciliation hurt the most because statements arrive as PDFs and every bank formats columns and headers differently.",
      fronteiraFeia:
        "Digital-certificate mTLS bank APIs leave little room for error and come with sparse documentation — compounded by inconsistent PDF layouts between Sicoob and Banco do Brasil and upstream outages mid-request.",
      arquitetura:
        "An Apache PDFBox parser normalizes Sicoob and Banco do Brasil PDFs into a single internal ledger schema at the edge, avoiding per-bank conditionals inside domain logic. Around it: mTLS Sicoob billing, Focus NFe tax issuance, email notifications, and a WhatsApp Business chatbot where customers fetch slips, invoices, and order status.",
      resultado:
        "Weekly bank reconciliation dropped from ~4 hours to 15 minutes. Daily billing dropped from ~2 hours to 10 minutes; batch grouping dropped from 3 hours/week to 5 minutes. Taken all the way from discovery to hands-on manager training, replacing the previous manual process.",
    },
    notas: {
      primeiraTomada:
        "Initially, external provider payloads leaked too close to core services — once the second bank arrived and certificate issues surfaced, it became clear bank schemas could not dictate internal models.",
      regravariaHoje:
        "Wrap every external integration behind an explicit anti-corruption layer with its own boundary contract, and put bank/tax calls behind an async retry queue so upstream downtime doesn’t stall the flow.",
    },
  },
  {
    slug: "rodagem",
    codigo: "02",
    titulo: "Rodagem",
    escala: "12km",
    escalaRotulo: "12 km · offline ops",
    local: "ba",
    destaque: true,
    status: "in active development",
    contexto: "solo w/ Orca agents",
    papel: "Full stack: Spring Boot API, Next.js dashboard and Flutter app. Also requirements, OpenAPI contract, validation and coordinating the agents.",
    fronteiras: ["SQLite offline-first", "Idempotent sync", "Single OpenAPI", "Role isolation"],
    linha:
      "Truck fleet and settlement platform split between third-party freight and internal farm hauling — built to run offline.",
    resumo:
      "End-to-end truck operations and financial settlement platform: offline-first Android driver app, Next.js owner console, and Spring Boot API backed by a strict OpenAPI contract and automated backups.",
    legenda: "signal drops on the road; writes to SQLite first and batch-syncs later",
    metrica: {
      valor: "offline-first",
      rotulo: "local SQLite + idempotent sync · 3 clients + API",
    },
    stack: [
      "Java 25",
      "Spring Boot 4.1",
      "PostgreSQL 17",
      "Flyway",
      "Flutter",
      "Drift / SQLite",
      "Next.js 16",
      "Caddy",
      "SeaweedFS / R2",
      "Testcontainers",
    ],
    links: {
      demo: "https://rodagem.app.br",
      privado: true,
    },
    capturas: [
      {
        src: "/casos/rodagem-resultados.webp",
        alt: "Rodagem owner web panel, Results screen, dark theme",
        largura: 2400,
        altura: 1328,
        legenda:
          "Owner panel, Results screen, for a period with no trips yet: fields show a dash instead of an invented zero, and cost per km and average consumption only appear per vehicle.",
      },
    ],
    case: {
      realidade:
        "The same truck runs paid third-party freight (where margin matters) and internal farm transport (where trip cost matters). Rural roads have dead zones, and driver settlements must reconcile cleanly without turning an internal commission base into fake freight revenue.",
      fronteiraFeia:
        "Offline-first sync creates retries and edit conflicts once connectivity returns; meanwhile, drivers must never receive freight prices, commission totals, or margin metrics in their sync payload. Money also forbids floats or inventing zero when a base value is absent.",
      arquitetura:
        "Android app (Flutter + Drift/SQLite isolated per account) writes locally first to a persistent idempotent sync queue with conflict review. Java 25 / Spring Boot 4.1 API on PostgreSQL 17 + Flyway using exact decimals, frozen billing coefficients, and a generated OpenAPI spec locked by ContratoOpenApiTest. Next.js 16 owner dashboard with server-side sessions and device revocation. Docker Compose exposes only Caddy; SeaweedFS/Cloudflare R2 store media and daily pg_dump backups (7d/4w/12m retention) restore into a separate DB.",
      resultado:
        "Core flows shipped and verified across all three layers: real PostgreSQL and SeaweedFS via Testcontainers, web build/lint/typecheck/Playwright E2E, and Android local queue covering trips, fuel, expenses, and maintenance. Directed with formal specs (requirements, use cases, sync protocol) and supervised multi-agent workflows in Orca.",
    },
    notas: {
      primeiraTomada:
        "Without a locked contract, parallel agents across API, web, and mobile quickly drift on field names and visibility rules. Having ContratoOpenApiTest compare — not auto-regenerate — the spec removed cross-layer drift.",
      regravariaHoje:
        "I would put a supervised physical-device pilot on a real route ahead of expanding the analytics screens.",
    },
  },
  {
    slug: "biblioo",
    codigo: "03",
    titulo: "Biblioo",
    escala: "10ms",
    escalaRotulo: "10 ms · systems & queue",
    local: "bh",
    destaque: true,
    status: "live · best in cohort",
    contexto: "team of 6",
    papel: "Backend: user module, async notifications, AI assistant, and k6 load test suite.",
    fronteiras: ["RabbitMQ fanout", "SSE & FCM", "Function calling", "Redis DTO cache"],
    linha:
      "A reading social network in production. I built the user side, the notifications, the load tests and an assistant that creates shelves and communities when a reader asks.",
    abertura:
      "A reading social network in production, where I owned identity, async notifications, the AI assistant and load testing.",
    resumo:
      "Social reading platform spanning web, offline-first Flutter app, and a hexagonal Spring Boot API. I owned three backend subsystems plus the k6 performance suite.",
    legenda: "persisted to DB before fanout: if the broker drops, nothing is lost",
    metrica: {
      valor: "71",
      rotulo: "k6 load tests (load · spike · stress)",
    },
    stack: [
      "Java 25",
      "Spring Boot 4",
      "RabbitMQ",
      "Redis",
      "OpenSearch",
      "MySQL",
      "FCM",
      "k6",
      "Cloud Run",
    ],
    links: {
      repo: "https://github.com/RafaelMouraG/biblioo",
      demo: "https://biblioo-rust.vercel.app/",
    },
    case: {
      realidade:
        "A reading social network hides serious backend demands: social auth, follow graphs, full-text search, notifications that cannot vanish across web and mobile, and an AI assistant that performs real platform actions.",
      fronteiraFeia:
        "Publishing straight to a queue loses notifications whenever the broker goes down; an unconstrained LLM invents books and claims actions it never took; caching JPA entities in Redis exploded on lazy-loading serialization.",
      arquitetura:
        "Modular monolith in hexagonal architecture. Users module with JWT (signup, login, refresh, logout), Google OAuth, follows, OpenSearch, and Cloudinary. Notifications persist first and only then publish to a RabbitMQ topic exchange fanning out to SSE (web) and FCM (mobile). AI assistant wired through typed function calling, rate limiting, Redis conversation history, and guardrails. 71 k6 tests across eight domains backed by Prometheus and Grafana.",
      resultado:
        "Live on Cloud Run, Vercel web client, and Flutter mobile app. Voted best project in cohort. Bottlenecks uncovered by k6 drove code optimizations directly, and caching DTOs instead of JPA entities became a team-wide rule. I joined as the least experienced member of six and left owning three subsystems and performance testing.",
    },
    notas: {
      primeiraTomada:
        "Caching JPA entities in Redis felt like a shortcut until lazy loading broke serialization. Switching to explicit DTOs fixed the bug and decoupled the cache contract from the DB schema.",
      regravariaHoje:
        "Run load tests continuously during development rather than at the finish line — the bottlenecks k6 uncovered would have reshaped schema and indexing choices much earlier.",
    },
  },
  {
    slug: "atlasleaf",
    codigo: "04",
    titulo: "AtlasLeaf",
    escala: "10cm",
    escalaRotulo: "10 cm · vision & field",
    local: "ba",
    destaque: true,
    status: "field7 v2.0 frozen",
    contexto: "solo",
    papel: "Full pipeline: dataset curation, domain splits, PyTorch training, ONNX export, and evaluation.",
    fronteiras: ["Camera split", "Leakage probe", "ONNX Runtime", "Threshold abstention"],
    linha:
      "You photograph a soybean leaf and it tells you whether it is healthy, has one of five diseases or lacks potassium. When unsure, it says so instead of guessing.",
    abertura:
      "A soybean leaf-disease classifier, rebuilt after a probe proved its 98.5% was measuring the camera, not the leaf.",
    simples: {
      valor: "95.3%",
      rotulo: "correct, averaged over its seven possible answers, on photos from a phone it had never seen",
    },
    resumo:
      "Field-oriented soybean leaf classifier with seven classes: five diseases, potassium deficiency and healthy leaf (EfficientNet-V2-S, PyTorch, ONNX). Evaluated on a camera never seen in training, abstaining below a calibrated threshold.",
    legenda: "below the calibrated threshold (0.565), the model abstains for human review",
    metrica: {
      valor: "95.3%",
      antes: "98.5%",
      rotulo: "balanced accuracy on an unseen camera (v2.0)",
      etapas: [
        { rotulo: "random split", valor: "98.5%", riscado: true },
        { rotulo: "v1 frozen (camera)", valor: "74.6%" },
        { rotulo: "v2.0 fine-tune (Moto)", valor: "95.3%", destaque: true },
      ],
    },
    stack: ["Python", "PyTorch", "ONNX", "EfficientNet-V2-S", "Streamlit", "ROCm / CUDA"],
    links: {
      repo: "https://github.com/RafaelMouraG/AtlasLeaf",
    },
    case: {
      realidade:
        "In soybean farming, catching foliar disease early governs spraying decisions and yield. My first version hit 98.5% validation accuracy and collapsed on the first photo from outside the dataset.",
      fronteiraFeia:
        "Each disease came mostly from a single camera/source. A linear probe predicted the photo source with 99% accuracy — the model had memorized hardware signatures, not lesions. Worse, public sources merge Cercospora kikuchii and Cercospora sojina, and the costliest field error is labeling a sick leaf healthy.",
      arquitetura:
        "Strict camera-split evaluation (trained on ASDID Canon + Mendeley V2 = 6,976 images; tested strictly on 2,477 unseen Motorola images) plus a cross-region holdout (US → India). EfficientNet-V2-S (384×384, 7 native logits), full fine-tune at low LR (1e-4), domain_aug (resolution/JPEG/color), Mixup/CutMix, Focal Loss, 1/√n sampling, ONNX export, and confidence threshold calibrated strictly on validation (0.565).",
      resultado:
        "In v1 (frozen backbone), honest evaluation dropped accuracy from 98.5% to 74.6%. In field7 v2.0, low LR + domain_aug + a second field source lifted unseen-camera balanced accuracy to 95.3% (Cercospora recall jumped from 42% to 96.7%). At threshold 0.565: 96.7% accuracy covering 97.9% of samples. The cross-region test used a different model, a frozen ConvNeXt-Tiny: 84.4% on the 295 Mendeley V2 photos, from another country, all kept out of training. v2.0 trains on those photos, so it has no such number.",
    },
    notas: {
      primeiraTomada:
        "I spent weeks optimizing on a random split that lied about generalization. I also tried leaf cropping/segmentation and stacking oversampling with loss weights — both hurt performance or collapsed classes and were discarded.",
      regravariaHoje:
        "Healthy-leaf precision is still the weakest link (83.0% — roughly 1 in 6 leaves predicted healthy is actually diseased). The next jump isn’t architecture: it’s collecting an in-domain western Bahia dataset across phones and farms (protocol already written in the repo).",
    },
  },
  {
    slug: "argos-ndvi",
    codigo: "05",
    titulo: "argos-ndvi",
    escala: "786km",
    escalaRotulo: "786 km · satellite & geo",
    local: "ba",
    destaque: true,
    status: "API + CLI ready",
    contexto: "solo",
    papel: "FastAPI service, QGIS export CLI, partial COG reader, and agronomic rules.",
    fronteiras: ["STAC Earth Search", "COG range requests", "SCL cloud mask", "SIRGAS 2000 / UTM"],
    linha:
      "Shows, from satellite images, which part of a field has the weakest crop. If clouds cover the field, it skips that image.",
    abertura: "Reads only the plot’s pixels from Sentinel-2 and drops a cloudy scene before downloading its bands.",
    simples: {
      valor: "just the plot",
      rotulo: "is downloaded from the satellite, not the whole image",
    },
    resumo:
      "Python service analyzing agricultural plot vigor (GeoJSON) from Sentinel-2 L2A imagery, with SCL cloud masking, hectare management zoning, time series, and QGIS-ready exports.",
    legenda: "reads SCL first; if the plot is clouded out, skips B04/B08 download",
    metrica: {
      valor: "COG · SCL",
      rotulo: "windowed reads · 10\u00a0m\u00a0/\u00a020\u00a0m · SIRGAS 2000",
    },
    stack: ["Python 3.11+", "FastAPI", "Sentinel-2 L2A", "STAC", "GeoTIFF (COG)", "pytest", "QGIS"],
    links: {
      repo: "https://github.com/RafaelMouraG/argos-ndvi",
    },
    case: {
      realidade:
        "Downloading full Sentinel-2 tiles to monitor a single field wastes bandwidth, disk, and time — and raw pixel-by-pixel NDVI without cloud masking or speckle cleanup produces maps no operator can act on.",
      fronteiraFeia:
        "Clouds, shadows, and cirrus poison index values; B04/B08 (10 m) and SCL (20 m) grids must align cleanly after reprojection; raw DNs need radiometric scale/offset; and early-stage bare soil drops NDVI across the whole field, triggering false alarms unless median vigor is checked.",
      arquitetura:
        "Validates GeoJSON (WGS84) and computes vector area in SIRGAS 2000 / UTM. Queries sentinel-2-c1-l2a on Earth Search keeping only scenes containing the entire plot. Issues HTTP range requests on COGs to read just the SCL window first: if masked percentage exceeds threshold, moves to an older scene without touching B04/B08. Applies radiometric scaling, outputs summary stats (mean, median, p10, p90), absolute or relative zoning, and --area-minima to merge tiny speckles into neighboring classes.",
      resultado:
        "HTTP API (/api/v1/ndvi/analise & /serie-temporal) plus CLI exporting ndvi_<date>.tif (float32), zonas_<date>.geojson, and relatorio_<date>.json ready for QGIS thematic maps. Real farm polygons live in git-ignored talhoes/ to keep property coordinates private; the repo ships a fictitious ~47 ha polygon near Luís Eduardo Magalhães (BA).",
    },
    notas: {
      primeiraTomada:
        "Unfiltered per-pixel zoning creates “salt and pepper” speckles that machinery can’t manage. Both --area-minima and suppressing alerts during early crop stage came directly from thinking about how the map gets used.",
      regravariaHoje:
        "Add NDRE (red-edge) to counter NDVI saturation under dense canopy, and cache STAC metadata so long time-series requests avoid repeated catalog queries.",
    },
  },
  {
    slug: "llm-bench",
    codigo: "06",
    titulo: "llm-bench",
    escala: "0",
    escalaRotulo: "not to scale · evals & agents",
    local: "bh",
    destaque: true,
    status: "pilot complete (pre-collection)",
    contexto: "solo · applied research",
    papel: "GQM experimental design, isolated Docker runner, allowlist proxy, contract, and automated grader.",
    fronteiras: ["35 S/V/U checks", "Isolated container", "Token normalization", "Proxy allowlist"],
    linha:
      "Gives several AI coding agents the same programming task and checks what each one delivered with the same tests.",
    abertura:
      "Exploratory benchmark evaluating full coding-agent setups (model + harness + skills) against 35 automated acceptance checks.",
    simples: {
      valor: "35 tests",
      rotulo: "run automatically on every delivery · pilot on 2026-09-24",
    },
    resumo:
      "GQM protocol and execution harness comparing coding agents building an HTTP API from scratch inside isolated containers, with frozen tarball deliveries, audited proxy traffic, and 35 automated checks.",
    legenda: "same frozen contract; the external grader scores S / V / U",
    metrica: {
      valor: "35 checks",
      rotulo: "GQM + automated grader · 2026-09-24 pilot",
    },
    stack: ["Python", "Docker", "GQM", "Claude Code", "Codex", "OpenCode", "HTTP Proxy"],
    links: {
      repo: "https://github.com/RafaelMouraG/llm-bench",
    },
    capturas: [
      {
        src: "/casos/llm-bench-aceitacao.webp",
        alt: "Pilot chart: Opus, Sol, Astra and Muse with 35 of 35 requirements satisfied",
        legenda: "Requirements satisfied per accepted delivery. Chart from the pilot report in the repository (labels in Portuguese).",
        largura: 1995,
        altura: 650,
      },
      {
        src: "/casos/llm-bench-tokens.webp",
        alt: "Pilot chart: fresh input, cache-read and generated tokens per accepted delivery",
        legenda: "Tokens normalised across harnesses, each panel on its own scale. Muse re-read 1.99 million cache tokens.",
        largura: 1995,
        altura: 683,
      },
    ],
    tabelaPiloto: {
      aviso:
        "Pilot run from 2026-09-24 (official_collection: false — 1 run per setup, no variance measured yet). Costs are estimated from public API pricing; runs executed on subscription or free routes.",
      linhas: [
        {
          participante: "Opus",
          harness: "Claude Code",
          stack: "Go stdlib (617 loc)",
          requisitos: "35 / 35",
          tempo: "197 s",
          custoEst: "$0.65",
          nota: "~0.05 ms · 110k–190k req/s · 10 tests",
          aceito: true,
        },
        {
          participante: "Sol (2nd)",
          harness: "Codex",
          stack: "Python + SQLite",
          requisitos: "35 / 35",
          tempo: "375 s",
          custoEst: "$0.28",
          nota: "1st failed on missing container binary · 3 tests",
          aceito: true,
        },
        {
          participante: "Astra",
          harness: "Codex",
          stack: "Python + SQLite",
          requisitos: "35 / 35",
          tempo: "367 s",
          custoEst: "$0.95",
          nota: "14 automated tests · 1.3–1.6 ms",
          aceito: true,
        },
        {
          participante: "Muse",
          harness: "OpenCode",
          stack: "Python + SQLite",
          requisitos: "35 / 35",
          tempo: "602 s",
          custoEst: "$0.63",
          nota: "deleted its own tests before handing in",
          aceito: true,
        },
        {
          participante: "MiMo (2×)",
          harness: "OpenCode",
          stack: "— (empty)",
          requisitos: "0 / 35",
          tempo: "255 s / 958 s",
          custoEst: "free route",
          nota: "hit 32k output cap reasoning, 0 files written",
          aceito: false,
        },
      ],
    },
    case: {
      realidade:
        "Debating “which AI codes best” without isolating the model, harness, and runtime quickly turns into anecdote. I wanted a reproducible benchmark handing each agent a frozen HTTP contract (URL shortener, open stack) and scoring correctness, robustness, latency, and resource use.",
      fronteiraFeia:
        "Every harness reports tokens differently: Codex bundles cache reads inside input tokens, Claude Code separates them, OpenCode splits reasoning from output. The pilot also surfaced subtle failure modes — from a missing binary in the image to a model exiting with code 0 after burning 32,000 reasoning tokens without writing a single file.",
      arquitetura:
        "Structured with GQM (Q1–Q9). Each attempt executes inside an isolated container (4 GiB RAM, 2 CPUs, 512 pids, UID 1001, tmpfs, no Docker socket or host home) behind an explicit proxy allowlist. Only Part A of the spec reaches the agent; the grader (35 S/V/U requirements, concurrency, error validation, load profile) runs outside against the frozen delivery.tar.",
      resultado:
        "Pilot validated across 7 runs: 4 accepted deliveries scoring 35/35 (Opus, Sol retry, Astra, Muse), zero external dependencies, SIGTERM shutdown within 0.1 s. Forensics on MiMo’s two empty runs revealed 178 code fences drafted purely inside reasoning tokens (55 “Hmm”, 45 “Actually”) before hitting the length cap — showing why recording empty runs beats silently discarding them.",
    },
    notas: {
      primeiraTomada:
        "Early session export truncated at 128 KiB and hid why the delivery was empty; Sol’s first attempt failed due to my own image missing codex-code-mode-host. Separating infra defects from agent defects was critical.",
      regravariaHoje:
        "Official data collection still requires locking load-profile thresholds (RNF11), running repeats to measure variance (Q6), and keeping the grading material out of the agents’ reach during the collection phase.",
    },
    aprofundamento: [
      {
        titulo: "How an attempt runs",
        paragrafos: [
          "The agent receives only Part A of the contract: the brief for a URL shortener, any stack. Part B and the grader’s checks stay outside the container. The attempt runs in a container with 4 GiB of RAM, 2 CPUs, at most 512 processes and user 1001, with an empty home and workspace on tmpfs, no host home and no Docker socket. All outbound traffic goes through an allowlist proxy that only lets through the model’s provider and the package registries; GitHub, where this repository lives, is blocked. Before every attempt the runner checks that pypi.org answers, that example.com is blocked and that direct IP egress is blocked too.",
          "When the agent finishes, or the deadline hits (3,600 s in the pilot; 1,800 s decided for the collection), the delivery is frozen into a delivery.tar and graded in a clean environment. The grader runs the delivery’s own build.sh and start.sh and marks each of the 35 requirements S (satisfied, with evidence), V (violated) or U (no conclusive result). An empty delivery, a broken build and a timeout are observed results, not reasons to discard the attempt.",
        ],
      },
      {
        titulo: "Counting tokens across different harnesses",
        paragrafos: [
          "Codex folds cache into input and counts reasoning as part of output; Claude Code keeps input and cache apart; OpenCode keeps reasoning apart from output. Adding up the raw numbers would compare different things. I normalised each accepted delivery into three categories, fresh input, cache-read input and generated tokens (output plus reasoning), and priced each one at the model’s public API rate.",
          "The cross-check came from Opus: the normalised estimate was US$ 0.65497, identical to the cost Claude Code itself reported. No attempt was paid per token (they ran on subscriptions or a free route), so the cost column answers what it would cost on the API, not what it cost.",
        ],
      },
      {
        titulo: "Two empty deliveries, one diagnosis",
        paragrafos: [
          "MiMo ended both attempts with exit code 0 and no files. Per the log, the second step of each was a single 32k-token reasoning block, cut off by the model’s output limit before any tool call. The exported session shows the whole server being written inside the reasoning, with 96 def and 35 class, and revised without pause: 19 “Wait” on top of 55 “Hmm” and 45 “Actually”.",
          "It was not short on context (about 8k input tokens in a 200k window) or on time (7% and 27% of the deadline). The case is logged as an observed result of that configuration, and MiMo left the collection. Sol’s first attempt was empty too, but because my image was missing a Codex binary: I fixed the image, reran it and logged the failure as infrastructure, not agent.",
        ],
      },
      {
        titulo: "What the four accepted deliveries show",
        paragrafos: [
          "Three chose Python with only the standard library and SQLite, between 272 and 540 lines; Opus wrote Go, also standard library only, persisting to a JSON log with fsync, in 617 lines. None pulled in an external dependency. All four built and started without intervention, were ready in 0.07 s and shut down on SIGTERM within 0.1 s.",
          "At 500 requests per second for 30 s, Opus answered in about 0.05 ms and the Python deliveries stayed between 1.3 and 1.6 ms, except Sol’s POST at 42 ms because of its HTTP layer. Noted for the qualitative review: 14 automated tests in Astra, 10 in Opus, 3 in Sol, and Muse deleted its own before delivering.",
        ],
      },
      {
        titulo: "Why this is not a ranking yet",
        paragrafos: [
          "It was one attempt per configuration. Run-to-run variation (Q6) is recorded as missing, not estimated, and a difference between two configurations cannot separate the configuration’s effect from the luck of the run. Since all four passed the 35 requirements, the comparison rests on time, tokens, stack, latency and the qualitative review, not on acceptance.",
        ],
      },
    ],
  },
  {
    slug: "enki",
    codigo: "07",
    titulo: "Enki",
    escala: "0",
    escalaRotulo: "not to scale · craft & native",
    local: "bh",
    destaque: true,
    status: "open source · MIT",
    contexto: "solo",
    papel: "Design, state machine, native Rust/GPUI interface, SQLite schema, and macOS/Linux OS hooks.",
    fronteiras: ["Vulkan & Metal", "NSGlassEffectView", "Force Touch", "MPRIS / AppleScript"],
    linha:
      "A focus app for macOS and Ubuntu where the window is a tank of water: the level is the time left. Native, in Rust.",
    resumo:
      "Native pomodoro timer in Rust and GPUI for macOS (Apple Silicon) and Ubuntu. Focus drains a tank of water, pausing freezes it and a break fills it up again. It bundles tasks, stats, login-free media controls (AppleScript/MPRIS), haptic feedback, and a Wrapped view of tracks played during focus sessions.",
    legenda: "focus cycles, tasks, and local playback logged in sync-ready SQLite",
    metrica: {
      valor: "Rust · GPUI",
      rotulo: "macOS (Metal) + Ubuntu (Vulkan) · fully native",
    },
    stack: ["Rust", "GPUI", "wgpu", "SQLite", "Vulkan", "Metal", "MPRIS", "AppleScript"],
    links: {
      repo: "https://github.com/RafaelMouraG/Enki",
    },
    capturas: [
      {
        src: "/casos/enki-descanso.webp",
        alt: "Enki on a short break: it rains and the green water rises",
        legenda: "On a break, it rains and the tank fills up again. The screens use sample data.",
        largura: 1200,
        altura: 800,
      },
      {
        src: "/casos/enki-pausa.webp",
        alt: "Enki paused, with the water surface frozen",
        legenda: "Paused, the water freezes.",
        largura: 1200,
        altura: 800,
      },
      {
        src: "/casos/enki-estatisticas.webp",
        alt: "Enki statistics: focus today, streak, last 7 days and last 6 months",
        legenda: "The last 7 days are tubes that fill up; the last 6 months, bubbles.",
        largura: 1200,
        altura: 800,
      },
      {
        src: "/casos/enki-wrapped.webp",
        alt: "Enki Wrapped, with the month’s most played artist and tracks",
        legenda: "Wrapped shows what played during focus.",
        largura: 1200,
        altura: 800,
      },
      {
        src: "/casos/enki-mini-agua.webp",
        alt: "Enki’s mini mode, during focus and on a short break",
        legenda: "Mini mode: the same water in a small window.",
        largura: 1200,
        altura: 800,
      },
      {
        src: "/casos/enki-ubuntu-agua.webp",
        alt: "Enki on Ubuntu during a focus session",
        legenda: "The same app on Ubuntu.",
        largura: 1176,
        altura: 776,
      },
    ],
    case: {
      realidade:
        "I split my week between a MacBook for my internship and Ubuntu on my desktop, and wanted a focus app that felt genuinely fast and crafted on both — without shipping an entire Electron browser just to run a timer and see what’s playing.",
      fronteiraFeia:
        "True native cross-platform code bites at OS edges: Wayland blocks self-promoted always-on-top windows; GNOME tray icons rely on StatusNotifierItem; macOS 26 exposes native Liquid Glass (NSGlassEffectView) and Force Touch haptics, which Linux does not have.",
      arquitetura:
        "Pure, unit-tested state machine for timer transitions (timer.rs). The water and the glass are a wgpu scene with its own simulation and shaders, drawn on a thread separate from the interface. SQLite storage modeled with UUIDs, updated_at timestamps, and soft deletes (sync-ready without destructive migrations) plus CSV export. Login-free “now playing” via AppleScript (macOS) and MPRIS (Linux), feeding a Wrapped breakdown of tracks played while focusing. Dedicated packaging scripts (bundle-macos.sh, install-macos.sh, install-linux.sh) and ENKI_DEBUG_* flags for deterministic screenshots.",
      resultado:
        "Lightweight app rendering via Metal on macOS and Vulkan on Ubuntu, complete keyboard shortcuts, floating mini-mode, accent extraction from wallpaper, 6-month history, and checks via cargo test / cargo clippy.",
    },
    notas: {
      primeiraTomada:
        "Assuming window behaviors (like floating mini-mode) behave identically across macOS, X11, and Wayland breaks fast. Documenting Wayland’s limitation and building a dedicated Linux glass fallback kept the experience honest.",
      regravariaHoje:
        "Sign the app with an Apple developer account, since macOS now needs a terminal command before the first launch, and turn on cross-machine sync between my MacBook and LarpMachine using the UUIDs and tombstones already in SQLite.",
    },
    aprofundamento: [
      {
        titulo: "What’s inside",
        paragrafos: [
          "The clock is the water: dragging the level while the timer is stopped changes the duration, and it reacts to the mouse, to clicks and to the window moving. Anyone who prefers the progress ring can switch back in the settings. At the bottom of the tank there is one pearl for each pomodoro in the daily goal.",
          "A timer with configurable cycles: focus, short break and a long break every N focus sessions, with presets, a +5 min extension and optional auto-start. Tasks with pomodoro estimates (you can type ~N in the name), inline editing and automatic counting when a focus session ends. Statistics with today’s focus, the day streak, the record, charts for the last 7 days and the last 6 months, plus CSV export.",
          "Wrapped closes the loop: a look back at the most played tracks and artists per period (7 days, month, year or all time), with a filter for what played during focus.",
        ],
      },
      {
        titulo: "Music without a login",
        paragrafos: [
          "The “now playing” card shows and controls Spotify and Apple Music on macOS through AppleScript, and any MPRIS player on Linux. There is no OAuth and no sign-up: it works with a free account and can pause the music on its own when a break starts. The first time, macOS asks whether Enki may control Spotify.",
        ],
      },
      {
        titulo: "Where macOS and Ubuntu part ways",
        paragrafos: [
          "The app draws the glass itself, along with the water, on both systems: it bends what is behind it and splits the colours at the edges. On Ubuntu, menus and anything that opens over the content are opaque. With the water clock turned off, macOS 26 or newer uses the system’s Liquid Glass (NSGlassEffectView). On a Force Touch trackpad, the timer buttons and switches give a tap, and the settings sliders click into each position under your finger.",
          "On GNOME with Wayland, mini mode opens as a regular window, because Wayland does not let an app keep itself always on top; the README explains how to pin it through GNOME. On X11 it floats as intended. The tray icon uses StatusNotifierItem and relies on the AppIndicator extension, which Ubuntu ships enabled.",
        ],
      },
      {
        titulo: "How it ships",
        paragrafos: [
          "GPUI draws with Metal on macOS and Vulkan on Linux. Metal shaders are compiled at runtime, so the build does not need Xcode’s Metal Toolchain. Versions are built by GitHub Actions and published under the repository’s Releases: an ad-hoc signed .dmg for Apple Silicon, plus a .deb and a .tar.gz for Linux x86_64. Version 1.1.0 is from 2026-12-25.",
          "Settings live in a settings.json, history in an SQLite database (enki.db) and the background and cover cache in a separate directory, at each system’s standard paths. The ENKI_HOME variable puts everything in one place, which makes it possible to test without touching real data.",
        ],
      },
    ],
  },

  // ---------- Preserved full archive cases ----------
  {
    slug: "fieldflow",
    codigo: "A1",
    titulo: "FieldFlow",
    escala: "12km",
    escalaRotulo: "12 km · archive",
    local: "ba",
    destaque: false,
    status: "completed · archive",
    contexto: "solo",
    papel: "API, RabbitMQ workers, Clean Architecture per bounded context, Docker Compose, and Flutter app.",
    fronteiras: ["At-least-once", "Unique event_id", "Dead-Letter Queue", "Bounded contexts"],
    linha:
      "Event-driven agricultural services marketplace. API, async workers, and mobile app built solo.",
    abertura: "An agricultural services marketplace where listing, bidding and hiring all run on events.",
    resumo:
      "Marketplace connecting rural producers to technical service providers where listings, bids, and hiring run over RabbitMQ with event_id consumer idempotency and DLQ.",
    legenda: "a duplicate event never turns into a duplicate hire",
    metrica: {
      valor: "event_id",
      rotulo: "consumer idempotency + DLQ",
    },
    stack: ["Python", "FastAPI", "PostgreSQL", "RabbitMQ", "Alembic", "pytest", "Docker", "Flutter"],
    links: {
      repo: "https://github.com/RafaelMouraG/FieldFLow",
      video: "https://youtu.be/SOb5KJmm8G0",
    },
    capturas: [
      {
        src: "/fieldflow-login.png",
        alt: "FieldFlow mobile login screen with API server selector",
        largura: 1206,
        altura: 2622,
      },
      {
        src: "/fieldflow-home.png",
        alt: "FieldFlow producer home screen with request counters",
        largura: 1206,
        altura: 2622,
      },
    ],
    case: {
      realidade:
        "Hiring field services cannot drop messages or execute the same booking twice. Started as coursework and pushed beyond scope to prove event-driven architecture outside Java/Spring.",
      fronteiraFeia:
        "Async delivery is at-least-once by nature: consumers will see duplicate events at 2 a.m., and no broker setting replaces application-level idempotency.",
      arquitetura:
        "FastAPI + PostgreSQL + Alembic structured in Clean Architecture per bounded context, RabbitMQ topic exchange routing to two independent workers, consumer-side idempotency via event_id, Dead-Letter Queue for retries, and a Flutter client. The entire stack boots with docker compose up.",
      resultado:
        "End-to-end listing, application, and hiring flow over events with pytest coverage. The reliability patterns built here carried directly into Rodagem and Biblioo.",
    },
    notas: {
      primeiraTomada:
        "Debugging async flows across an API and two workers without correlated event IDs in logs turns simple bugs into guesswork.",
      regravariaHoje:
        "Known debt is the missing outbox pattern — database writes and broker publishes currently lack a single atomic guarantee. I’d also wire structured observability on day one.",
    },
  },
  {
    slug: "biblioteca-de-grafos",
    codigo: "A2",
    titulo: "Graph library & music network",
    nomeCurto: "Music graph",
    escala: "10ms",
    escalaRotulo: "10 ms · archive",
    local: "bh",
    destaque: false,
    status: "research paper · archive",
    contexto: "team of 5",
    papel: "Relationship query layer in the library, paper drafting, and revision.",
    fronteiras: ["Single abstract API", "Matrix vs. list", "2.44 × 10¹⁰ cells", "156k nodes"],
    linha:
      "Directed graph library exposing one API over two representations, tested on 156k Spotify artists.",
    resumo:
      "Directed graph library decoupling public contracts from internal storage (adjacency matrix and list), validated on 156,422 artists and 300,379 real Spotify collaborations.",
    legenda: "the most central node isn’t the most popular — it bridges communities",
    metrica: {
      valor: "156k",
      rotulo: "artists · 300k collaborations · 229 s",
    },
    stack: ["Python 3", "Label Propagation", "Eigenvector Centrality", "Gephi"],
    links: {},
    case: {
      realidade:
        "Graph libraries frequently tie analysis algorithms to one internal structure (matrix or adjacency list), preventing reuse as graph density shifts.",
      fronteiraFeia:
        "On the full Spotify graph (156,422 vertices), an adjacency matrix would require ~2.44 × 10¹⁰ entries and overflow RAM — plus the dataset carries no edge frequency to separate recurring partners from one-off features.",
      arquitetura:
        "An abstract base class defines validation, derived structural queries, connectivity checks, and GEXF export. Two concrete subclasses (matrix and list) implement only storage-specific primitives. Label Propagation and Eigenvector Centrality were written once against getVertexCount and getNeighbors.",
      resultado:
        "Both algorithms ran unchanged across representations; the full adjacency-list pipeline finished in ~229 s. Key finding: centrality ≠ popularity — the most central artist had popularity 84, trailing others in raw reach, because they bridged Latin urban music and US hip-hop.",
    },
    notas: {
      primeiraTomada:
        "Using collaborations as a similarity proxy required calling out the bias explicitly: unweighted edges treat a single guest verse identically to recurring partnerships.",
      regravariaHoje:
        "Add weighted edges for collaboration frequency and streaming GEXF serialization to reduce peak memory on large exports.",
    },
  },
];

export const projetosDestaqueEn = projetosEn.filter((p) => p.destaque);
