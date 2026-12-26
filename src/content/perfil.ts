export type ItemComplementar = {
  nome: string;
  categoria: string;
  descricao: string;
  href?: string;
  interno?: boolean;
  etiqueta?: string;
};

export type EntradaAgora = {
  frente: string;
  titulo: string;
  detalhe: string;
  escala: string;
};

export type Perfil = {
  nome: string;
  nomeCurto: string;
  serial: string;
  posicionamento: string;
  tese: { forte: string; suave: string };
  origemLinha: string;
  statusLinha: string;
  focoVagas: string;
  /** Primeira tela da home: papel, quem é e uma prova com número (o resto vem de `focoVagas`). */
  abertura: {
    papel: string;
    quem: string;
    prova: { texto: string; forte: string; slug: string };
  };
  cidade: string;
  rota: string;
  idiomasResumo: string;
  estagioAtual: {
    etiqueta: string;
    empresa: string;
    papel: string;
    periodo: string;
    resumo30s: string;
    detalhe3min: string;
    notaLossless: string;
    entregas: string[];
    stack: string[];
  };
  sobreTitulo: string;
  sobre: string[];
  // Regra: só entra o que aguenta sabatina em entrevista.
  techsPrincipais: Array<{ grupo: string; itens: string[] }>;
  links: { github: string; linkedin: string; email: string };
  curriculos: Array<{ rotulo: string; href: string; principal: boolean }>;
  experiencia: Array<{ local: string; papel: string; periodo: string }>;
  reconhecimentos: Array<{
    titulo: string;
    descricao: string;
    destaque: string;
  }>;
  complementares: ItemComplementar[];
  agora: {
    atualizadoEm: string;
    abertura: string;
    entradas: EntradaAgora[];
    foraDoCodigo: string;
  };
  colophon: {
    abertura: string;
    arquitetura: Array<{ item: string; detalhe: string }>;
    agentesTitulo: string;
    agentesTexto: string;
    enkiNota: string;
    bandas: string[];
    setup: Array<{ nome: string; papel: string; spec: string }>;
  };
};

