import { perfil, type Perfil } from "@/content/perfil";
import { perfilEn } from "@/content/perfil.en";
import { projetos, type Projeto } from "@/content/projetos";
import { projetosEn } from "@/content/projetos.en";
import type { EscalaId, Lente, ModoLeitura } from "@/lib/estado";

export type Idioma = "pt" | "en";

export const conteudo: Record<Idioma, { perfil: Perfil; projetos: Projeto[] }> = {
  pt: { perfil, projetos },
  en: { perfil: perfilEn, projetos: projetosEn },
};

export function caminhoDaHome(idioma: Idioma): string {
  return idioma === "pt" ? "/" : "/en";
}

export function caminhoDoCase(idioma: Idioma, slug: string): string {
  return idioma === "pt" ? `/projetos/${slug}` : `/en/projects/${slug}`;
}

export function caminhoAgora(idioma: Idioma): string {
  return idioma === "pt" ? "/agora" : "/en/now";
}

export function caminhoColophon(idioma: Idioma): string {
  return idioma === "pt" ? "/colophon" : "/en/colophon";
}

type Textos = {
  skip: string;
  nav: {
    agora: string;
    colophon: string;
    comandos: string;
    somOn: string;
    somOff: string;
    idiomaAlvo: string;
    idiomaAria: string;
  };
  escalas: Record<EscalaId, { curto: string; nome: string; sub: string }>;
  modos: {
    rotulo: string;
    aria: string;
    opcoes: Record<ModoLeitura, { titulo: string; dica: string }>;
  };
  lentes: {
    rotulo: string;
    aria: string;
    opcoes: Record<Lente, string>;
  };
  hero: {
    curriculo: string;
    copiarEmail: string;
    copiado: string;
    verCases: string;
    atualmente: string;
  };
  estagio: {
    entregas: string;
    nota: string;
    stack: string;
  };
  card: {
    lerCase: string;
    abrirDemo: string;
    repoPrivado: string;
    temExperimento: string;
    realidade: string;
    fronteira: string;
    papel: string;
    primeiraTomada: string;
    regravaria: string;
    antes: string;
  };
  secoes: {
    casesTitulo: string;
    casesSub: string;
    arquivoTitulo: string;
    arquivoSub: string;
    sobreTitulo: string;
    stackTitulo: string;
    trajetoriaTitulo: string;
    contatoTitulo: string;
    contatoFrase: string;
    contatoSub: string;
    curriculos: string;
    github: string;
    linkedin: string;
  };
  caso: {
    voltar: string;
    ficha: {
      papel: string;
      contexto: string;
      status: string;
      fronteiras: string;
      stack: string;
      origem: string;
    };
    links: {
      demo: string;
      repo: string;
      privado: string;
      video: string;
    };
    atos: {
      realidade: string;
      fronteiraFeia: string;
      arquitetura: string;
      resultado: string;
    };
    notasTitulo: string;
    notasSub: string;
    primeiraTomada: string;
    regravariaHoje: string;
    capturas: string;
    pilotoTitulo: string;
    pilotoColunas: [string, string, string, string, string, string, string];
    anterior: string;
    proximo: string;
    todosCases: string;
    duvida: string;
    voltarTopo: string;
    arquivoAviso: string;
  };
  agora: {
    titulo: string;
    etiqueta: string;
    atualizado: string;
    fora: string;
    voltar: string;
  };
  colophon: {
    titulo: string;
    etiqueta: string;
    arquitetura: string;
    enkiTitulo: string;
    enkiStatus: string;
    enkiMetricas: [string, string, string];
    bandasTitulo: string;
    setupTitulo: string;
    voltar: string;
  };
  relogio: {
    cidade: string;
    titulo: string;
    iniciar: string;
    pausar: string;
    reiniciar: string;
    concluido: string;
    conhecerEnki: string;
    abrirAria: string;
  };
  paleta: {
    placeholder: string;
    semResultado: string;
    grupos: {
      cases: string;
      arquivo: string;
      acoes: string;
    };
    acoes: {
      irAgora: string;
      irColophon: string;
      trocarIdioma: string;
      copiarEmail: string;
      alternarSom: string;
      modo30s: string;
      modo3min: string;
      modoLossless: string;
      lenteFde: string;
      lenteDados: string;
    };
    easterLegiao: {
      codigo: string;
      msg: string;
      dica: string;
    };
    easter985: {
      codigo: string;
      msg: string;
      acao: string;
    };
    atalhoEsc: string;
  };
  diagrama: {
    banco: string;
    web: string;
    mobile: string;
    limiar: string;
    confiante: [string, string];
    abstencao: [string, string];
    extrato: string;
    lancamentos: string;
    eventos: string;
    contratacao: string;
    comunidadeA: string;
    comunidadeB: string;
    popularidade: string;
    semSinal: string;
    filaLocal: string;
    syncLote: string;
    freteFazenda: string;
    scl: string;
    talhao: string;
    pulaCena: string;
    contrato: string;
    sandbox: string;
    avaliador: string;
    foco: string;
    musica: string;
    portais: string;
    acessoUnico: string;
  };
};

