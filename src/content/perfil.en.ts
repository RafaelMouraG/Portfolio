import type { Perfil } from "./perfil";

export const perfilEn: Perfil = {
  nome: "Rafael Ganascini de Moura",
  nomeCurto: "Rafael Moura",
  serial: "FU-01",

  posicionamento:
    "Full-stack software engineering and applied AI — from messy manual operations to production systems.",

  tese: {
    forte: "From real problems to live software.",
    suave: "From the backend to the screen, with integrations and practical AI built for daily use.",
  },

  origemLinha:
    "I grew up on Fazenda Moura in western Bahia. Today I study Software Engineering at PUC Minas and build software that replaces messy manual work.",

  statusLinha: "Intern at Business Tec · PUC Minas",
  focoVagas: "Open to software engineering and forward-deployed engineer (FDE) roles.",
  abertura: {
    papel: "Full-stack developer, Java and TypeScript",
    quem: "Intern at Business Tec and third-year Software Engineering student at PUC Minas, in Belo Horizonte, Brazil.",
    prova: {
      texto: "At a real produce store, our system cut bank reconciliation from about",
      forte: "4 hours a week to 15 minutes",
      slug: "hortifruti-santa-luzia",
    },
  },
  cidade: "Belo Horizonte",
  rota: "Western Bahia ↔ BH",
  idiomasResumo: "PT native · EN working proficiency (B1 Pearson)",

  estagioAtual: {
    etiqueta: "Current role",
    empresa: "Business Tec",
    papel: "Full-stack Development Intern, Java and Angular · remote",
    periodo: "Aug 2026 – Aug 2027",
    resumo30s:
      "Working on the back end and front end of the company’s live systems, with Spring Boot and Angular: I documented Portal Useligas and now unify login and permissions across separate portals.",
    detalhe3min:
      "Day-to-day work inside an active legacy codebase (JSF, PrimeFaces, Hibernate, Tomcat), untangling workflows spread across separate portals and aligning access rules without disrupting existing operators.",
    notaLossless:
      "On the front end, I work with Angular and TypeScript. Legacy code teaches a discipline greenfield repos skip: before rewriting any screen, document the contract and lock down the auth boundary.",
    entregas: [
      "Technical documentation for Portal Useligas",
      "Unified login & permissions across portals",
      "Production Java web maintenance and features",
    ],
    stack: ["Java", "Spring Boot", "Angular", "TypeScript", "JSF", "PrimeFaces", "Hibernate", "Tomcat"],
  },

  sobreTitulo: "I’d rather measure right than polish a vanity metric.",
  sobre: [
    "I come from western Bahia, where my family runs Fazenda Moura (soybeans), and I’m a junior Software Engineering student at PUC Minas in Belo Horizonte, graduating in December 2027.",
    "I’m drawn to the messy edge where software meets operators, legacy systems, and noisy real-world data: gathering requirements from real clients, normalizing ugly bank statements, shipping fault-tolerant backends, and questioning any model whose accuracy looks too clean too early.",
  ],

  techsPrincipais: [
    {
      grupo: "Backend & production",
      itens: ["Java 21/25", "Spring Boot", "Hibernate", "Python", "FastAPI", "PostgreSQL", "MySQL", "Flyway"],
    },
    {
      grupo: "Messaging, search & infra",
      itens: ["RabbitMQ", "Redis", "OpenSearch", "Docker", "Caddy", "Testcontainers", "k6", "Linux"],
    },
    {
      grupo: "Data, vision & geo",
      itens: ["PyTorch", "ONNX", "Sentinel-2 / STAC", "GeoTIFF (COG)", "QGIS"],
    },
    {
      grupo: "Front end, apps & desktop",
      itens: ["TypeScript", "Angular", "Next.js / React", "Flutter / SQLite", "JSF / PrimeFaces", "Rust (GPUI)"],
    },
  ],

  links: {
    github: "https://github.com/RafaelMouraG",
    linkedin: "https://www.linkedin.com/in/rafael-ganascini-de-moura-719107271",
    email: "rafaelganascinidemoura@gmail.com",
  },

  curriculos: [
    { rotulo: "Dev · EN", href: "/cv-dev-en.pdf", principal: true },
    { rotulo: "Dev · PT-BR", href: "/cv-dev-ptbr.pdf", principal: false },
    { rotulo: "Data · PT-BR", href: "/cv-dados-ptbr.pdf", principal: false },
  ],

  experiencia: [
    { local: "Business Tec", papel: "full-stack internship, Java and Angular", periodo: "Aug 2026 – now" },
    { local: "Hortifruti Santa Luzia", papel: "backend & integrations · real client (team of 6)", periodo: "project" },
    { local: "Ávila Lótus", papel: "1st real client · 26 functional requirements", periodo: "project" },
    { local: "PUC Minas", papel: "B.Sc. in Software Engineering", periodo: "2024 – 2027" },
  ],

  reconhecimentos: [
    {
      destaque: "3×",
      titulo: "Best project in cohort.",
      descricao: "Biblioo, Ávila Lótus, and FeedbackFusion across PUC Minas interdisciplinary capstones.",
    },
  ],

  complementares: [
    {
      nome: "FieldFlow",
      categoria: "12 km · solo",
      descricao:
        "Event-driven agricultural services marketplace (FastAPI, RabbitMQ, PostgreSQL, Flutter). Consumer idempotency via event_id and DLQ.",
      href: "/en/projects/fieldflow",
      interno: true,
      etiqueta: "full case",
    },
    {
      nome: "Graph library & music network",
      categoria: "10 ms · data",
      descricao:
        "One abstract API over matrix and adjacency list, validated on 156,422 Spotify artists and 300,379 collaborations.",
      href: "/en/projects/biblioteca-de-grafos",
      interno: true,
      etiqueta: "full case",
    },
    {
      nome: "Software Experimentation Lab",
      categoria: "not to scale · research",
      descricao:
        "Team of 3 (with Athos & Mateus): code review intensity vs. module coupling + DORA metrics, AI vs. manual coding, hypothesis tests, and pentesting (OWASP ZAP vs. Nuclei).",
      href: "https://github.com/RafaelMouraG/Laboratorio-de-Experimentacao-de-Software",
      etiqueta: "repo ↗",
    },
    {
      nome: "Ávila Lótus",
      categoria: "1 m · real client",
      descricao:
        "Scheduling, intake, and Gmail API billing for an independent massage therapist. 26 functional requirements · best project in cohort.",
      href: "https://avila-lotus.onrender.com/",
      etiqueta: "demo ↗",
    },
    {
      nome: "Modeling skills",
      categoria: "not to scale · tooling",
      descricao:
        "Custom agent skills (modelagem-requisitos and modelagem-caso-uso) producing FR/NFR/BR tables, traceability matrices, and PlantUML diagrams.",
      etiqueta: "internal",
    },
    {
      nome: "FeedbackFusion",
      categoria: "1 m · team",
      descricao:
        "Corporate feedback platform with gamification · best project in cohort (PUC Minas).",
      etiqueta: "awarded",
    },
  ],

  agora: {
    atualizadoEm: "December 2026",
    abertura:
      "A short snapshot of what is actually moving right now — no endless backlog, just active threads.",
    entradas: [
      {
        frente: "Internship",
        escala: "1 m",
        titulo: "Unifying login & permissions at Business Tec",
        detalhe:
          "Building, with Spring Boot on the backend and Angular on the front end, the application that unifies login and permissions across Portal Useligas and the scheduling portals, following the Useligas documentation pass.",
      },
      {
        frente: "Research · 6th term",
        escala: "not to scale · meta",
        titulo: "Code review intensity vs. module coupling",
        detalhe:
          "Studying with Athos and Mateus (advised by Prof. Danilo Maia) whether stricter review intensity slows or shifts structural coupling growth across commit histories.",
      },
      {
        frente: "Coursework",
        escala: "786 km",
        titulo: "Geoprocessing, Software Testing & Measurement",
        detalhe:
          "Wrapping up the term with argos-ndvi, which uses satellite images to show where a crop is weakest, alongside Software Testing, Measurement & Experimentation, and Engineering Economics.",
      },
      {
        frente: "Personal builds",
        escala: "not to scale · craft",
        titulo: "Rodagem, Enki, and llm-bench",
        detalhe:
          "Refining Rodagem’s offline-first sync workflow with supervised agents in Orca, polishing the native Rust/GPUI timer Enki, and preparing the official run of llm-bench, which compares AI agents on the same task.",
      },
    ],
    foraDoCodigo:
      "Unwinding with Valorant or CS and listening to full progressive rock and grunge albums on dedicated headphones.",
  },

  colophon: {
    abertura:
      "This portfolio is one continuous descent, from orbit to a soybean leaf, made with real images: NASA’s photo of the Earth, satellite mosaics of western Bahia and my own photos. Each project sits at the place or scale it belongs to. Quick to scan for recruiters, deep enough for anyone who wants to audit the decisions.",
    arquitetura: [
      {
        item: "Stack",
        detalhe: "Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS v4. No CMS, no database — all content is typed and versioned in src/content/.",
      },
      {
        item: "Localization",
        detalhe: "Real routes (/ and /en, /projetos/[slug] and /en/projects/[slug]) with dedicated root layouts, html lang, canonical URLs, and cross-linked hreflang.",
      },
      {
        item: "Diagrams",
        detalhe: "Thin-line SMIL/CSS SVGs (paused under prefers-reduced-motion) plus one architecture drawing per project, as server-rendered SVG.",
      },
      {
        item: "Typography",
        detalhe: "Archivo, a single family with a width axis: wide capitals for map lettering, normal width for reading, tabular figures on the scales. Lucide icons.",
      },
      {
        item: "Images",
        detalhe: "Earth: NASA EPIC/DSCOVR, 28 Dec 2021. Satellite: Sentinel-2 cloudless 2016 by EOX (CC BY 4.0). The field and the leaf are my own photos; the leaf was upscaled with AI. The camera, scale bar and coordinates are computed in code from each image’s real position.",
      },
    ],
    agentesTitulo: "Agent transparency",
    agentesTexto:
      "I started on the backend, in Java and Python. Today I’m full stack: Angular at my internship and Next.js in Rodagem. This site was built and iterated with coding agents (inside Orca) from my own curation, real repositories, and strict verification of every published number. Nothing here is inflated or fabricated.",
    enkiNota:
      "Slot reserved for the real CSV/Wrapped snapshot exported directly from Enki (local SQLite). Rather than fabricating pomodoro counts, it stays visibly pending until the session export is attached.",
    bandas: [
      "Porcupine Tree",
      "Dream Theater",
      "Pearl Jam",
      "Alice in Chains",
      "Led Zeppelin",
    ],
    setup: [
      {
        nome: "LarpMachine",
        papel: "Personal projects, ML training & Rust builds",
        spec: "Ubuntu 26.04 · AMD RX 7800 XT · ROCm",
      },
      {
        nome: "MacBook",
        papel: "Internship & macOS builds (Enki / Metal)",
        spec: "macOS · Java / Angular development",
      },
      {
        nome: "Audio chain",
        papel: "Deep work & long sessions",
        spec: "TRN Black Pearl (DAC) → FiiO FT1",
      },
      {
        nome: "Workflow",
        papel: "Specification & orchestration",
        spec: "Orca · Claude Code · custom requirements/use-case skills",
      },
    ],
  },
};