export const perfil: Perfil = {
  nome: "Rafael Ganascini de Moura",
  nomeCurto: "Rafael Moura",
  serial: "FU-01",

  posicionamento:
    "Engenharia de software full stack e IA aplicada — do processo manual com cliente real ao sistema em produção.",

  tese: {
    forte: "Do problema real ao sistema no ar.",
    suave: "Do backend à tela, com integrações e IA feitas para funcionar no dia a dia.",
  },

  origemLinha:
    "Cresci na Fazenda Moura, no oeste da Bahia. Hoje estudo Engenharia de Software na PUC Minas e construo sistemas que resolvem trabalho manual de verdade.",

  statusLinha: "Estagiário na Business Tec · PUC Minas",
  focoVagas: "Aberto a oportunidades em desenvolvimento e engenharia de campo (FDE).",
  abertura: {
    papel: "Desenvolvedor full stack, Java e TypeScript",
    quem: "Estagiário na Business Tec e aluno do 6º período de Engenharia de Software na PUC Minas, em Belo Horizonte.",
    prova: {
      texto: "Num hortifruti real, nosso sistema baixou a conciliação bancária de cerca de",
      forte: "4 horas por semana para 15 minutos",
      slug: "hortifruti-santa-luzia",
    },
  },
  cidade: "Belo Horizonte",
  rota: "Oeste da BA ↔ BH",
  idiomasResumo: "PT nativo · EN técnico (B1 Pearson)",

  estagioAtual: {
    etiqueta: "Trabalho atual",
    empresa: "Business Tec",
    papel: "Estagiário de desenvolvimento full stack, Java e Angular · remoto",
    periodo: "ago/2026 – ago/2027",
    resumo30s:
      "Atuo no backend e no front dos sistemas da empresa, com Spring Boot e Angular: escrevi a documentação do Portal Useligas e hoje unifico o login e as permissões entre diferentes portais.",
    detalhe3min:
      "Rotina de engenharia dentro de base legada real (JSF, PrimeFaces, Hibernate e Tomcat), mapeando fluxos que antes viviam espalhados entre portais e alinhando regras de acesso sem interromper quem já usa o sistema.",
    notaLossless:
      "No front, trabalho com Angular e TypeScript. Trabalhar com legado ensina disciplina que projeto verde não dá: antes de reescrever qualquer tela, documente o contrato e proteja a fronteira de autenticação.",
    entregas: [
      "Documentação técnica do Portal Useligas",
      "Unificação de login e permissões entre portais",
      "Manutenção e evolução Java web em produção",
    ],
    stack: ["Java", "Spring Boot", "Angular", "TypeScript", "JSF", "PrimeFaces", "Hibernate", "Tomcat"],
  },

  sobreTitulo: "Prefiro medir certo a mostrar um número bonito.",
  sobre: [
    "Sou do oeste da Bahia, onde minha família toca a Fazenda Moura (soja), e hoje curso o 6º período de Engenharia de Software na PUC Minas, em Belo Horizonte (formatura prevista para dezembro de 2027).",
    "Gosto de ficar na fronteira onde o software encosta em gente, operação e dado imperfeito: conversar com o cliente, ler extrato bancário inconsistente, sustentar sistema legado, desenhar backend que aguenta falha e desconfiar de modelo de IA que pontua alto demais cedo demais.",
  ],

  techsPrincipais: [
    {
      grupo: "Backend & produção",
      itens: ["Java 21/25", "Spring Boot", "Hibernate", "Python", "FastAPI", "PostgreSQL", "MySQL", "Flyway"],
    },
    {
      grupo: "Mensageria, busca & infra",
      itens: ["RabbitMQ", "Redis", "OpenSearch", "Docker", "Caddy", "Testcontainers", "k6", "Linux"],
    },
    {
      grupo: "Dados, visão & geo",
      itens: ["PyTorch", "ONNX", "Sentinel-2 / STAC", "GeoTIFF (COG)", "QGIS"],
    },
    {
      grupo: "Front, apps & desktop",
      itens: ["TypeScript", "Angular", "Next.js / React", "Flutter / SQLite", "JSF / PrimeFaces", "Rust (GPUI)"],
    },
  ],

  links: {
    github: "https://github.com/RafaelMouraG",
    linkedin: "https://www.linkedin.com/in/rafael-ganascini-de-moura-719107271",
    email: "rafaelganascinidemoura@gmail.com",
  },

  curriculos: [
    { rotulo: "Dev · PT-BR", href: "/cv-dev-ptbr.pdf", principal: true },
    { rotulo: "Dev · EN", href: "/cv-dev-en.pdf", principal: false },
    { rotulo: "Dados · PT-BR", href: "/cv-dados-ptbr.pdf", principal: false },
  ],

  experiencia: [
    { local: "Business Tec", papel: "estágio full stack, Java e Angular", periodo: "ago/2026 – atual" },
    { local: "Hortifruti Santa Luzia", papel: "backend e integrações · cliente real (equipe de 6)", periodo: "projeto" },
    { local: "Ávila Lótus", papel: "1º cliente real · 26 requisitos funcionais", periodo: "projeto" },
    { local: "PUC Minas", papel: "Bacharelado em Engenharia de Software", periodo: "2024 – 2027" },
  ],

  reconhecimentos: [
    {
      destaque: "3×",
      titulo: "Melhor trabalho da turma.",
      descricao: "Biblioo, Ávila Lótus e FeedbackFusion nos Trabalhos Interdisciplinares da PUC Minas.",
    },
  ],

  complementares: [
    {
      nome: "FieldFlow",
      categoria: "12 km · solo",
      descricao:
        "Marketplace rural orientado a eventos (FastAPI, RabbitMQ, PostgreSQL, Flutter). Idempotência por event_id e DLQ.",
      href: "/projetos/fieldflow",
      interno: true,
      etiqueta: "case completo",
    },
    {
      nome: "Biblioteca de grafos & rede musical",
      categoria: "10 ms · dados",
      descricao:
        "Uma API abstrata sobre matriz e lista de adjacência, testada em 156.422 artistas e 300.379 colaborações do Spotify.",
      href: "/projetos/biblioteca-de-grafos",
      interno: true,
      etiqueta: "case completo",
    },
    {
      nome: "Lab. de Experimentação de Software",
      categoria: "sem escala · pesquisa",
      descricao:
        "Em trio (com Athos e Mateus): pesquisa de intensidade de code review × acoplamento + métricas DORA, IA vs. manual, testes de hipótese e pentest (OWASP ZAP × Nuclei).",
      href: "https://github.com/RafaelMouraG/Laboratorio-de-Experimentacao-de-Software",
      etiqueta: "repo ↗",
    },
    {
      nome: "Ávila Lótus",
      categoria: "1 m · cliente real",
      descricao:
        "Agendamento, anamnese e cobrança com Gmail API para massoterapeuta. 26 requisitos funcionais · melhor trabalho da turma.",
      href: "https://avila-lotus.onrender.com/",
      etiqueta: "demo ↗",
    },
    {
      nome: "Skills de modelagem",
      categoria: "sem escala · tooling",
      descricao:
        "Skills autorais modelagem-requisitos e modelagem-caso-uso (RF/RNF/RN, rastreabilidade e UML/PlantUML) usadas com agentes.",
      etiqueta: "uso interno",
    },
    {
      nome: "FeedbackFusion",
      categoria: "1 m · equipe",
      descricao:
        "Plataforma corporativa de feedback com gamificação · melhor trabalho da turma (TI PUC Minas).",
      etiqueta: "premiado",
    },
  ],

  agora: {
    atualizadoEm: "dezembro de 2026",
    abertura:
      "Um registro curto do que está rodando hoje — sem backlog infinito, só as frentes realmente ativas.",
    entradas: [
      {
        frente: "Estágio",
        escala: "1 m",
        titulo: "Unificação de login e permissões na Business Tec",
        detalhe:
          "Desenvolvendo, com Spring Boot no backend e Angular no front, a aplicação que unifica login e permissões do Portal Useligas e dos portais de programação, depois de fechar a documentação do Useligas.",
      },
      {
        frente: "Pesquisa · 6º período",
        escala: "sem escala · meta",
        titulo: "Code review × acoplamento entre módulos",
        detalhe:
          "Investigando com Athos e Mateus (orientação do prof. Danilo Maia) se revisões de código mais intensas desaceleram ou deslocam o crescimento de acoplamento ao longo do histórico.",
      },
      {
        frente: "Faculdade",
        escala: "786 km",
        titulo: "Geoprocessamento, Teste de Software e Medição",
        detalhe:
          "Fechando o semestre com a entrega do argos-ndvi, que mostra por satélite onde a lavoura está mais fraca, e das disciplinas de Teste de Software, Medição e Experimentação e Engenharia Econômica.",
      },
      {
        frente: "Construção pessoal",
        escala: "sem escala · craft",
        titulo: "Rodagem, Enki e llm-bench",
        detalhe:
          "Evoluindo o fluxo offline-first do Rodagem com agentes supervisionados no Orca, refinando o timer nativo Enki em Rust/GPUI e preparando a rodada oficial do llm-bench, que compara agentes de IA na mesma tarefa.",
      },
    ],
    foraDoCodigo:
      "Fechando o dia com Valorant ou CS e ouvindo álbuns inteiros de rock progressivo e grunge no fone aberto.",
  },

  colophon: {
    abertura:
      "Este portfólio é uma descida só, da órbita até uma folha de soja, feita com imagens reais: a Terra fotografada pela NASA, mosaicos de satélite do oeste da Bahia e fotos minhas. Cada projeto aparece no lugar ou na escala a que pertence. Leitura rápida para quem recruta e profundidade para quem quer auditar as decisões.",
    arquitetura: [
      {
        item: "Stack",
        detalhe: "Next.js 16 (App Router), React 19, TypeScript e Tailwind CSS v4. Sem CMS e sem banco — o conteúdo vive versionado em src/content/.",
      },
      {
        item: "Idiomas",
        detalhe: "Rotas reais (/ e /en, /projetos/[slug] e /en/projects/[slug]) com layouts próprios, html lang, canonical e hreflang cruzado.",
      },
      {
        item: "Diagramas",
        detalhe: "SVGs em traço fino animados com SMIL/CSS (pausados em prefers-reduced-motion) e um desenho de arquitetura por projeto, em SVG gerado no servidor.",
      },
      {
        item: "Tipografia",
        detalhe: "Archivo, uma família só com eixo de largura: caixa-alta larga para o letreiro de mapa, largura normal para o texto e algarismos tabulares nas escalas. Ícones do Lucide.",
      },
      {
        item: "Imagens",
        detalhe: "Terra: NASA EPIC/DSCOVR, 28 dez 2021. Satélite: Sentinel-2 cloudless 2016, da EOX (CC BY 4.0). O campo e a folha são fotos minhas; a da folha foi ampliada com IA. A câmera, a régua e as coordenadas são calculadas no código a partir da posição real de cada imagem.",
      },
    ],
    agentesTitulo: "Transparência sobre agentes",
    agentesTexto:
      "Comecei pelo backend, em Java e Python. Hoje sou full stack: Angular no estágio e Next.js no Rodagem. Este site foi construído e iterado com auxílio de agentes de programação (no fluxo do Orca), partindo da minha curadoria, dos meus repositórios reais e de revisão crítica de cada métrica publicada. Nenhum número aqui foi inflado ou inventado.",
    enkiNota:
      "Espaço reservado para o snapshot CSV/Wrapped exportado diretamente do Enki (SQLite local). Em vez de inventar uma contagem falsa de pomodoros, o bloco fica marcado como pendente até plugar o export real da sessão.",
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
        papel: "Projetos pessoais, treino ML e builds Rust",
        spec: "Ubuntu 26.04 · AMD RX 7800 XT · ROCm",
      },
      {
        nome: "MacBook",
        papel: "Estágio e testes macOS (Enki / Metal)",
        spec: "macOS · desenvolvimento Java / Angular",
      },
      {
        nome: "Cadeia de áudio",
        papel: "Foco e escuta longa",
        spec: "TRN Black Pearl (DAC) → FiiO FT1",
      },
      {
        nome: "Fluxo de trabalho",
        papel: "Especificação e orquestração",
        spec: "Orca · Claude Code · skills autorais de requisitos/casos de uso",
      },
    ],
  },
};