export const textos: Record<Idioma, Textos> = {
  pt: {
    skip: "Pular para o conteúdo",
    nav: {
      agora: "agora",
      colophon: "colophon",
      comandos: "buscar",
      somOn: "Desativar clique tátil",
      somOff: "Ativar clique tátil",
      idiomaAlvo: "EN",
      idiomaAria: "EN, read this page in English",
    },
    escalas: {
      "1m": { curto: "1m", nome: "Balcão & legado", sub: "cliente real" },
      "12km": { curto: "12km", nome: "Estrada", sub: "operação offline" },
      "10ms": { curto: "10ms", nome: "Sistemas", sub: "filas & carga" },
      "10cm": { curto: "10cm", nome: "Folha", sub: "visão computacional" },
      "786km": { curto: "786km", nome: "Órbita", sub: "Sentinel-2 / geo" },
      "0": { curto: "sem escala", nome: "Meta & craft", sub: "evals & nativo" },
    },
    modos: {
      rotulo: "leitura",
      aria: "Profundidade de leitura dos projetos",
      opcoes: {
        "30s": { titulo: "30s", dica: "Resumo e impacto" },
        "3min": { titulo: "3min", dica: "Contexto e fronteiras" },
        lossless: { titulo: "Lossless", dica: "Decisões e dívidas" },
      },
    },
    lentes: {
      rotulo: "ordem",
      aria: "Ordenar projetos por lente",
      opcoes: {
        fde: "FDE · chão → órbita",
        dados: "Dados · IA → sistemas",
      },
    },
    hero: {
      curriculo: "Currículo (PDF)",
      copiarEmail: "Copiar e-mail",
      copiado: "Copiado",
      verCases: "Explorar escala ↓",
      atualmente: "status",
    },
    estagio: {
      entregas: "entregas-chave",
      nota: "nota lossless",
      stack: "stack",
    },
    card: {
      lerCase: "Abrir encarte →",
      abrirDemo: "no ar ↗",
      repoPrivado: "repo privado",
      temExperimento: "experimento interativo",
      realidade: "realidade",
      fronteira: "fronteira feia",
      papel: "meu papel",
      primeiraTomada: "1ª tomada",
      regravaria: "regravaria hoje",
      antes: "antes",
    },
    secoes: {
      casesTitulo: "Caderno de projetos",
      casesSub: "7 entradas principais · ajuste a profundidade acima ou abra o encarte completo.",
      arquivoTitulo: "Registro complementar & pesquisa",
      arquivoSub: "Projetos de arquivo, pesquisa acadêmica e ferramentas de uso diário.",
      sobreTitulo: "Origem & perfil",
      stackTitulo: "Stack (aguenta sabatina)",
      trajetoriaTitulo: "Linha do tempo",
      contatoTitulo: "Contato",
      contatoFrase: "Vamos colocar algo real de pé?",
      contatoSub: "Converso com gosto sobre backend, vagas FDE, integrações difíceis, dados no agro ou evals de agentes.",
      curriculos: "Currículos em PDF",
      github: "GitHub",
      linkedin: "LinkedIn",
    },
    caso: {
      voltar: "← voltar ao painel",
      ficha: {
        papel: "meu papel",
        contexto: "contexto",
        status: "status",
        fronteiras: "fronteiras tocadas",
        stack: "instrumentação",
        origem: "origem",
      },
      links: {
        demo: "Ver no ar ↗",
        repo: "Repositório ↗",
        privado: "Repositório privado",
        video: "Demo em vídeo ↗",
      },
      atos: {
        realidade: "01 · Realidade encontrada",
        fronteiraFeia: "02 · A fronteira feia",
        arquitetura: "03 · Arquitetura & entrega",
        resultado: "04 · O que mudou na prática",
      },
      notasTitulo: "Notas de gravação",
      notasSub: "Liner notes — o que falhou antes de acertar e o que eu mudaria hoje.",
      primeiraTomada: "Primeira tomada",
      regravariaHoje: "O que eu regravaria hoje",
      capturas: "Capturas de tela",
      pilotoTitulo: "Registro do piloto (24/09/2026)",
      pilotoColunas: ["Participante", "Harness", "Stack", "Checks", "Tempo", "Custo est.", "Observação"],
      anterior: "← entrada anterior",
      proximo: "próxima entrada →",
      todosCases: "todos os projetos",
      duvida: "Quer entrar em detalhes sobre este case? Me escreve:",
      voltarTopo: "topo ↑",
      arquivoAviso: "Entrada de arquivo — preservada fora dos 7 destaques principais.",
    },
    agora: {
      titulo: "Agora",
      etiqueta: "FIELD LOG · /AGORA",
      atualizado: "atualizado em",
      fora: "Fora do código",
      voltar: "← voltar ao painel",
    },
    colophon: {
      titulo: "Sobre o site",
      etiqueta: "ESPECIFICAÇÃO · /COLOPHON",
      arquitetura: "Como este site funciona",
      enkiTitulo: "Snapshot do Enki",
      enkiStatus: "aguardando export CSV",
      enkiMetricas: ["pomodoros", "tempo em foco", "faixa líder"],
      bandasTitulo: "Em rotação durante o foco",
      setupTitulo: "Hardware, áudio & fluxo",
      voltar: "← voltar ao painel",
    },
    relogio: {
      cidade: "BH",
      titulo: "Foco silencioso · 25 min",
      iniciar: "Iniciar",
      pausar: "Pausar",
      reiniciar: "Reset",
      concluido: "Ciclo concluído",
      conhecerEnki: "Inspirado no Enki (Rust + GPUI) →",
      abrirAria: "Abrir mini timer de foco",
    },
    paleta: {
      placeholder: "Ir para projeto, comando ou buscar… (ex.: atlas, lossless, agora)",
      semResultado: "Nenhum sinal encontrado para essa busca.",
      grupos: {
        cases: "Projetos principais",
        arquivo: "Arquivo",
        acoes: "Instrumento & páginas",
      },
      acoes: {
        irAgora: "Abrir /agora (field log)",
        irColophon: "Abrir /colophon & setup",
        trocarIdioma: "Switch language to English (/en)",
        copiarEmail: "Copiar e-mail de contato",
        alternarSom: "Alternar clique tátil",
        modo30s: "Profundidade: 30s (resumo)",
        modo3min: "Profundidade: 3min (técnico)",
        modoLossless: "Profundidade: Lossless (completo)",
        lenteFde: "Ordem: FDE (chão → órbita)",
        lenteDados: "Ordem: Dados (IA → sistemas)",
      },
      easterLegiao: {
        codigo: "406 NOT ACCEPTABLE",
        msg: "Sinal rejeitado pelo filtro de áudio.",
        dica: "Tente Porcupine Tree, Dream Theater, Pearl Jam, Alice in Chains ou Led Zeppelin.",
      },
      easter985: {
        codigo: "MÉTRICA REVOGADA · 98,5%",
        msg: "Split aleatório vazou assinatura da câmera (probe linear acertou 99% da fonte).",
        acao: "Abrir calibrador honesto do AtlasLeaf →",
      },
      atalhoEsc: "ESC fecha",
    },
    diagrama: {
      banco: "mysql",
      web: "web · SSE",
      mobile: "mobile · FCM",
      limiar: "0,565",
      confiante: ["ferrugem", "conf. 0,92"],
      abstencao: ["abstenção", "→ revisão"],
      extrato: "sicoob / bb.pdf",
      lancamentos: "modelo único",
      eventos: "eventos",
      contratacao: "contratação",
      comunidadeA: "urbano latino",
      comunidadeB: "hip-hop EUA",
      popularidade: "pop. 84",
      semSinal: "sem sinal",
      filaLocal: "sqlite · fila",
      syncLote: "sync em lote",
      freteFazenda: "frete × fazenda",
      scl: "SCL 20m",
      talhao: "talhão 47 ha",
      pulaCena: "nuvem → pula",
      contrato: "parte A",
      sandbox: "docker isolado",
      avaliador: "35 checks",
      foco: "25:00",
      musica: "MPRIS / OS",
      portais: "portais",
      acessoUnico: "auth único",
    },
  },
  en: {
    skip: "Skip to content",
    nav: {
      agora: "now",
      colophon: "colophon",
      comandos: "search",
      somOn: "Mute tactile click",
      somOff: "Enable tactile click",
      idiomaAlvo: "PT",
      idiomaAria: "PT, ler esta página em português",
    },
    escalas: {
      "1m": { curto: "1m", nome: "Field & legacy", sub: "real clients" },
      "12km": { curto: "12km", nome: "Road", sub: "offline ops" },
      "10ms": { curto: "10ms", nome: "Systems", sub: "queues & load" },
      "10cm": { curto: "10cm", nome: "Leaf", sub: "computer vision" },
      "786km": { curto: "786km", nome: "Orbit", sub: "Sentinel-2 / geo" },
      "0": { curto: "not to scale", nome: "Meta & craft", sub: "evals & native" },
    },
    modos: {
      rotulo: "depth",
      aria: "Project reading depth",
      opcoes: {
        "30s": { titulo: "30s", dica: "Impact summary" },
        "3min": { titulo: "3min", dica: "Context & boundaries" },
        lossless: { titulo: "Lossless", dica: "Decisions & debt" },
      },
    },
    lentes: {
      rotulo: "order",
      aria: "Sort projects by lens",
      opcoes: {
        fde: "FDE · ground → orbit",
        dados: "Data · AI → systems",
      },
    },
    hero: {
      curriculo: "Résumé (PDF)",
      copiarEmail: "Copy email",
      copiado: "Copied",
      verCases: "Inspect scale ↓",
      atualmente: "status",
    },
    estagio: {
      entregas: "key deliverables",
      nota: "lossless note",
      stack: "stack",
    },
    card: {
      lerCase: "Open spec sheet →",
      abrirDemo: "live ↗",
      repoPrivado: "private repo",
      temExperimento: "interactive lab",
      realidade: "reality",
      fronteira: "ugly boundary",
      papel: "my role",
      primeiraTomada: "first take",
      regravaria: "redo today",
      antes: "was",
    },
    secoes: {
      casesTitulo: "Project log",
      casesSub: "7 core entries · flip the depth switch above or open any full spec sheet.",
      arquivoTitulo: "Archive, research & tooling",
      arquivoSub: "Archived cases, academic research, and daily workflow tools.",
      sobreTitulo: "Background",
      stackTitulo: "Stack (interview-tested)",
      trajetoriaTitulo: "Timeline",
      contatoTitulo: "Contact",
      contatoFrase: "Want to ship something that holds up?",
      contatoSub: "Always glad to chat about backend engineering, FDE roles, messy integrations, ag-tech data, or agent evals.",
      curriculos: "PDF résumés",
      github: "GitHub",
      linkedin: "LinkedIn",
    },
    caso: {
      voltar: "← back to panel",
      ficha: {
        papel: "my role",
        contexto: "context",
        status: "status",
        fronteiras: "boundaries touched",
        stack: "instrumentation",
        origem: "origin",
      },
      links: {
        demo: "Open live ↗",
        repo: "Repository ↗",
        privado: "Private repository",
        video: "Video demo ↗",
      },
      atos: {
        realidade: "01 · Ground reality",
        fronteiraFeia: "02 · The ugly boundary",
        arquitetura: "03 · Architecture & delivery",
        resultado: "04 · What changed in practice",
      },
      notasTitulo: "Recording notes",
      notasSub: "Liner notes — what broke on take one and what I’d change today.",
      primeiraTomada: "First take",
      regravariaHoje: "What I’d redo today",
      capturas: "Screenshots",
      pilotoTitulo: "Pilot log (2026-09-24)",
      pilotoColunas: ["Participant", "Harness", "Stack", "Checks", "Time", "Est. cost", "Note"],
      anterior: "← previous entry",
      proximo: "next entry →",
      todosCases: "all projects",
      duvida: "Want to dig deeper into this project? Write me:",
      voltarTopo: "top ↑",
      arquivoAviso: "Archived entry — kept accessible outside the 7 featured cases.",
    },
    agora: {
      titulo: "Now",
      etiqueta: "FIELD LOG · /NOW",
      atualizado: "updated",
      fora: "Away from code",
      voltar: "← back to panel",
    },
    colophon: {
      titulo: "Colophon",
      etiqueta: "SPECIFICATION · /COLOPHON",
      arquitetura: "How this site works",
      enkiTitulo: "Enki snapshot",
      enkiStatus: "awaiting CSV export",
      enkiMetricas: ["pomodoros", "focus time", "top track"],
      bandasTitulo: "In rotation while building",
      setupTitulo: "Hardware, audio & workflow",
      voltar: "← back to panel",
    },
    relogio: {
      cidade: "BH",
      titulo: "Silent focus · 25 min",
      iniciar: "Start",
      pausar: "Pause",
      reiniciar: "Reset",
      concluido: "Cycle complete",
      conhecerEnki: "Inspired by Enki (Rust + GPUI) →",
      abrirAria: "Open mini focus timer",
    },
    paleta: {
      placeholder: "Jump to a project, command, or search… (e.g. atlas, lossless, now)",
      semResultado: "No signal matched that query.",
      grupos: {
        cases: "Core projects",
        arquivo: "Archive",
        acoes: "Instrument & pages",
      },
      acoes: {
        irAgora: "Open /en/now (field log)",
        irColophon: "Open /en/colophon & setup",
        trocarIdioma: "Mudar idioma para português (/)",
        copiarEmail: "Copy contact email",
        alternarSom: "Toggle tactile click",
        modo30s: "Depth: 30s (summary)",
        modo3min: "Depth: 3min (technical)",
        modoLossless: "Depth: Lossless (full)",
        lenteFde: "Order: FDE (ground → orbit)",
        lenteDados: "Order: Data (AI → systems)",
      },
      easterLegiao: {
        codigo: "406 NOT ACCEPTABLE",
        msg: "Signal rejected by audio filter.",
        dica: "Try Porcupine Tree, Dream Theater, Pearl Jam, Alice in Chains, or Led Zeppelin.",
      },
      easter985: {
        codigo: "REVOKED METRIC · 98.5%",
        msg: "Random split leaked camera signatures (linear probe hit 99% predicting source).",
        acao: "Open AtlasLeaf’s honest calibrator →",
      },
      atalhoEsc: "ESC closes",
    },
    diagrama: {
      banco: "mysql",
      web: "web · SSE",
      mobile: "mobile · FCM",
      limiar: "0.565",
      confiante: ["rust", "conf. 0.92"],
      abstencao: ["abstain", "→ review"],
      extrato: "sicoob / bb.pdf",
      lancamentos: "unified schema",
      eventos: "events",
      contratacao: "booking",
      comunidadeA: "latin urban",
      comunidadeB: "US hip-hop",
      popularidade: "pop. 84",
      semSinal: "no signal",
      filaLocal: "sqlite · queue",
      syncLote: "batch sync",
      freteFazenda: "freight × farm",
      scl: "SCL 20m",
      talhao: "47 ha plot",
      pulaCena: "cloud → skip",
      contrato: "part A",
      sandbox: "isolated docker",
      avaliador: "35 checks",
      foco: "25:00",
      musica: "MPRIS / OS",
      portais: "portals",
      acessoUnico: "unified auth",
    },
  },
};

const slugsPt = projetos.map((p) => p.slug).join(",");
const slugsEn = projetosEn.map((p) => p.slug).join(",");
if (slugsPt !== slugsEn) {
  console.warn(
    `[lib/i18n] projetos.en.ts não espelha projetos.ts — pt: [${slugsPt}] vs en: [${slugsEn}]`,
  );
}
