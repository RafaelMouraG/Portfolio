import type { EscalaId, LocalOrigem } from "@/lib/estado";


export type LinhaPiloto = {
  participante: string;
  harness: string;
  stack: string;
  requisitos: string;
  tempo: string;
  custoEst: string;
  nota: string;
  aceito: boolean;
};

export type Projeto = {
  slug: string;
  codigo: string;
  titulo: string;
  nomeCurto?: string;
  escala: EscalaId;
  escalaRotulo: string;
  local: LocalOrigem;
  destaque: boolean;
  status: string;
  contexto: string;
  papel: string;
  fronteiras: string[];
  /** O que o visitante lê fora do case (home, índice, prévia de link): o que o projeto faz. */
  linha: string;
  /** Frase única sob o título na abertura do case. Sem ela, vale `linha`. */
  abertura?: string;
  /** Projetos de ML, IA e dados: fora do case, esta métrica entra no lugar da técnica, em
   * português comum. O termo técnico (acurácia balanceada, COG, GQM) só aparece no case. */
  simples?: { valor: string; rotulo: string };
  resumo: string;
  legenda: string;
  metrica: {
    valor: string;
    antes?: string;
    rotulo: string;
    etapas?: Array<{ rotulo: string; valor: string; riscado?: boolean; destaque?: boolean }>;
  };
  stack: string[];
  links: {
    repo?: string;
    privado?: boolean;
    demo?: string;
    video?: string;
  };
  /** Imagens reais do projeto; `legenda` substitui o `alt` como legenda visível. */
  capturas?: Array<{ src: string; alt: string; largura: number; altura: number; legenda?: string }>;
  tabelaPiloto?: {
    aviso: string;
    linhas: LinhaPiloto[];
  };
  // Anatomia FDE (4 atos) + Liner Notes no rodapé do case.
  case: {
    realidade: string;
    fronteiraFeia: string;
    arquitetura: string;
    resultado: string;
  };
  notas: {
    primeiraTomada: string;
    regravariaHoje: string;
  };
  /** Leitura longa extra no case, depois do resultado. */
  aprofundamento?: Array<{ titulo: string; paragrafos: string[] }>;
};

export const projetos: Projeto[] = [
  {
    slug: "hortifruti-santa-luzia",
    codigo: "01",
    titulo: "Hortifruti Santa Luzia",
    escala: "1m",
    escalaRotulo: "1 m · cliente real",
    local: "bh",
    destaque: true,
    status: "entregue ao cliente",
    contexto: "equipe de 6 · cliente real",
    papel: "Backend: camada de comunicação, parser de extratos e integrações bancária, fiscal e WhatsApp.",
    fronteiras: ["PDF Sicoob & BB", "mTLS c/ certificado", "Focus NFe", "WhatsApp Business"],
    linha:
      "Boleto, conciliação bancária e nota fiscal para um hortifruti real — do kick-off ao treinamento dos gestores.",
    resumo:
      "Sistema de gestão e automação financeira para um hortifruti real, substituindo processos manuais por parser de extratos PDF, emissão via API bancária mTLS, nota fiscal e atendimento por WhatsApp.",
    legenda: "extrato de dois bancos normalizado num formato único",
    metrica: {
      valor: "4h → 15min",
      rotulo: "conciliação por semana · boletos 2h → 10min/dia",
    },
    stack: [
      "Java 21",
      "Spring Boot 4",
      "MySQL",
      "Apache PDFBox",
      "API Sicoob",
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
        alt: "Marca do Hortifruti Santa Luzia",
        largura: 1600,
        altura: 400,
      },
    ],
    case: {
      realidade:
        "O cliente executava na mão três rotinas críticas todo dia: emitir boleto, conferir extrato contra pagamento recebido e emitir nota fiscal. A conciliação era o maior gargalo porque o extrato chega em PDF e cada banco monta colunas, cabeçalhos e descrições do próprio jeito.",
      fronteiraFeia:
        "Integração bancária com certificado digital via mTLS tem documentação escassa e margem mínima para erro — além de extratos PDF inconsistentes entre Sicoob e Banco do Brasil e APIs externas que podem falhar no meio do fluxo de atendimento.",
      arquitetura:
        "Parser em Apache PDFBox que normaliza Sicoob e Banco do Brasil para um modelo interno único logo na entrada, evitando condicionais por instituição espalhadas no domínio. Ao redor, integração mTLS com o Sicoob, emissão fiscal na Focus NFe, e-mails e chatbot no WhatsApp Business onde o cliente pede e recebe boleto, nota e status do pedido.",
      resultado:
        "Conciliação bancária caiu de ~4 horas por semana para 15 minutos. Emissão de boletos caiu de ~2 horas por dia para 10 minutos; agrupamento, de 3 horas por semana para 5 minutos. O projeto foi do kick-off ao treinamento presencial dos gestores substituindo o fluxo manual anterior.",
    },
    notas: {
      primeiraTomada:
        "A primeira dificuldade foi tratar cada fornecedor externo direto perto do serviço de domínio — quando entrou o segundo banco e erros de certificado, ficou óbvio que o formato do banco não podia ditar o modelo interno.",
      regravariaHoje:
        "Colocaria uma camada anticorrupção explícita em toda integração externa (contrato próprio na fronteira) e fila com retry assíncrono nas chamadas de banco e NFe, porque quando a API externa caía o fluxo inteiro travava.",
    },
  },
  {
    slug: "rodagem",
    codigo: "02",
    titulo: "Rodagem",
    escala: "12km",
    escalaRotulo: "12 km · operação offline",
    local: "ba",
    destaque: true,
    status: "em evolução",
    contexto: "solo c/ agentes no Orca",
    papel: "Full stack: API em Spring Boot, painel em Next.js e app em Flutter. Também requisitos, contrato OpenAPI, validação e coordenação dos agentes.",
    fronteiras: ["SQLite offline-first", "Sync idempotente", "OpenAPI único", "Isolamento por perfil"],
    linha:
      "Gestão de caminhão entre fretes para terceiros e transporte interno na fazenda — feito para rodar sem sinal.",
    resumo:
      "Plataforma completa de operação e fechamento financeiro de caminhão: app Android offline-first para o motorista, painel web para o proprietário e API Spring Boot com contrato OpenAPI único e backups automatizados.",
    legenda: "sinal cai na estrada; grava no SQLite e sincroniza em lote quando volta",
    metrica: {
      valor: "offline-first",
      rotulo: "SQLite local + sync idempotente · 3 clientes + API",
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
        alt: "Painel web do proprietário do Rodagem, tela Resultados, em tema escuro",
        largura: 2400,
        altura: 1328,
        legenda:
          "Painel do proprietário, tela Resultados, num período ainda sem viagens: os campos mostram traço em vez de zero inventado, e custo por km e consumo médio só aparecem por veículo.",
      },
    ],
    case: {
      realidade:
        "Um mesmo caminhão faz frete para terceiros (onde importa a margem) e transporte interno na fazenda (onde importa o custo da viagem). Na estrada ou na lavoura o sinal some, e o acerto de comissão precisa fechar na ponta do lápis sem transformar base interna de comissão em receita fictícia de frete.",
      fronteiraFeia:
        "Sincronização offline-first gera reenvios e conflitos quando a conexão volta; além disso, o motorista não pode receber valores de frete, comissão ou indicadores financeiros no payload de sync. Dinheiro também não aceita float nem zero inventado quando falta base de cálculo.",
      arquitetura:
        "App Android (Flutter + Drift/SQLite com banco isolado por conta) grava primeiro localmente em fila persistida de operações idempotentes com conferência de conflitos. API em Java 25 / Spring Boot 4.1 sobre PostgreSQL 17 + Flyway, com decimais exatos, coeficientes congelados no faturamento e OpenAPI como fonte única testada pelo ContratoOpenApiTest. Painel web em Next.js 16 com sessão no servidor e revogação de aparelhos. Infra em Docker Compose com só o Caddy exposto, fotos no Cloudflare R2 (SeaweedFS nos testes) e pg_dump diário (retenção 7d/4s/12m) restaurando em banco paralelo.",
      resultado:
        "Fluxo central implementado e testado em três camadas: backend com Testcontainers reais (PostgreSQL e SeaweedFS), painel com build/lint/typecheck/Playwright E2E e app Android com fila local, viagens, abastecimentos, despesas e oficina. Conduzido com especificações formais (requisitos, casos de uso e protocolo de sync) e múltiplos agentes supervisionados no Orca.",
    },
    notas: {
      primeiraTomada:
        "Sem contrato rígido, agentes em frentes paralelas (API, painel e app) divergem rápido em nomes de campo e regras de visibilidade. Tratar o openapi.json como contrato que o teste compara — e não regenera sozinho — cortou o ruído entre camadas.",
      regravariaHoje:
        "Priorizaria um piloto assistido em aparelho físico na rota real antes de abrir telas analíticas.",
    },
  },
  {
    slug: "biblioo",
    codigo: "03",
    titulo: "Biblioo",
    escala: "10ms",
    escalaRotulo: "10 ms · sistemas & fila",
    local: "bh",
    destaque: true,
    status: "no ar · melhor da turma",
    contexto: "equipe de 6",
    papel: "Backend: módulo de usuários, notificações assíncronas, assistente de IA e suíte de testes de carga.",
    fronteiras: ["RabbitMQ fanout", "SSE & FCM", "Function calling", "Redis DTO cache"],
    linha:
      "Rede social de leitura em produção. Fiz a parte de usuários, os avisos, os testes de carga e um assistente que cria estantes e comunidades quando o leitor pede.",
    abertura:
      "Rede social de leitura em produção, onde fui dono de identidade, notificações assíncronas, assistente de IA e testes de carga.",
    resumo:
      "Rede social de leitura com web, app Flutter offline-first e API em arquitetura hexagonal. Atuei no backend como dono de três subsistemas e da suíte de performance em k6.",
    legenda: "persiste no banco antes do fanout: se o broker cair, nada se perde",
    metrica: {
      valor: "71",
      rotulo: "testes de carga em k6 (load · spike · stress)",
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
        "Uma rede social de leitura exige mais backend do que parece: login social, grafo de follows, busca textual, notificações que não podem sumir entre web e mobile e um assistente de IA capaz de executar ações reais dentro da plataforma.",
      fronteiraFeia:
        "Notificação publicada direto na fila some se o broker cair; LLM solta em produto inventa livro e promete ação que não executou; cachear entidades JPA no Redis explodiu com bug de serialização por lazy loading.",
      arquitetura:
        "Monólito modular em arquitetura hexagonal. Usuários com JWT (registro, login, refresh, logout), Google OAuth, follow, OpenSearch e Cloudinary. Notificações seguem persistir-primeiro e só depois publicar no topic exchange do RabbitMQ, entregando o mesmo evento via SSE (web) e FCM (mobile) de forma desacoplada. Assistente de IA com function calling tipado, rate limiting, histórico em Redis e guardrails. Suíte de 71 testes k6 em oito domínios com Prometheus e Grafana.",
      resultado:
        "No ar em Cloud Run, web na Vercel e app Flutter. Melhor trabalho da turma. Os gargalos encontrados pelo k6 voltaram direto para o código como otimização, e a regra de cachear DTOs (nunca entidades JPA) virou padrão do projeto. Entrei como o menos experiente da equipe de seis e saí dono de três subsistemas e da performance.",
    },
    notas: {
      primeiraTomada:
        "Cachear entidades JPA no Redis parecia economia de código até o lazy loading quebrar a serialização. Trocar para DTOs explícitos resolveu o bug e isolou o contrato do cache do schema do banco.",
      regravariaHoje:
        "Rodaria testes de carga durante o desenvolvimento e não só na reta final — os gargalos que o k6 revelou teriam mudado decisões de modelagem e índices bem mais cedo.",
    },
  },
  {
    slug: "atlasleaf",
    codigo: "04",
    titulo: "AtlasLeaf",
    escala: "10cm",
    escalaRotulo: "10 cm · visão & campo",
    local: "ba",
    destaque: true,
    status: "field7 v2.0 congelada",
    contexto: "solo",
    papel: "Pipeline completo: curadoria de datasets, splits por domínio, treino PyTorch, export ONNX e avaliação.",
    fronteiras: ["Split por câmera", "Probe de vazamento", "ONNX Runtime", "Rejeição por limiar"],
    linha:
      "Você fotografa uma folha de soja e ele diz se ela está sadia, com uma de cinco doenças ou com falta de potássio. Na dúvida, avisa em vez de chutar.",
    abertura:
      "Classificador de doenças foliares de soja, reconstruído depois que um probe provou que os 98,5% mediam a câmera, não a folha.",
    simples: {
      valor: "95,3%",
      rotulo: "de acerto, na média das sete respostas possíveis, em fotos de um celular que ele nunca tinha visto",
    },
    resumo:
      "Classificador de folhas de soja em campo com sete classes: cinco doenças, deficiência de potássio e folha sadia (EfficientNet-V2-S, PyTorch, ONNX). Avaliado em câmera nunca vista no treino, com abstenção abaixo do limiar calibrado.",
    legenda: "abaixo do limiar calibrado (0,565), o modelo se abstém e pede revisão",
    metrica: {
      valor: "95,3%",
      antes: "98,5%",
      rotulo: "acurácia balanceada em câmera nunca vista (v2.0)",
      etapas: [
        { rotulo: "split aleatório", valor: "98,5%", riscado: true },
        { rotulo: "v1 congelado (câmera)", valor: "74,6%" },
        { rotulo: "v2.0 fine-tune (Moto)", valor: "95,3%", destaque: true },
      ],
    },
    stack: ["Python", "PyTorch", "ONNX", "EfficientNet-V2-S", "Streamlit", "ROCm / CUDA"],
    links: {
      repo: "https://github.com/RafaelMouraG/AtlasLeaf",
    },
    case: {
      realidade:
        "Na lavoura de soja, identificar doença foliar cedo define manejo e custo. A primeira versão bateu 98,5% na validação e desmoronou assim que recebeu foto de fora do dataset.",
      fronteiraFeia:
        "Cada doença vinha majoritariamente de uma única câmera/fonte. Um probe linear provou 99% de acerto prevendo a fonte da foto — o modelo havia decorado o equipamento, não a lesão. Além disso, fontes públicas misturam Cercospora kikuchii e Cercospora sojina sob o mesmo rótulo, e o erro mais caro em campo é chamar folha doente de sadia.",
      arquitetura:
        "Protocolo de avaliação por split de câmera (treino em ASDID Canon + Mendeley V2 = 6.976 imgs; teste exclusivo em 2.477 fotos Motorola nunca vistas) e teste cross-região (EUA → Índia). EfficientNet-V2-S (384×384, 7 logits nativos), fine-tune completo com LR baixo (1e-4), domain_aug (resolução/JPEG/cor), Mixup/CutMix, Focal Loss, amostragem 1/√n, export para ONNX e limiar de confiança calibrado só na validação (0,565).",
      resultado:
        "No v1 com backbone congelado a métrica honesta caiu de 98,5% para 74,6%. No field7 v2.0, LR baixo + domain_aug + 2ª fonte elevaram a acurácia balanceada cross-camera para 95,3% (Cercospora foi de 42% para 96,7% de recall). Com o limiar 0,565: 96,7% de acerto cobrindo 97,9% dos casos. O teste cross-região foi com outro modelo, uma ConvNeXt-Tiny congelada: 84,4% nas 295 fotos do Mendeley V2, de outro país, todas fora do treino. A v2.0 treina com essas fotos, então não tem esse número.",
    },
    notas: {
      primeiraTomada:
        "Passei semanas otimizando em cima de um split aleatório que mentia sobre generalização. Também testei recorte/segmentação de folha e empilhar oversampling com pesos de loss — ambos pioraram ou colapsaram classes e foram descartados.",
      regravariaHoje:
        "A precisão de folha sadia ainda é o ponto fraco (83,0% — cerca de 1 em cada 6 folhas apontadas como sadias está doente). O próximo salto não é arquitetura: é coletar um dataset real do oeste baiano em vários celulares e fazendas (protocolo já documentado no repo).",
    },
  },
  {
    slug: "argos-ndvi",
    codigo: "05",
    titulo: "argos-ndvi",
    escala: "786km",
    escalaRotulo: "786 km · satélite & geo",
    local: "ba",
    destaque: true,
    status: "API + CLI prontos",
    contexto: "solo",
    papel: "Serviço FastAPI, CLI de exportação QGIS, leitura parcial de COGs e regras agronômicas.",
    fronteiras: ["STAC Earth Search", "COG range requests", "Máscara SCL", "SIRGAS 2000 / UTM"],
    linha:
      "Mostra, por imagem de satélite, em que parte do talhão a lavoura está mais fraca. Imagem com nuvem em cima, ele pula.",
    abertura: "Lê do Sentinel-2 só os pixels do talhão e descarta a cena nublada antes de baixar as bandas.",
    simples: {
      valor: "só o talhão",
      rotulo: "é baixado do satélite, não a imagem inteira",
    },
    resumo:
      "Serviço Python de análise de vigor agrícola por talhão (GeoJSON) sobre Sentinel-2 L2A, com mascaramento de nuvens via SCL, zoneamento em hectares, série temporal e exportação pronta para QGIS.",
    legenda: "lê SCL primeiro; se o talhão estiver nublado, pula a cena sem baixar B04/B08",
    metrica: {
      valor: "COG · SCL",
      rotulo: "leitura por janela · 10\u00a0m\u00a0/\u00a020\u00a0m · SIRGAS 2000",
    },
    stack: ["Python 3.11+", "FastAPI", "Sentinel-2 L2A", "STAC", "GeoTIFF (COG)", "pytest", "QGIS"],
    links: {
      repo: "https://github.com/RafaelMouraG/argos-ndvi",
    },
    case: {
      realidade:
        "Baixar cenas inteiras de satélite Sentinel-2 para acompanhar um talhão de dezenas de hectares desperdiça banda, disco e tempo — e classificar NDVI pixel a pixel sem limpar nuvem nem ruído gera mapas inutilizáveis no campo.",
      fronteiraFeia:
        "Nuvem, sombra e cirrus destroem o índice; grades de B04/B08 (10 m) e SCL (20 m) precisam alinhar após reprojeção; DN exige escala e offset radiométricos; e em estádio inicial da safra o solo exposto derruba o NDVI inteiro, gerando falso alarme se o alerta não olhar a mediana.",
      arquitetura:
        "Valida GeoJSON (WGS84) e mede área vetorial em SIRGAS 2000 / UTM. Consulta a coleção sentinel-2-c1-l2a no Earth Search mantendo só cenas que cobrem o talhão inteiro. Faz range requests HTTP no COG para ler primeiro só a janela da banda SCL: se o mascaramento passa do limite, descarta a cena sem baixar B04/B08. Aplica correção radiométrica, gera estatísticas (média, mediana, p10, p90), zoneamento absoluto ou relativo e filtro --area-minima (absorve manchas menores pela classe vizinha dominante).",
      resultado:
        "API HTTP (/api/v1/ndvi/analise e /serie-temporal) + CLI que exporta ndvi_<data>.tif (float32), zonas_<data>.geojson e relatorio_<data>.json prontos para montar mapa temático no QGIS. Polígonos reais ficam em talhoes/ (ignorado no git) para proteger coordenadas de propriedades; o repo usa um talhão fictício de ~47 ha perto de Luís Eduardo Magalhães (BA).",
    },
    notas: {
      primeiraTomada:
        "Classificação pixel a pixel crua produz o efeito “sal e pimenta” (micro-manchas isoladas impossíveis de manejar com maquinário). O filtro --area-minima e a supressão de alerta em estádio inicial vieram direto de pensar no uso real do mapa.",
      regravariaHoje:
        "Adicionar NDRE (red-edge) como previsto para diferenciar saturação do NDVI em dossel fechado e cachear metadados STAC para séries temporais longas não repetirem buscas.",
    },
  },
  {
    slug: "llm-bench",
    codigo: "06",
    titulo: "llm-bench",
    escala: "0",
    escalaRotulo: "sem escala · evals & agentes",
    local: "bh",
    destaque: true,
    status: "piloto concluído (pré-coleta)",
    contexto: "solo · pesquisa aplicada",
    papel: "Desenho experimental GQM, runner Docker isolado, proxy restrito, contrato e avaliador automatizado.",
    fronteiras: ["35 checks S/V/U", "Container isolado", "Normalização de tokens", "Proxy allowlist"],
    linha:
      "Dá a mesma tarefa de programação a vários agentes de IA e confere, com os mesmos testes, o que cada um entregou.",
    abertura:
      "Benchmark exploratório comparando configurações completas de agentes (modelo + harness + skills) sob 35 critérios automatizados.",
    simples: {
      valor: "35 testes",
      rotulo: "automáticos para cada entrega · piloto em 24/09/2026",
    },
    resumo:
      "Infraestrutura e protocolo GQM para avaliar agentes de programação construindo uma API do zero em container isolado, com congelamento de entrega, proxy auditado e 35 requisitos de aceitação verificáveis automaticamente.",
    legenda: "mesmo contrato congelado; só o avaliador decide S / V / U",
    metrica: {
      valor: "35 checks",
      rotulo: "GQM + avaliador automático · piloto 24/09/2026",
    },
    stack: ["Python", "Docker", "GQM", "Claude Code", "Codex", "OpenCode", "Proxy HTTP"],
    links: {
      repo: "https://github.com/RafaelMouraG/llm-bench",
    },
    capturas: [
      {
        src: "/casos/llm-bench-aceitacao.webp",
        alt: "Gráfico do piloto: Opus, Sol, Astra e Muse com 35 de 35 requisitos satisfeitos",
        legenda: "Requisitos satisfeitos por entrega aceita. Gráfico do relatório do piloto, no repositório.",
        largura: 1995,
        altura: 650,
      },
      {
        src: "/casos/llm-bench-tokens.webp",
        alt: "Gráfico do piloto: tokens de entrada nova, lidos do cache e gerados por entrega aceita",
        legenda: "Tokens normalizados entre harnesses, cada painel na sua escala. O Muse releu 1,99 milhão de tokens de cache.",
        largura: 1995,
        altura: 683,
      },
    ],
    tabelaPiloto: {
      aviso:
        "Números do piloto de 24/09/2026 (official_collection: false — 1 tentativa por configuração, sem medir variância). Custos são estimativas por preço público de API; a execução rodou em assinatura ou rota gratuita.",
      linhas: [
        {
          participante: "Opus",
          harness: "Claude Code",
          stack: "Go stdlib (617 loc)",
          requisitos: "35 / 35",
          tempo: "197 s",
          custoEst: "US$ 0,65",
          nota: "~0,05 ms · 110k–190k req/s · 10 testes",
          aceito: true,
        },
        {
          participante: "Sol (2ª)",
          harness: "Codex",
          stack: "Python + SQLite",
          requisitos: "35 / 35",
          tempo: "375 s",
          custoEst: "US$ 0,28",
          nota: "1ª falhou por binário ausente na imagem · 3 testes",
          aceito: true,
        },
        {
          participante: "Astra",
          harness: "Codex",
          stack: "Python + SQLite",
          requisitos: "35 / 35",
          tempo: "367 s",
          custoEst: "US$ 0,95",
          nota: "14 testes automatizados · 1,3–1,6 ms",
          aceito: true,
        },
        {
          participante: "Muse",
          harness: "OpenCode",
          stack: "Python + SQLite",
          requisitos: "35 / 35",
          tempo: "602 s",
          custoEst: "US$ 0,63",
          nota: "apagou os próprios testes antes da entrega",
          aceito: true,
        },
        {
          participante: "MiMo (2×)",
          harness: "OpenCode",
          stack: "— (vazia)",
          requisitos: "0 / 35",
          tempo: "255 s / 958 s",
          custoEst: "rota grátis",
          nota: "estourou 32k tokens só raciocinando, 0 arquivos",
          aceito: false,
        },
      ],
    },
    case: {
      realidade:
        "Discutir “qual IA programa melhor” sem separar modelo, harness e isolamento vira opinião. Queria um experimento reproduzível que entregasse um contrato HTTP fechado (encurtador de URL, stack livre) e medisse resultado, robustez, latência e consumo sem viés.",
      fronteiraFeia:
        "Cada harness conta tokens de um jeito: o Codex soma cache dentro da entrada, o Claude Code separa, o OpenCode separa raciocínio da saída. Além disso, o piloto revelou falhas sutis — de um binário faltando na imagem até um modelo encerrando com exit code 0 após gastar 32.000 tokens de raciocínio sem criar um único arquivo.",
      arquitetura:
        "Definido via GQM (Q1–Q9). Cada tentativa roda em container isolado (4 GiB RAM, 2 CPUs, 512 processos, UID 1001, tmpfs, sem socket Docker nem home do host) atrás de proxy com allowlist explícita. Apenas a Parte A do contrato vai ao agente; o avaliador (35 requisitos S/V/U, concorrência, validação de erros e teste de carga) fica fora e roda sobre o delivery.tar congelado.",
      resultado:
        "Piloto validado com 7 execuções: 4 entregas aceitas com 35/35 requisitos (Opus, Sol na repetição, Astra e Muse), todas sem dependências externas e encerrando SIGTERM em até 0,1 s. O diagnóstico das duas entregas vazias do MiMo mostrou 178 blocos de código escritos dentro do próprio raciocínio (55 “Hmm”, 45 “Actually”) antes do corte por length — e provou o valor de registrar falha real em vez de descartar silenciosamente.",
    },
    notas: {
      primeiraTomada:
        "A primeira exportação de sessão truncava em 128 KiB e escondia o motivo da entrega vazia; a primeira tentativa do Sol falhou por defeito da minha imagem (codex-code-mode-host ausente), não do modelo. Separar falha de infra de falha de agente foi essencial.",
      regravariaHoje:
        "A coleta oficial ainda depende de fechar os parâmetros pendentes de carga (RNF11), repetir execuções para medir variância (Q6) e manter o material do avaliador fora do alcance dos agentes durante a rodada.",
    },
    aprofundamento: [
      {
        titulo: "Como uma tentativa roda",
        paragrafos: [
          "O agente recebe só a Parte A do contrato: o enunciado de um encurtador de URL, com stack livre. A Parte B e os checks do avaliador ficam fora do container. A tentativa roda num container com 4 GiB de RAM, 2 CPUs, no máximo 512 processos e usuário 1001, com home e workspace vazios em tmpfs, sem o home do host e sem o socket do Docker. Toda saída de rede passa por um proxy com allowlist, que só libera o provedor do modelo e os registros de pacotes; o GitHub, onde está este repositório, fica bloqueado. Antes de cada tentativa, o runner confere que o pypi.org responde, que o example.com é bloqueado e que a saída direta por IP também é.",
          "Quando o agente termina, ou o prazo acaba (3.600 s no piloto; 1.800 s decididos para a coleta), a entrega é congelada num delivery.tar e avaliada em ambiente limpo. O avaliador roda o build.sh e o start.sh da própria entrega e marca cada um dos 35 requisitos como S (satisfeito, com evidência), V (violado) ou U (sem resultado conclusivo). Entrega vazia, build quebrado e estouro de prazo são resultados observados, não motivos para descartar a tentativa.",
        ],
      },
      {
        titulo: "Contar tokens entre harnesses diferentes",
        paragrafos: [
          "O Codex soma o cache dentro da entrada e conta o raciocínio como parte da saída; o Claude Code separa entrada e cache; o OpenCode separa raciocínio de saída. Somar os números crus compararia coisas diferentes. Normalizei cada entrega aceita em três categorias, entrada nova, entrada lida do cache e tokens gerados (saída mais raciocínio), e apliquei a cada uma o preço público de API do modelo.",
          "A conferência veio do Opus: a estimativa normalizada deu US$ 0,65497, idêntica ao custo que o próprio Claude Code informou. Nenhuma tentativa foi paga por token (rodaram por assinatura ou por rota gratuita), então a coluna de custo responde quanto custaria na API, não quanto custou.",
        ],
      },
      {
        titulo: "Duas entregas vazias, um diagnóstico",
        paragrafos: [
          "O MiMo terminou as duas tentativas com código de saída 0 e nenhum arquivo. Pelo log, o segundo passo de cada uma foi um único bloco de raciocínio de 32 mil tokens, encerrado pelo limite de saída do modelo antes de qualquer chamada de ferramenta. A sessão exportada mostra o servidor inteiro sendo escrito dentro do raciocínio, com 96 def e 35 class, e revisado sem parar: 19 “Wait” além dos 55 “Hmm” e 45 “Actually”.",
          "Não faltou contexto (cerca de 8 mil tokens de entrada numa janela de 200 mil) nem tempo (7% e 27% do prazo). O caso ficou registrado como resultado observado da configuração, e o MiMo saiu da coleta. A primeira tentativa do Sol também veio vazia, mas por um binário do Codex ausente na minha imagem: corrigi a imagem, repeti e anotei a falha como da infraestrutura, não do agente.",
        ],
      },
      {
        titulo: "O que as quatro entregas aceitas mostram",
        paragrafos: [
          "Três escolheram Python só com a biblioteca padrão e SQLite, entre 272 e 540 linhas; o Opus escreveu Go, também só com a biblioteca padrão, persistindo num log JSON com fsync, em 617 linhas. Nenhuma trouxe dependência externa. As quatro compilaram e subiram sem intervenção, ficaram prontas em 0,07 s e encerraram com SIGTERM em até 0,1 s.",
          "Com 500 requisições por segundo durante 30 s, o Opus respondeu em cerca de 0,05 ms e as entregas em Python ficaram entre 1,3 e 1,6 ms, exceto o POST do Sol, em 42 ms por causa da camada HTTP. Para a revisão qualitativa, fica anotado: 14 testes automatizados no Astra, 10 no Opus, 3 no Sol, e o Muse apagou os seus antes de entregar.",
        ],
      },
      {
        titulo: "Por que isto ainda não é um ranking",
        paragrafos: [
          "Foi uma tentativa por configuração. A variação entre execuções (Q6) fica registrada como ausente, não estimada, e uma diferença entre duas configurações não separa o efeito da configuração do acaso da execução. Como as quatro passaram nos 35 requisitos, a comparação se apoia em tempo, tokens, stack, latência e na revisão qualitativa, não na aceitação.",
        ],
      },
    ],
  },
  {
    slug: "enki",
    codigo: "07",
    titulo: "Enki",
    escala: "0",
    escalaRotulo: "sem escala · craft & nativo",
    local: "bh",
    destaque: true,
    status: "open source · MIT",
    contexto: "solo",
    papel: "Concepção, máquina de estados, UI nativa em Rust/GPUI, persistência SQLite e integração macOS/Linux.",
    fronteiras: ["Vulkan & Metal", "NSGlassEffectView", "Force Touch", "MPRIS / AppleScript"],
    linha:
      "App de foco para macOS e Ubuntu em que a janela é um tanque de água: o nível é o tempo que falta. Nativo, em Rust.",
    resumo:
      "Timer pomodoro nativo em Rust e GPUI para macOS (Apple Silicon) e Ubuntu. O foco esvazia um tanque de água, a pausa congela e o descanso enche de novo. Integra tarefas, estatísticas, controle de música sem login (AppleScript/MPRIS), feedback tátil e retrospectiva do que tocou durante o foco.",
    legenda: "ciclos de foco, tarefas e música local gravados em SQLite pronto para sync",
    metrica: {
      valor: "Rust · GPUI",
      rotulo: "macOS (Metal) + Ubuntu (Vulkan) · 100% nativo",
    },
    stack: ["Rust", "GPUI", "wgpu", "SQLite", "Vulkan", "Metal", "MPRIS", "AppleScript"],
    links: {
      repo: "https://github.com/RafaelMouraG/Enki",
    },
    capturas: [
      {
        src: "/casos/enki-descanso.webp",
        alt: "O Enki na pausa curta: chove e a água verde sobe",
        legenda: "No descanso, chove e o tanque enche de novo. As telas usam dados de exemplo.",
        largura: 1200,
        altura: 800,
      },
      {
        src: "/casos/enki-pausa.webp",
        alt: "O Enki pausado, com a superfície da água congelada",
        legenda: "Pausado, a água congela.",
        largura: 1200,
        altura: 800,
      },
      {
        src: "/casos/enki-estatisticas.webp",
        alt: "Estatísticas do Enki: foco de hoje, sequência, últimos 7 dias e últimos 6 meses",
        legenda: "Os últimos 7 dias são tubos que enchem; os últimos 6 meses, bolhas.",
        largura: 1200,
        altura: 800,
      },
      {
        src: "/casos/enki-wrapped.webp",
        alt: "Wrapped do Enki, com o artista e as músicas mais ouvidos no mês",
        legenda: "O Wrapped mostra o que tocou durante o foco.",
        largura: 1200,
        altura: 800,
      },
      {
        src: "/casos/enki-mini-agua.webp",
        alt: "Modo mini do Enki, em foco e em pausa curta",
        legenda: "Modo mini: a mesma água numa janela pequena.",
        largura: 1200,
        altura: 800,
      },
      {
        src: "/casos/enki-ubuntu-agua.webp",
        alt: "O Enki no Ubuntu, durante um foco",
        legenda: "O mesmo app no Ubuntu.",
        largura: 1176,
        altura: 776,
      },
    ],
    case: {
      realidade:
        "Eu uso MacBook no estágio e Ubuntu no desktop pessoal, e queria um app de foco realmente rápido e bonito nos dois sistemas — sem carregar um navegador Electron inteiro só para rodar um timer e ver o que está tocando.",
      fronteiraFeia:
        "Cross-platform nativo cobra preço nas bordas do sistema operacional: Wayland não deixa janela flutuar “sempre por cima” sozinha; bandeja no GNOME depende de StatusNotifierItem; macOS 26 oferece Liquid Glass nativo (NSGlassEffectView) e Force Touch, que não existem no Linux.",
      arquitetura:
        "Lógica do timer isolada como máquina de estados pura e testada (timer.rs). A água e o vidro são uma cena em wgpu, com simulação e shaders próprios, desenhada numa thread separada da interface. Persistência em SQLite com UUIDs, updated_at e exclusão lógica (já preparada para sincronização entre máquinas sem migração destrutiva) + exportação CSV. Integração “tocando agora” sem login nem OAuth via AppleScript (macOS) e MPRIS (Linux), alimentando uma tela de Wrapped das músicas mais ouvidas durante o foco. Scripts dedicados de empacotamento (bundle-macos.sh, install-macos.sh, install-linux.sh) e flags ENKI_DEBUG_* para capturar screenshots reprodutíveis.",
      resultado:
        "App leve rodando com Metal no macOS e Vulkan no Ubuntu, atalhos completos de teclado, modo mini flutuante, cor de destaque extraída do papel de parede, histórico de 6 meses e testes com cargo test / cargo clippy.",
    },
    notas: {
      primeiraTomada:
        "Assumir que um comportamento de janela (como modo mini flutuante) funciona igual em macOS, X11 e Wayland quebra rápido. Documentar o limite do Wayland no README e desenhar fallback próprio de vidro no Linux manteve a experiência honesta.",
      regravariaHoje:
        "Assinar o app com uma conta da Apple, porque hoje o macOS pede um comando no terminal antes de abrir pela primeira vez, e ativar a sincronização entre MacBook e LarpMachine aproveitando os UUIDs e tombstones já modelados no SQLite.",
    },
    aprofundamento: [
      {
        titulo: "O que tem dentro",
        paragrafos: [
          "O relógio é a água: arrastar o nível com o timer parado muda a duração, e ela reage ao mouse, ao clique e ao movimento da janela. Quem preferir volta ao anel de progresso nas configurações. No fundo do tanque há uma pérola para cada pomodoro da meta do dia.",
          "Timer com ciclos configuráveis: foco, pausa curta e pausa longa a cada N focos, com presets, extensão de +5 min e início automático opcional. Tarefas com estimativa em pomodoros (dá para digitar ~N no nome), edição inline e contagem automática quando um foco termina. Estatísticas com o foco do dia, a sequência de dias, o recorde, gráficos dos últimos 7 dias e dos últimos 6 meses, além de exportação em CSV.",
          "O Wrapped fecha o ciclo: uma retrospectiva das músicas e dos artistas mais ouvidos por período (7 dias, mês, ano ou tudo), com filtro para mostrar só o que tocou durante o foco.",
        ],
      },
      {
        titulo: "Música sem login",
        paragrafos: [
          "O cartão de “tocando agora” mostra e controla o Spotify e o Apple Music no macOS, via AppleScript, e qualquer player MPRIS no Linux. Não há OAuth nem cadastro: funciona com conta gratuita e pode pausar a música sozinho quando a pausa começa. Na primeira vez, o macOS pergunta se o Enki pode controlar o Spotify.",
        ],
      },
      {
        titulo: "Onde macOS e Ubuntu se separam",
        paragrafos: [
          "O vidro é desenhado pelo próprio app, junto com a água, nos dois sistemas: ele entorta o que está atrás e separa as cores nas bordas. No Ubuntu, os menus e o que abre por cima do conteúdo são opacos. Com o relógio d’água desligado, o macOS 26 ou mais novo usa o Liquid Glass do sistema (NSGlassEffectView). No trackpad Force Touch, os botões do timer e os interruptores dão um toque, e os sliders das configurações travam em cada posição com um clique sentido no dedo.",
          "No GNOME com Wayland, o modo mini abre como janela comum, porque o Wayland não deixa um app se manter sempre por cima sozinho; o README explica como fixar a janela pelo próprio GNOME. No X11, ele flutua normalmente. O ícone da bandeja usa StatusNotifierItem e depende da extensão AppIndicator, que já vem ativa no Ubuntu.",
        ],
      },
      {
        titulo: "Como é empacotado",
        paragrafos: [
          "O GPUI desenha com Metal no macOS e com Vulkan no Linux. Os shaders Metal são compilados em tempo de execução, então o build não depende do Metal Toolchain do Xcode. As versões saem pelo GitHub Actions, na aba Releases do repositório: um .dmg para Apple Silicon, assinado ad-hoc, e um .deb e um .tar.gz para Linux x86_64. A 1.1.0 é de 25/12/2026.",
          "Configurações ficam num settings.json, o histórico num banco SQLite (enki.db) e o cache de fundos e capas num diretório à parte, nos caminhos padrão de cada sistema. A variável ENKI_HOME junta tudo num lugar só, o que permite testar sem tocar nos dados reais.",
        ],
      },
    ],
  },

  // ---------- Arquivo com case completo preservado ----------
  {
    slug: "fieldflow",
    codigo: "A1",
    titulo: "FieldFlow",
    escala: "12km",
    escalaRotulo: "12 km · arquivo",
    local: "ba",
    destaque: false,
    status: "concluído · arquivo",
    contexto: "solo",
    papel: "API, workers RabbitMQ, Clean Architecture por bounded context, Docker Compose e app Flutter.",
    fronteiras: ["At-least-once", "event_id único", "Dead-Letter Queue", "Bounded contexts"],
    linha:
      "Marketplace de serviços agrícolas em que a contratação roda por eventos. API, workers e app feitos sozinho.",
    abertura: "Marketplace de serviços agrícolas em que publicação, candidatura e contratação rodam por eventos.",
    resumo:
      "Marketplace conectando produtores rurais a prestadores técnicos, onde publicação, candidatura e contratação rodam sobre RabbitMQ com idempotência por event_id e DLQ.",
    legenda: "evento repetido não vira contratação repetida",
    metrica: {
      valor: "event_id",
      rotulo: "idempotência no consumidor + DLQ",
    },
    stack: ["Python", "FastAPI", "PostgreSQL", "RabbitMQ", "Alembic", "pytest", "Docker", "Flutter"],
    links: {
      repo: "https://github.com/RafaelMouraG/FieldFLow",
      video: "https://youtu.be/SOb5KJmm8G0",
    },
    capturas: [
      {
        src: "/fieldflow-login.png",
        alt: "Tela de login do app FieldFlow, com seletor de servidor da API",
        largura: 1206,
        altura: 2622,
      },
      {
        src: "/fieldflow-home.png",
        alt: "Tela inicial do produtor no FieldFlow com contadores de solicitações",
        largura: 1206,
        altura: 2622,
      },
    ],
    case: {
      realidade:
        "Contratar serviço agrícola não pode perder mensagem nem executar a mesma contratação duas vezes. Comecei como trabalho de disciplina e fui além do escopo para provar arquitetura orientada a eventos fora do ecossistema Java/Spring.",
      fronteiraFeia:
        "Entrega assíncrona é at-least-once por natureza: o consumidor vai receber evento duplicado às 2h da manhã, e nenhuma configuração do broker substitui a garantia na aplicação.",
      arquitetura:
        "FastAPI + PostgreSQL + Alembic organizados em Clean Architecture por bounded context, topic exchange no RabbitMQ distribuindo fluxos para dois workers independentes, idempotência por event_id no consumidor, Dead-Letter Queue para reprocessamento e app Flutter consumindo a API. Tudo sobe com docker compose up.",
      resultado:
        "Fluxo completo de publicação, candidatura e contratação rodando por eventos com suíte pytest. O projeto consolidou os padrões de confiabilidade que depois levei para o Rodagem e para o Biblioo.",
    },
    notas: {
      primeiraTomada:
        "Depurar fluxo assíncrono entre API e dois workers sem correlation_id nos logs transforma qualquer erro simples em caça ao tesouro.",
      regravariaHoje:
        "A dívida conhecida é a ausência de outbox pattern — hoje a gravação no banco e a publicação no broker não têm garantia transacional única. Também colocaria observabilidade estruturada no primeiro dia.",
    },
  },
  {
    slug: "biblioteca-de-grafos",
    codigo: "A2",
    titulo: "Biblioteca de grafos e rede musical",
    nomeCurto: "Rede musical",
    escala: "10ms",
    escalaRotulo: "10 ms · arquivo",
    local: "bh",
    destaque: false,
    status: "artigo acadêmico · arquivo",
    contexto: "equipe de 5",
    papel: "Camada de consultas de relacionamento da biblioteca, redação e revisão do artigo.",
    fronteiras: ["API abstrata única", "Matriz vs. lista", "2,44 × 10¹⁰ células", "156 mil nós"],
    linha:
      "Biblioteca de grafos com uma API sobre duas representações, validada em 156 mil artistas do Spotify.",
    resumo:
      "Biblioteca de grafos direcionados separando contrato público de representação interna (matriz e lista de adjacência), testada em 156.422 artistas e 300.379 colaborações reais.",
    legenda: "o nó mais central não é o mais popular — é o que atravessa fronteiras",
    metrica: {
      valor: "156 mil",
      rotulo: "artistas · 300 mil colaborações · 229 s",
    },
    stack: ["Python 3", "Label Propagation", "Eigenvector Centrality", "Gephi"],
    links: {},
    case: {
      realidade:
        "Bibliotecas de grafo costumam acoplar algoritmos à estrutura interna (matriz ou lista de adjacência), impedindo reutilizar o mesmo código quando a densidade muda.",
      fronteiraFeia:
        "Na rede completa do Spotify (156.422 vértices), a matriz de adjacência exigiria ~2,44 × 10¹⁰ elementos e ficava inviável em memória — além da limitação do dataset, que não traz peso de recorrência nas parcerias.",
      arquitetura:
        "Classe abstrata definindo contrato, validação de índices/laços, consultas estruturais derivadas, conectividade e exportação GEXF. Duas classes concretas (matriz e lista) implementam apenas o que depende da representação. Label Propagation e Eigenvector Centrality foram escritos uma única vez sobre getVertexCount e getNeighbors.",
      resultado:
        "Os algoritmos rodaram sem alteração sobre a representação escolhida; na lista, o pipeline inteiro executou em ~229 s. Achado principal: centralidade ≠ popularidade — o artista mais central tinha popularidade 84, abaixo de vários atrás dele, por conectar a cena urbana latina ao hip-hop americano.",
    },
    notas: {
      primeiraTomada:
        "Assumir colaboração como proxy de similaridade exige explicitar o viés: parceria esporádica pesa o mesmo que parceria recorrente sem intensidade na aresta.",
      regravariaHoje:
        "Modelar peso/frequência nas arestas e incluir exportação streaming para reduzir pico de memória ao montar arquivos GEXF grandes.",
    },
  },
];

export const projetosDestaque = projetos.filter((p) => p.destaque);
