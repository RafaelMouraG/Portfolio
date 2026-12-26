import type { Idioma } from "@/lib/i18n";

/*
 * Arquitetura de cada projeto, desenhada em src/components/Arquitetura.tsx.
 * Tudo aqui foi conferido no código ou na documentação do próprio repositório:
 * o que não existe no código não entra no desenho.
 *
 * Coordenadas numa folha de 900 de largura. Letra de 13px: numa caixa cabem
 * cerca de (largura - 24) / 6,4 letras por linha.
 * Serviço de ML ou IA: a primeira linha diz o que ele faz em português comum;
 * o nome técnico vem depois.
 */

/** Igual nos dois idiomas, ou um texto para cada. */
export type Txt = string | Record<Idioma, string>;

type Conteudo = {
  /** Arquivo em public/arquitetura, sem a extensão. */
  icone: string;
  titulo: Txt;
  linhas: Txt[];
};

export type No = Conteudo & {
  id: string;
  x: number;
  y: number;
  w: number;
  /** Segunda metade da mesma caixa, a partir de `dx`. */
  par?: Conteudo & { dx: number };
};

export type Grupo = { x: number; y: number; w: number; h: number; titulo: Txt; icones?: string[]; interno?: boolean };

export type Seta = {
  de: string | string[];
  /** Id de uma caixa, ou o nome do grupo quando a seta chega nele. */
  para: Txt;
  d: string;
  dupla?: boolean;
  rotulo?: Txt[];
  rx?: number;
  ry?: number;
  ancora?: "middle" | "end";
  /** Distância entre as linhas do rótulo; 26 põe uma acima e outra abaixo da seta. */
  passo?: number;
};

export type Desenho = { altura: number; legenda: Txt; grupos?: Grupo[]; nos: No[]; setas: Seta[] };

export const alturaDoNo = (n: No) => 54 + 18 * Math.max(n.linhas.length, n.par?.linhas.length ?? 0);

const QUEM_USA: Txt = { pt: "Quem usa", en: "Who uses it" };

/* ── Hortifruti ──────────────────────────────────────────────────────── */

const hortifruti: Desenho = {
  altura: 734,
  legenda: {
    pt: "O sistema como foi entregue. O formato de cada banco morre no leitor de extratos: dali para dentro só existe um modelo de lançamento.",
    en: "The system as delivered. Each bank's format stops at the statement reader: past that point there is a single transaction model.",
  },
  grupos: [
    { x: 0, y: 0, w: 900, h: 146, titulo: QUEM_USA },
    { x: 240, y: 236, w: 400, h: 366, titulo: "Railway · Docker", icones: ["railway"] },
  ],
  nos: [
    {
      id: "painel", x: 16, y: 38, w: 425, icone: "nextjs",
      titulo: { pt: "Painel dos gestores", en: "Managers' dashboard" },
      linhas: [
        "Next.js 15 · TypeScript · Vercel",
        { pt: "clientes, vendas, boletos, notas e extratos", en: "clients, sales, payment slips, invoices, statements" },
      ],
    },
    {
      id: "cliente", x: 459, y: 38, w: 425, icone: "whatsapp",
      titulo: { pt: "Cliente do hortifruti", en: "The store's customer" },
      linhas: [
        { pt: "conversa pelo WhatsApp, sem instalar nada", en: "chats on WhatsApp, nothing to install" },
        { pt: "faz pedido, recebe boleto e nota fiscal", en: "places orders, gets payment slips and invoices" },
      ],
    },
    {
      id: "api", x: 264, y: 282, w: 352, icone: "spring",
      titulo: { pt: "API REST", en: "REST API" },
      linhas: [
        "Java 21 · Spring Boot · JWT",
        { pt: "cobrança, nota, conciliação, frete e chatbot", en: "billing, invoices, reconciliation, freight, chatbot" },
      ],
    },
    {
      id: "leitor", x: 264, y: 470, w: 156, icone: "file-search",
      titulo: { pt: "Leitor de PDF", en: "PDF reader" },
      linhas: [
        "Apache PDFBox:",
        { pt: "Sicoob e BB viram", en: "Sicoob and BB become" },
        { pt: "um formato só", en: "one single format" },
      ],
    },
    {
      id: "mysql", x: 460, y: 470, w: 156, icone: "mysql",
      titulo: "MySQL",
      linhas: [
        { pt: "clientes, vendas,", en: "clients, sales," },
        { pt: "lançamentos e", en: "transactions and" },
        { pt: "conversas do bot", en: "bot conversations" },
      ],
    },
    {
      id: "ultramsg", x: 700, y: 236, w: 200, icone: "whatsapp",
      titulo: "UltraMsg",
      linhas: [
        { pt: "envia e recebe as", en: "sends and receives" },
        { pt: "mensagens do WhatsApp", en: "the WhatsApp messages" },
      ],
    },
    {
      id: "sicoob", x: 700, y: 346, w: 200, icone: "landmark",
      titulo: { pt: "Banco Sicoob", en: "Sicoob bank" },
      linhas: [
        { pt: "emite e consulta boletos", en: "issues and checks slips" },
        { pt: "certificado digital, mTLS", en: "client certificate, mTLS" },
      ],
    },
    {
      id: "focus", x: 700, y: 456, w: 200, icone: "receipt-text",
      titulo: "Focus NFe",
      linhas: [
        { pt: "emite a nota fiscal", en: "issues the tax invoice" },
        { pt: "e devolve o PDF", en: "and returns the PDF" },
      ],
    },
    {
      id: "sendgrid", x: 0, y: 236, w: 180, icone: "sendgrid", titulo: "SendGrid",
      linhas: [{ pt: "e-mails com anexos", en: "emails with files" }],
    },
    {
      id: "drive", x: 0, y: 328, w: 180, icone: "google-drive", titulo: "Google Drive",
      linhas: [{ pt: "backup em planilhas", en: "backup as spreadsheets" }, { pt: "CSV, por período", en: "(CSV), by period" }],
    },
    {
      id: "maps", x: 0, y: 438, w: 180, icone: "google-maps", titulo: "Google Maps",
      linhas: [{ pt: "distância para o frete", en: "distance for freight" }],
    },
    {
      id: "clima", x: 0, y: 530, w: 180, icone: "cloud-sun", titulo: "OpenWeather",
      linhas: [{ pt: "previsão para compras", en: "forecast for buying" }],
    },
    {
      id: "actions", x: 310, y: 644, w: 260, icone: "github-actions", titulo: "GitHub Actions",
      linhas: [
        { pt: "a cada 3 dias: cobranças vencidas", en: "every 3 days: overdue bills" },
        { pt: "a cada 15 dias: espaço no banco", en: "every 15 days: database size" },
      ],
    },
  ],
  setas: [
    { de: "painel", para: "api", d: "M400 128V280", rotulo: ["HTTPS", "JWT"], rx: 408, ry: 184 },
    { de: "cliente", para: "ultramsg", d: "M800 131V233", dupla: true, rotulo: [{ pt: "mensagens", en: "messages" }], rx: 792, ry: 192, ancora: "end" },
    { de: "api", para: "ultramsg", d: "M616 327H670V281H698" },
    { de: "api", para: "sicoob", d: "M616 327H670V391H698" },
    { de: "api", para: "focus", d: "M616 327H670V501H698" },
    { de: "api", para: "sendgrid", d: "M264 327H210V272H182" },
    { de: "api", para: "drive", d: "M264 327H210V373H182" },
    { de: "api", para: "maps", d: "M264 327H210V474H182" },
    { de: "api", para: "clima", d: "M264 327H210V566H182" },
    { de: "api", para: "leitor", d: "M342 375V467", dupla: true, rotulo: [{ pt: "extrato", en: "PDF" }, { pt: "em PDF", en: "statement" }], rx: 334, ry: 418, ancora: "end" },
    { de: "api", para: "mysql", d: "M538 372V468", rotulo: ["JPA"], rx: 546, ry: 426 },
    { de: "actions", para: "api", d: "M440 644V374", rotulo: [{ pt: "chama a API", en: "calls the API" }], rx: 448, ry: 628 },
  ],
};

/* ── Rodagem ─────────────────────────────────────────────────────────── */

const rodagem: Desenho = {
  altura: 952,
  legenda: {
    pt: "O que está em produção. O Grafana Cloud fica de fora, porque a coleta ainda não foi ligada, e também o SeaweedFS, que só substitui o R2 no desenvolvimento e nos testes.",
    en: "What runs in production. Grafana Cloud is left out because collection is not switched on yet, and so is SeaweedFS, which only stands in for R2 in development and tests.",
  },
  grupos: [
    { x: 0, y: 0, w: 900, h: 146, titulo: QUEM_USA },
    { x: 220, y: 346, w: 460, h: 474, titulo: "VPS Locaweb · Ubuntu · Docker Compose", icones: ["ubuntu", "docker"] },
  ],
  nos: [
    {
      id: "app", x: 16, y: 38, w: 425, icone: "flutter",
      titulo: { pt: "App do motorista", en: "Driver's app" },
      linhas: ["Flutter · Android", { pt: "registra sem internet", en: "records with no internet" }],
      par: {
        dx: 224, icone: "sqlite", titulo: "SQLite (Drift)",
        linhas: [{ pt: "banco no celular", en: "database on the phone" }, { pt: "fila até ter sinal", en: "queues until signal" }],
      },
    },
    {
      id: "navegador", x: 459, y: 38, w: 425, icone: "chrome",
      titulo: { pt: "Painel do dono no navegador", en: "Owner's dashboard in the browser" },
      linhas: [
        { pt: "PWA: abre no navegador ou instala como app", en: "PWA: opens in the browser or installs as an app" },
        { pt: "a sessão é um cookie cifrado", en: "the session is an encrypted cookie" },
      ],
    },
    {
      id: "cloudflare", x: 290, y: 214, w: 320, icone: "cloudflare", titulo: "Cloudflare",
      linhas: [{ pt: "DNS, proxy, HTTPS e limite de login", en: "DNS, proxy, HTTPS and login rate limit" }],
    },
    {
      id: "uptime", x: 660, y: 205, w: 166, icone: "uptimerobot", titulo: "UptimeRobot",
      linhas: [{ pt: "confere API e painel", en: "checks API and panel" }, { pt: "a cada 5 min", en: "every 5 min" }],
    },
    {
      id: "caddy", x: 276, y: 396, w: 348, icone: "caddy", titulo: "Caddy",
      linhas: [{ pt: "certificado HTTPS e divisão das rotas", en: "HTTPS certificate and route splitting" }],
    },
    {
      id: "api", x: 236, y: 536, w: 182, icone: "spring", titulo: { pt: "API REST", en: "REST API" },
      linhas: ["Spring Boot 4 · Java 25", { pt: "regras, cálculos e sync", en: "rules, maths and sync" }],
    },
    {
      id: "web", x: 482, y: 536, w: 182, icone: "nextjs", titulo: { pt: "Painel web", en: "Web dashboard" },
      linhas: ["Next.js 16 · TypeScript", { pt: "telas e sessão do dono", en: "owner's pages, session" }],
    },
    {
      id: "postgres", x: 236, y: 710, w: 182, icone: "postgresql", titulo: "PostgreSQL 17",
      linhas: [{ pt: "dados do sistema", en: "system data" }, { pt: "migrations com Flyway", en: "Flyway migrations" }],
    },
    {
      id: "backup", x: 482, y: 710, w: 182, icone: "postgresql", titulo: "Backup",
      linhas: [{ pt: "pg_dump todo dia, às 3h", en: "pg_dump daily at 3 am" }, { pt: "valida antes de enviar", en: "checked before upload" }],
    },
    {
      id: "firebase", x: 0, y: 520, w: 160, icone: "firebase", titulo: "Firebase",
      linhas: [{ pt: "FCM: avisos push", en: "FCM: push notices" }, { pt: "Crashlytics: erros", en: "Crashlytics: app" }, { pt: "do app", en: "crashes" }],
    },
    {
      id: "r2", x: 740, y: 640, w: 160, icone: "cloudflare", titulo: "Cloudflare R2",
      linhas: [
        { pt: "fotos e documentos", en: "photos, documents" },
        { pt: "backups do banco:", en: "database backups:" },
        { pt: "7 diários, 4 semanais", en: "7 daily, 4 weekly" },
        { pt: "e 12 mensais", en: "and 12 monthly" },
      ],
    },
    {
      id: "actions", x: 220, y: 880, w: 214, icone: "github-actions", titulo: "GitHub Actions",
      linhas: [{ pt: "botão Publicar, com CI verde", en: "Publish button, CI passing" }],
    },
    {
      id: "tailscale", x: 516, y: 880, w: 164, icone: "tailscale", titulo: "Tailscale",
      linhas: [{ pt: "rede privada da VPS", en: "private network" }],
    },
  ],
  setas: [
    { de: "app", para: "cloudflare", d: "M340 128V212", rotulo: [{ pt: "lançamentos e login", en: "entries and login" }, "HTTPS"], rx: 348, ry: 176 },
    { de: "navegador", para: "cloudflare", d: "M560 128V212", rotulo: [{ pt: "páginas", en: "pages" }, "HTTPS"], rx: 568, ry: 176 },
    { de: "uptime", para: "cloudflare", d: "M660 250H612" },
    { de: "cloudflare", para: "caddy", d: "M588 286V394", rotulo: [{ pt: "443, só do Cloudflare", en: "443, Cloudflare only" }], rx: 596, ry: 322 },
    { de: "caddy", para: "api", d: "M327 468V534", rotulo: ["/sync, /auth", { pt: "e com token", en: "and with token" }], rx: 319, ry: 498, ancora: "end" },
    { de: "caddy", para: "web", d: "M573 468V534", rotulo: [{ pt: "páginas", en: "pages" }, { pt: "e /api", en: "and /api" }], rx: 581, ry: 498 },
    { de: "web", para: "api", d: "M482 582H420", rotulo: ["REST", "JWT"], rx: 451, ry: 574, passo: 26, ancora: "middle" },
    { de: "api", para: "postgres", d: "M300 626V708", rotulo: ["JPA"], rx: 292, ry: 672, ancora: "end" },
    { de: "postgres", para: "backup", d: "M418 756H480", rotulo: ["dump"], rx: 449, ry: 748, ancora: "middle" },
    { de: "backup", para: "r2", d: "M664 756H738", rotulo: [{ pt: "envia", en: "uploads" }], rx: 710, ry: 748, ancora: "middle" },
    { de: "api", para: "r2", d: "M370 626V672H738", rotulo: [{ pt: "assina os links e confere os arquivos", en: "signs the links and checks the files" }], rx: 380, ry: 664 },
    { de: "api", para: "firebase", d: "M236 582H162", rotulo: [{ pt: "avisos", en: "notices" }, { pt: "às 7h", en: "at 7 am" }], rx: 190, ry: 574, passo: 26, ancora: "middle" },
    { de: "firebase", para: "app", d: "M40 520V130", rotulo: ["push"], rx: 48, ry: 322 },
    { de: "app", para: "firebase", d: "M110 128V518", rotulo: [{ pt: "erros", en: "app" }, { pt: "do app", en: "crashes" }], rx: 118, ry: 322 },
    { de: "app", para: "r2", d: "M850 149V637", dupla: true, rotulo: [{ pt: "foto direto", en: "photo straight" }, { pt: "no R2, por link", en: "to R2, through a" }, { pt: "temporário", en: "temporary link" }], rx: 842, ry: 440, ancora: "end" },
    { de: "actions", para: "tailscale", d: "M434 916H514", rotulo: [{ pt: "imagens", en: "images" }], rx: 474, ry: 908, ancora: "middle" },
    { de: "tailscale", para: "VPS", d: "M598 880V822", rotulo: ["SSH"], rx: 606, ry: 856 },
  ],
};

/* ── Biblioo ─────────────────────────────────────────────────────────── */

const biblioo: Desenho = {
  altura: 776,
  legenda: {
    pt: "Ambiente de produção do backend. O sistema é da equipe de seis; minha parte foi o módulo de usuários, as notificações, o assistente e os testes de carga. Ficaram de fora o Google Books, que completa o catálogo, e o segundo ambiente, de portfólio.",
    en: "The backend's production environment. The system was built by a team of six; my part was the user module, notifications, the assistant and the load tests. Left out: Google Books, which completes the catalogue, and the second, portfolio environment.",
  },
  grupos: [
    { x: 0, y: 0, w: 900, h: 146, titulo: QUEM_USA },
    { x: 220, y: 230, w: 420, h: 330, titulo: "Google Cloud Run", icones: ["cloud-run"] },
    { x: 0, y: 630, w: 900, h: 146, titulo: { pt: "Dados", en: "Data" } },
  ],
  nos: [
    {
      id: "web", x: 16, y: 38, w: 425, icone: "nextjs", titulo: { pt: "Site", en: "Website" },
      linhas: ["Next.js 16 · React 19 · Vercel", { pt: "avisos por SSE, chat por WebSocket", en: "notices over SSE, chat over WebSocket" }],
    },
    {
      id: "app", x: 459, y: 38, w: 425, icone: "flutter", titulo: { pt: "App", en: "App" },
      linhas: [{ pt: "Flutter · Android e iOS", en: "Flutter · Android, iOS" }, { pt: "funciona sem internet", en: "works offline" }],
      par: {
        dx: 212, icone: "sqlite", titulo: "SQLite (Drift)",
        linhas: [{ pt: "cópia no celular", en: "copy on the phone" }, { pt: "sincroniza ao voltar", en: "syncs when back online" }],
      },
    },
    {
      id: "api", x: 240, y: 276, w: 380, icone: "spring", titulo: "API",
      linhas: [
        { pt: "Java 25 · Spring Boot 4 · 1 a 10 instâncias", en: "Java 25 · Spring Boot 4 · 1 to 10 instances" },
        { pt: "um só programa, 11 módulos, hexagonal", en: "one program, 11 modules, hexagonal" },
      ],
    },
    {
      id: "bibo", x: 240, y: 450, w: 170, icone: "message-circle", titulo: { pt: "Assistente", en: "Assistant" },
      linhas: [{ pt: "cria estantes e", en: "creates shelves and" }, { pt: "comunidades a pedido", en: "groups on request" }],
    },
    {
      id: "consumidores", x: 450, y: 450, w: 170, icone: "cog", titulo: { pt: "Consumidores", en: "Consumers" },
      linhas: [{ pt: "feed, avisos, sugestões", en: "feed, notices, picks" }, { pt: "não repetem evento", en: "never repeat an event" }],
    },
    {
      id: "cloudinary", x: 0, y: 285, w: 170, icone: "cloudinary", titulo: "Cloudinary",
      linhas: [{ pt: "imagens e GIFs", en: "images and GIFs" }],
    },
    {
      id: "gemini", x: 0, y: 450, w: 170, icone: "gemini", titulo: "Google Gemini",
      linhas: [{ pt: "entende o pedido e", en: "reads the request and" }, { pt: "escolhe a função", en: "picks the function" }],
    },
    {
      id: "rabbit", x: 720, y: 276, w: 180, icone: "rabbitmq", titulo: "RabbitMQ",
      linhas: [{ pt: "CloudAMQP", en: "CloudAMQP" }, { pt: "uma fila por assunto", en: "one queue per topic" }],
    },
    {
      id: "fcm", x: 720, y: 450, w: 180, icone: "firebase", titulo: "Firebase FCM",
      linhas: [{ pt: "entrega os avisos", en: "delivers the app's" }, { pt: "push do app", en: "push notices" }],
    },
    {
      id: "tidb", x: 16, y: 668, w: 205, icone: "tidb", titulo: "TiDB Cloud",
      linhas: [{ pt: "banco principal, MySQL", en: "main database, MySQL" }, { pt: "e os eventos a publicar", en: "plus events to publish" }],
    },
    {
      id: "redis", x: 458, y: 668, w: 205, icone: "redis", titulo: "Redis (Upstash)",
      linhas: [{ pt: "feed pronto, cache e", en: "ready-made feed, cache" }, { pt: "histórico do assistente", en: "and assistant history" }],
    },
    {
      id: "neo4j", x: 679, y: 668, w: 205, icone: "neo4j", titulo: "Neo4j Aura",
      linhas: [{ pt: "quem leu o quê, para", en: "who read what, to" }, { pt: "sugerir o próximo livro", en: "suggest the next book" }],
    },
    {
      id: "opensearch", x: 237, y: 668, w: 205, icone: "opensearch", titulo: "OpenSearch",
      linhas: [{ pt: "busca por título,", en: "search by title," }, { pt: "autor ou ISBN", en: "author or ISBN" }],
    },
    {
      id: "build", x: 0, y: 190, w: 170, icone: "google-cloud", titulo: "Cloud Build",
      linhas: [{ pt: "publica o branch prod", en: "ships the prod branch" }],
    },
  ],
  setas: [
    { de: "web", para: "api", d: "M400 128V274", rotulo: [{ pt: "REST, SSE", en: "REST, SSE" }, "WebSocket"], rx: 392, ry: 176, ancora: "end" },
    { de: "app", para: "api", d: "M560 128V274", rotulo: ["REST", "WebSocket"], rx: 568, ry: 176 },
    { de: "api", para: "cloudinary", d: "M240 321H172" },
    { de: "api", para: "bibo", d: "M330 366V448" },
    { de: "bibo", para: "gemini", d: "M237 495H173", dupla: true },
    { de: "api", para: "tidb", d: "M422 366V584H118V666", rotulo: [{ pt: "1. grava", en: "1. saves" }], rx: 128, ry: 606 },
    { de: "api", para: "rabbit", d: "M620 306H718", rotulo: [{ pt: "2. publica", en: "2. publishes" }], rx: 680, ry: 298, ancora: "middle" },
    { de: "rabbit", para: "consumidores", d: "M790 366V408H540V448", rotulo: [{ pt: "3. entrega", en: "3. delivers" }], rx: 680, ry: 400, ancora: "middle" },
    { de: "consumidores", para: "fcm", d: "M620 495H718", rotulo: ["4. push"], rx: 680, ry: 487, ancora: "middle" },
    { de: "consumidores", para: "redis", d: "M500 540V666" },
    { de: "consumidores", para: "neo4j", d: "M560 540V595H782V666" },
    { de: "api", para: "opensearch", d: "M438 366V608H340V666" },
    { de: "build", para: "Google Cloud Run", d: "M170 246H218" },
  ],
};

/* ── AtlasLeaf ───────────────────────────────────────────────────────── */

const atlasleaf: Desenho = {
  altura: 700,
  legenda: {
    pt: "A prova usa um celular que o modelo nunca viu: foi assim que os 98,5% do primeiro teste caíram, e é ela que sustenta os 95,3% de hoje. Os pesos treinados não são distribuídos no repositório; o app roda depois de treinar e exportar.",
    en: "The exam uses a phone the model has never seen: that is how the first 98.5% fell apart, and it is what today's 95.3% rests on. Trained weights are not shipped in the repository; the app runs after training and exporting.",
  },
  grupos: [
    { x: 0, y: 0, w: 900, h: 298, titulo: { pt: "Ensinar o modelo · uma vez, na placa de vídeo", en: "Teaching the model · once, on the GPU" } },
    { x: 0, y: 368, w: 900, h: 332, titulo: { pt: "Usar · a cada foto", en: "Using it · for every photo" } },
  ],
  nos: [
    {
      id: "asdid", x: 16, y: 40, w: 250, icone: "images", titulo: { pt: "Fotos dos EUA", en: "Photos from the US" },
      linhas: [{ pt: "ASDID: folhas no campo", en: "ASDID: leaves in the field" }, { pt: "câmera Canon e celular Motorola", en: "Canon camera, Motorola phone" }],
    },
    {
      id: "mendeley", x: 16, y: 190, w: 250, icone: "images", titulo: { pt: "Fotos da Índia", en: "Photos from India" },
      linhas: [{ pt: "Mendeley V2: 295 imagens", en: "Mendeley V2: 295 images" }, { pt: "outro país, outra câmera", en: "another country and camera" }],
    },
    {
      id: "split", x: 325, y: 40, w: 250, icone: "split", titulo: { pt: "Separação por câmera", en: "Split by camera" },
      linhas: [{ pt: "estuda: 6.976 fotos", en: "studies: 6,976 photos" }, { pt: "prova: 2.477, só do Motorola", en: "exam: 2,477, Motorola only" }],
    },
    {
      id: "treino", x: 634, y: 40, w: 250, icone: "pytorch", titulo: { pt: "Treino", en: "Training" },
      linhas: [{ pt: "aprende a reconhecer cada doença", en: "learns to recognise each disease" }, { pt: "EfficientNet-V2-S, fine-tune", en: "EfficientNet-V2-S, fine-tuned" }],
    },
    {
      id: "prova", x: 325, y: 190, w: 250, icone: "badge-check", titulo: { pt: "Prova", en: "Exam" },
      linhas: [{ pt: "95,3% em celular nunca visto", en: "95.3% on a phone never seen" }, { pt: "acurácia balanceada, 7 classes", en: "balanced accuracy, 7 classes" }],
    },
    {
      id: "pacote", x: 634, y: 190, w: 250, icone: "onnx", titulo: { pt: "Modelo pronto", en: "Finished model" },
      linhas: ["model.onnx + metadata.json", { pt: "classes, nota de corte e métricas", en: "classes, cut-off and metrics" }],
    },
    {
      id: "foto", x: 16, y: 412, w: 190, icone: "camera", titulo: { pt: "Foto da folha", en: "Leaf photo" },
      linhas: [{ pt: "tirada no celular", en: "taken on a phone" }],
    },
    {
      id: "tela", x: 250, y: 412, w: 220, icone: "streamlit", titulo: { pt: "Tela do app", en: "App screen" },
      linhas: [{ pt: "Streamlit · recebe a foto", en: "Streamlit · takes the photo" }, { pt: "e mostra a resposta", en: "and shows the answer" }],
    },
    {
      id: "modelo", x: 564, y: 412, w: 320, icone: "leaf", titulo: { pt: "Classificador", en: "Classifier" },
      linhas: [
        { pt: "diz se a folha está sadia, com uma de cinco", en: "says if the leaf is healthy, has one of five" },
        { pt: "doenças ou com falta de potássio", en: "diseases or lacks potassium" },
        "ONNX Runtime · 384×384 · softmax",
      ],
    },
    {
      id: "revisao", x: 440, y: 592, w: 210, icone: "circle-help", titulo: { pt: "Pede revisão", en: "Asks for review" },
      linhas: [{ pt: "na dúvida, avisa e chama", en: "when unsure, says so and" }, { pt: "uma pessoa para olhar", en: "asks a person to look" }],
    },
    {
      id: "diagnostico", x: 690, y: 592, w: 194, icone: "badge-check", titulo: { pt: "Diagnóstico", en: "Diagnosis" },
      linhas: [{ pt: "nome da doença e", en: "disease name and" }, { pt: "grau de certeza", en: "how sure it is" }],
    },
  ],
  setas: [
    { de: "asdid", para: "split", d: "M266 85H323" },
    { de: "mendeley", para: "split", d: "M266 235H295V112H323" },
    { de: "split", para: "treino", d: "M575 85H632" },
    { de: "split", para: "prova", d: "M450 130V188", rotulo: [{ pt: "fotos da prova", en: "exam photos" }], rx: 458, ry: 164 },
    { de: "treino", para: "pacote", d: "M759 130V188", rotulo: [{ pt: "exporta", en: "exports" }], rx: 767, ry: 164 },
    { de: "pacote", para: "prova", d: "M634 235H577" },
    { de: "pacote", para: "modelo", d: "M759 280V410", rotulo: [{ pt: "carregado pelo app", en: "loaded by the app" }], rx: 767, ry: 340 },
    { de: "foto", para: "tela", d: "M206 448H248" },
    { de: "tela", para: "modelo", d: "M473 457H561", dupla: true, rotulo: [{ pt: "foto", en: "photo" }, { pt: "e a resposta", en: "and answer" }], rx: 517, ry: 449, passo: 26, ancora: "middle" },
    { de: "modelo", para: "revisao", d: "M610 520V590", rotulo: [{ pt: "certeza abaixo de 0,565", en: "confidence below 0.565" }], rx: 602, ry: 560, ancora: "end" },
    { de: "modelo", para: "diagnostico", d: "M787 520V590", rotulo: [{ pt: "0,565 ou mais", en: "0.565 or more" }], rx: 779, ry: 560, ancora: "end" },
  ],
};

/* ── argos-ndvi ──────────────────────────────────────────────────────── */

const argos: Desenho = {
  altura: 906,
  legenda: {
    pt: "Uma análise, de ponta a ponta. A série temporal repete os passos 2 a 4 para cada data do período. Nada fica guardado no serviço: não há banco de dados.",
    en: "One analysis, end to end. The time series repeats steps 2 to 4 for each date in the period. The service stores nothing: there is no database.",
  },
  grupos: [
    { x: 0, y: 0, w: 900, h: 146, titulo: QUEM_USA },
    { x: 240, y: 204, w: 410, h: 600, titulo: "argos-ndvi", icones: ["python"] },
  ],
  nos: [
    {
      id: "api", x: 16, y: 38, w: 425, icone: "fastapi", titulo: { pt: "Outro sistema, pela API", en: "Another system, through the API" },
      linhas: [{ pt: "envia o contorno do talhão e o período", en: "sends the plot outline and the period" }, "FastAPI · GeoJSON"],
    },
    {
      id: "cli", x: 459, y: 38, w: 425, icone: "terminal", titulo: { pt: "Pessoa, pelo terminal", en: "A person, from the terminal" },
      linhas: [{ pt: "gera os arquivos para montar o mapa", en: "generates the files for the map" }, { pt: "argos exportar · argos serie", en: "argos exportar · argos serie" }],
    },
    {
      id: "talhao", x: 300, y: 246, w: 334, icone: "ruler", titulo: { pt: "1. Talhão", en: "1. Plot" },
      linhas: [{ pt: "confere o contorno e mede em hectares", en: "checks the outline and measures hectares" }, "SIRGAS 2000 / UTM"],
    },
    {
      id: "cenas", x: 300, y: 358, w: 334, icone: "satellite", titulo: { pt: "2. Imagens", en: "2. Images" },
      linhas: [{ pt: "acha as que cobrem o talhão inteiro", en: "finds those covering the whole plot" }, { pt: "da mais nova para a mais antiga", en: "newest to oldest" }],
    },
    {
      id: "nuvem", x: 300, y: 470, w: 334, icone: "cloud-off", titulo: { pt: "3. Nuvem", en: "3. Clouds" },
      linhas: [{ pt: "olha só o mapa de nuvens do talhão", en: "reads only the plot's cloud map" }, { pt: "nublado: tenta a imagem anterior", en: "cloudy: tries the previous image" }],
    },
    {
      id: "ndvi", x: 300, y: 582, w: 334, icone: "leaf", titulo: { pt: "4. Vigor", en: "4. Vigour" },
      linhas: [{ pt: "calcula o quanto a lavoura está verde", en: "works out how green the crop is" }, { pt: "NDVI, com vermelho e infravermelho", en: "NDVI, from red and near-infrared" }],
    },
    {
      id: "zonas", x: 300, y: 694, w: 334, icone: "map", titulo: { pt: "5. Zonas", en: "5. Zones" },
      linhas: [{ pt: "soma hectares por faixa de vigor", en: "adds up hectares per vigour band" }, { pt: "junta manchas pequenas à vizinha", en: "merges small patches into neighbours" }],
    },
    {
      id: "stac", x: 726, y: 358, w: 174, icone: "library", titulo: "Earth Search",
      linhas: [{ pt: "catálogo STAC das", en: "STAC catalogue of" }, { pt: "imagens Sentinel-2", en: "Sentinel-2 images" }],
    },
    {
      id: "aws", x: 726, y: 526, w: 174, icone: "aws", titulo: "Open Data",
      linhas: [{ pt: "imagens em GeoTIFF:", en: "GeoTIFF images: only" }, { pt: "só o pedaço do talhão", en: "the plot's piece is" }, { pt: "é baixado (COG)", en: "downloaded (COG)" }],
    },
    {
      id: "resposta", x: 0, y: 582, w: 176, icone: "braces", titulo: { pt: "Resposta", en: "Response" },
      linhas: [{ pt: "JSON com médias,", en: "JSON with averages," }, { pt: "zonas e alerta", en: "zones and alert" }],
    },
    {
      id: "arquivos", x: 0, y: 694, w: 176, icone: "file-json", titulo: { pt: "Arquivos", en: "Files" },
      linhas: ["GeoTIFF, GeoJSON", { pt: "e relatório", en: "and report" }],
    },
    {
      id: "qgis", x: 0, y: 834, w: 176, icone: "qgis", titulo: "QGIS",
      linhas: [{ pt: "mapa temático", en: "thematic map" }],
    },
  ],
  setas: [
    { de: "api", para: "talhao", d: "M400 128V244" },
    { de: "cli", para: "talhao", d: "M560 128V244" },
    { de: "talhao", para: "cenas", d: "M467 336V356" },
    { de: "cenas", para: "nuvem", d: "M467 448V468" },
    { de: "nuvem", para: "ndvi", d: "M467 560V580" },
    { de: "ndvi", para: "zonas", d: "M467 672V692" },
    { de: "nuvem", para: "cenas", d: "M300 515H268V403H298" },
    { de: "cenas", para: "stac", d: "M637 403H723", dupla: true, rotulo: [{ pt: "busca", en: "search" }], rx: 688, ry: 395, ancora: "middle" },
    { de: "aws", para: "nuvem", d: "M726 548H690V515H636", rotulo: ["SCL"], rx: 688, ry: 507, ancora: "middle" },
    { de: "aws", para: "ndvi", d: "M726 610H690V627H636", rotulo: ["B04, B08"], rx: 688, ry: 646, ancora: "middle" },
    { de: "zonas", para: "resposta", d: "M300 739H208V627H178" },
    { de: "zonas", para: "arquivos", d: "M300 739H178" },
    { de: "resposta", para: "api", d: "M88 582V130", rotulo: [{ pt: "volta para", en: "back to" }, { pt: "quem pediu", en: "whoever asked" }], rx: 96, ry: 360 },
    { de: "arquivos", para: "qgis", d: "M88 784V832" },
  ],
};

/* ── llm-bench ───────────────────────────────────────────────────────── */

const llmBench: Desenho = {
  altura: 706,
  legenda: {
    pt: "Uma tentativa: um agente, um container, uma entrega. Tudo é apagado no fim, e a próxima tentativa começa do zero. Os casos de teste nunca entram no container do agente.",
    en: "One attempt: one agent, one container, one delivery. Everything is wiped at the end and the next attempt starts from scratch. The test cases never enter the agent's container.",
  },
  grupos: [
    { x: 0, y: 166, w: 580, h: 348, titulo: { pt: "Docker · rede interna, sem saída direta", en: "Docker · internal network, no direct way out" }, icones: ["docker"] },
    { x: 16, y: 208, w: 548, h: 138, titulo: { pt: "Container do agente · 4 GiB, 2 CPUs, começa vazio", en: "Agent's container · 4 GiB, 2 CPUs, starts empty" }, interno: true },
  ],
  nos: [
    {
      id: "tarefa", x: 0, y: 0, w: 250, icone: "file-text", titulo: { pt: "A tarefa", en: "The task" },
      linhas: [{ pt: "criar um encurtador de links", en: "build a link shortener" }, { pt: "Parte A do contrato, igual a todos", en: "Part A of the contract, same for all" }],
    },
    {
      id: "runner", x: 310, y: 0, w: 270, icone: "python", titulo: "Runner",
      linhas: [{ pt: "prepara, cronometra e recolhe", en: "sets up, times and collects" }, { pt: "uma tentativa por vez, com prazo", en: "one attempt at a time, time-boxed" }],
    },
    {
      id: "testes", x: 640, y: 0, w: 260, icone: "lock", titulo: { pt: "Casos de teste", en: "Test cases" },
      linhas: [{ pt: "Parte B: 35 requisitos", en: "Part B: 35 requirements" }, { pt: "o agente nunca vê", en: "the agent never sees them" }],
    },
    {
      id: "claude", x: 32, y: 250, w: 164, icone: "claude", titulo: "Claude Code",
      linhas: ["Opus"],
    },
    {
      id: "codex", x: 208, y: 250, w: 164, icone: "openai", titulo: "Codex",
      linhas: [{ pt: "Sol e Astra", en: "Sol and Astra" }],
    },
    {
      id: "opencode", x: 384, y: 250, w: 164, icone: "opencode", titulo: "OpenCode",
      linhas: ["Muse"],
    },
    {
      id: "proxy", x: 180, y: 406, w: 300, icone: "shield-check", titulo: "Proxy",
      linhas: [{ pt: "só libera os endereços da lista", en: "only lets listed addresses through" }, { pt: "o resto da internet fica bloqueado", en: "the rest of the internet is blocked" }],
    },
    {
      id: "pacotes", x: 660, y: 356, w: 200, icone: "package", titulo: { pt: "Pacotes", en: "Packages" },
      linhas: ["PyPI, npm, Go, Maven"],
    },
    {
      id: "provedor", x: 660, y: 446, w: 200, icone: "cloud", titulo: { pt: "Modelo de IA", en: "AI model" },
      linhas: [{ pt: "só o do participante", en: "that participant's only" }],
    },
    {
      id: "entrega", x: 0, y: 616, w: 250, icone: "archive", titulo: { pt: "Entrega congelada", en: "Frozen delivery" },
      linhas: ["delivery.tar + SHA-256", { pt: "ninguém mexe depois disso", en: "nobody touches it afterwards" }],
    },
    {
      id: "avaliador", x: 310, y: 616, w: 290, icone: "list-checks", titulo: { pt: "Avaliador", en: "Grader" },
      linhas: [{ pt: "liga a entrega em container limpo", en: "starts it in a clean container" }, { pt: "testa regras, erros, carga e parada", en: "tests rules, errors, load, shutdown" }],
    },
    {
      id: "resultado", x: 660, y: 616, w: 240, icone: "file-check", titulo: { pt: "Resultado", en: "Result" },
      linhas: [{ pt: "o que cumpriu e o que não", en: "what passed and what did not" }, { pt: "mais tempo, tokens e latência", en: "plus time, tokens and latency" }],
    },
  ],
  setas: [
    { de: "tarefa", para: "runner", d: "M250 45H308" },
    { de: "runner", para: { pt: "Container do agente", en: "Agent's container" }, d: "M445 90V206", rotulo: [{ pt: "entrega o enunciado", en: "hands over the task" }], rx: 453, ry: 134 },
    { de: ["claude", "codex", "opencode"], para: "proxy", d: "M330 346V404", rotulo: [{ pt: "toda a rede passa por aqui", en: "all traffic goes through here" }], rx: 338, ry: 380 },
    { de: "proxy", para: "pacotes", d: "M480 451H620V392H658" },
    { de: "proxy", para: "provedor", d: "M480 451H620V482H658" },
    { de: ["claude", "codex", "opencode"], para: "entrega", d: "M90 346V614", rotulo: [{ pt: "ao terminar", en: "when it finishes" }], rx: 98, ry: 560 },
    { de: "entrega", para: "avaliador", d: "M250 661H308" },
    { de: "testes", para: "avaliador", d: "M882 90V570H455V614", rotulo: [{ pt: "só agora entram em cena", en: "only now do they come in" }], rx: 465, ry: 562 },
    { de: "avaliador", para: "resultado", d: "M600 661H658" },
  ],
};

/* ── Enki ────────────────────────────────────────────────────────────── */

const enki: Desenho = {
  altura: 634,
  legenda: {
    pt: "Um programa só, sem servidor e sem conta. O que muda de um sistema para o outro fica na borda; o timer e os dados são os mesmos nos dois.",
    en: "A single program, no server and no account. What changes between systems stays at the edge; the timer and the data are the same on both.",
  },
  grupos: [
    { x: 0, y: 0, w: 900, h: 298, titulo: { pt: "Enki · um executável em Rust", en: "Enki · a single Rust binary" }, icones: ["rust"] },
    { x: 0, y: 380, w: 435, h: 254, titulo: "macOS · Apple Silicon", icones: ["apple"] },
    { x: 465, y: 380, w: 435, h: 254, titulo: "Ubuntu · x86_64", icones: ["ubuntu"] },
  ],
  nos: [
    {
      id: "telas", x: 16, y: 40, w: 250, icone: "app-window", titulo: { pt: "Telas", en: "Screens" },
      linhas: [{ pt: "timer, tarefas, estatísticas", en: "timer, tasks, statistics" }, { pt: "GPUI, a mesma base do Zed", en: "GPUI, the base under Zed" }],
    },
    {
      id: "estado", x: 325, y: 40, w: 250, icone: "cog", titulo: { pt: "Estado do app", en: "App state" },
      linhas: [{ pt: "junta timer, tarefas e música", en: "ties timer, tasks and music" }, { pt: "e avisa as telas do que mudou", en: "and tells screens what changed" }],
    },
    {
      id: "agua", x: 634, y: 40, w: 250, icone: "droplets", titulo: { pt: "Relógio d'água", en: "Water clock" },
      linhas: [{ pt: "o nível mostra o tempo que falta", en: "the level shows time left" }, { pt: "wgpu, numa thread separada", en: "wgpu, on its own thread" }],
    },
    {
      id: "musica", x: 16, y: 190, w: 250, icone: "music", titulo: { pt: "Tocando agora", en: "Now playing" },
      linhas: [{ pt: "mostra e controla a música", en: "shows and controls the music" }, { pt: "sem login em nenhum serviço", en: "no login to any service" }],
    },
    {
      id: "timer", x: 325, y: 190, w: 250, icone: "timer", titulo: "Timer",
      linhas: [{ pt: "foco, pausa curta, pausa longa", en: "focus, short break, long break" }, { pt: "lógica pura, coberta por testes", en: "pure logic, covered by tests" }],
    },
    {
      id: "banco", x: 634, y: 190, w: 250, icone: "sqlite", titulo: { pt: "SQLite no computador", en: "SQLite on the computer" },
      linhas: [{ pt: "tarefas, sessões e músicas", en: "tasks, sessions and tracks" }, { pt: "exporta em CSV", en: "exports to CSV" }],
    },
    {
      id: "metal", x: 16, y: 422, w: 196, icone: "brush", titulo: "Metal",
      linhas: [{ pt: "desenha a janela", en: "draws the window" }],
    },
    {
      id: "applescript", x: 224, y: 422, w: 195, icone: "spotify", titulo: "AppleScript",
      linhas: [{ pt: "Spotify e Apple Music", en: "Spotify, Apple Music" }],
    },
    {
      id: "mac", x: 16, y: 526, w: 403, icone: "panel-top", titulo: { pt: "Barra de menus e trackpad", en: "Menu bar and trackpad" },
      linhas: [{ pt: "gota com o tempo restante", en: "a drop with the time left" }, { pt: "resposta tátil no Force Touch", en: "haptic feedback on Force Touch" }],
    },
    {
      id: "vulkan", x: 481, y: 422, w: 196, icone: "brush", titulo: "Vulkan",
      linhas: [{ pt: "desenha a janela", en: "draws the window" }],
    },
    {
      id: "mpris", x: 689, y: 422, w: 195, icone: "audio-lines", titulo: "MPRIS",
      linhas: [{ pt: "qualquer tocador", en: "any music player" }],
    },
    {
      id: "linux", x: 481, y: 526, w: 403, icone: "panel-top", titulo: { pt: "Bandeja do sistema", en: "System tray" },
      linhas: [{ pt: "a mesma gota, com atalhos", en: "the same drop, with shortcuts" }, "StatusNotifierItem"],
    },
  ],
  setas: [
    { de: "telas", para: "estado", d: "M269 85H322", dupla: true },
    { de: "estado", para: "agua", d: "M575 85H632" },
    { de: "estado", para: "musica", d: "M352 133V160H141V187", dupla: true },
    { de: "estado", para: "timer", d: "M450 133V187", dupla: true },
    { de: "estado", para: "banco", d: "M548 133V160H759V187", dupla: true },
    { de: "telas", para: "metal", d: "M218 298V378", rotulo: [{ pt: "no MacBook", en: "on the MacBook" }], rx: 226, ry: 342 },
    { de: "telas", para: "vulkan", d: "M682 298V378", rotulo: [{ pt: "no desktop", en: "on the desktop" }], rx: 690, ry: 342 },
  ],
};

/* ── FieldFlow ───────────────────────────────────────────────────────── */

const fieldflow: Desenho = {
  altura: 730,
  legenda: {
    pt: "A API e os workers não se chamam: tudo passa pela fila. O ponto fraco conhecido está na seta “publica”: gravar no banco e publicar o evento ainda não são uma operação só.",
    en: "The API and the workers never call each other: everything goes through the queue. The known weak spot is the “publishes” arrow: saving to the database and publishing the event are not a single operation yet.",
  },
  grupos: [
    { x: 0, y: 0, w: 900, h: 146, titulo: QUEM_USA },
    { x: 0, y: 226, w: 680, h: 504, titulo: "Docker Compose", icones: ["docker"] },
  ],
  nos: [
    {
      id: "app", x: 16, y: 38, w: 540, icone: "flutter", titulo: { pt: "App do produtor e do prestador", en: "App for farmers and contractors" },
      linhas: [
        { pt: "um publica o serviço, o outro se candidata", en: "one posts the job, the other applies" },
        { pt: "Flutter · consulta a API de tempos em tempos", en: "Flutter · polls the API" },
      ],
    },
    {
      id: "osm", x: 640, y: 38, w: 244, icone: "openstreetmap", titulo: "OpenStreetMap",
      linhas: [{ pt: "mapa para marcar o local", en: "map to mark the place" }, { pt: "do serviço na fazenda", en: "of the job on the farm" }],
    },
    {
      id: "api", x: 16, y: 272, w: 264, icone: "fastapi", titulo: { pt: "API REST", en: "REST API" },
      linhas: ["Python · FastAPI · JWT", { pt: "demandas, candidaturas, avaliações", en: "jobs, applications, reviews" }],
    },
    {
      id: "rabbit", x: 380, y: 272, w: 284, icone: "rabbitmq", titulo: "RabbitMQ",
      linhas: [{ pt: "um evento, cópia para cada fila", en: "one event, a copy for each queue" }, "topic exchange fieldflow.events"],
    },
    {
      id: "postgres", x: 16, y: 456, w: 176, icone: "postgresql", titulo: "PostgreSQL 16",
      linhas: [{ pt: "dados e eventos", en: "data and events" }, { pt: "já processados", en: "already handled" }],
    },
    {
      id: "negocio", x: 240, y: 456, w: 196, icone: "python", titulo: { pt: "Worker de regras", en: "Rules worker" },
      linhas: [{ pt: "aceitou um? recusa os", en: "one accepted? turns" }, { pt: "outros candidatos", en: "the others down" }],
    },
    {
      id: "email", x: 468, y: 456, w: 196, icone: "python", titulo: { pt: "Worker de e-mail", en: "Email worker" },
      linhas: [{ pt: "mesmo evento 2 vezes,", en: "same event twice," }, { pt: "um e-mail só", en: "a single email" }],
    },
    {
      id: "dlq", x: 240, y: 624, w: 424, icone: "inbox", titulo: { pt: "Filas de erro (DLQ)", en: "Error queues (DLQ)" },
      linhas: [
        { pt: "o que falhou espera aqui, uma fila por worker", en: "what failed waits here, one queue per worker" },
        { pt: "um comando devolve para processar de novo", en: "a command sends it back for another try" },
      ],
    },
    {
      id: "smtp", x: 730, y: 456, w: 170, icone: "mail", titulo: { pt: "E-mail", en: "Email" },
      linhas: [{ pt: "servidor SMTP avisa", en: "SMTP server tells" }, { pt: "produtor e prestador", en: "both sides" }],
    },
  ],
  setas: [
    { de: "app", para: "osm", d: "M556 83H638" },
    { de: "app", para: "api", d: "M200 128V270", rotulo: ["HTTP · JSON"], rx: 208, ry: 190 },
    { de: "api", para: "rabbit", d: "M280 317H378", rotulo: [{ pt: "publica", en: "publishes" }], rx: 330, ry: 309, ancora: "middle" },
    { de: "api", para: "postgres", d: "M104 362V454", rotulo: ["SQL"], rx: 112, ry: 412 },
    { de: "rabbit", para: "negocio", d: "M408 362V454", rotulo: [{ pt: "todos os eventos", en: "every event" }], rx: 400, ry: 412, ancora: "end" },
    { de: "rabbit", para: "email", d: "M566 362V454", rotulo: [{ pt: "candidatura", en: "applied" }, { pt: "criada ou aceita", en: "or accepted" }], rx: 558, ry: 404, ancora: "end" },
    { de: "negocio", para: "postgres", d: "M240 501H194" },
    { de: "email", para: "smtp", d: "M664 501H728" },
    { de: "negocio", para: "dlq", d: "M338 546V622", rotulo: [{ pt: "falhou", en: "failed" }], rx: 346, ry: 590 },
    { de: "email", para: "dlq", d: "M566 546V622", rotulo: [{ pt: "falhou", en: "failed" }], rx: 574, ry: 590 },
  ],
};

/* ── Biblioteca de grafos ────────────────────────────────────────────── */

const grafos: Desenho = {
  altura: 662,
  legenda: {
    pt: "Não é um serviço no ar, é uma biblioteca com um estudo de caso. Os dois algoritmos só conhecem o contrato: trocar matriz por lista não muda uma linha deles.",
    en: "This is not a live service but a library with a case study. Both algorithms only know the contract: swapping matrix for list does not change a line of them.",
  },
  grupos: [
    { x: 0, y: 166, w: 900, h: 310, titulo: { pt: "Biblioteca · Python puro, sem dependência externa", en: "Library · plain Python, no external dependency" }, icones: ["python"] },
  ],
  nos: [
    {
      id: "dados", x: 0, y: 0, w: 260, icone: "spotify", titulo: { pt: "Artistas do Spotify", en: "Spotify artists" },
      linhas: [{ pt: "156.422 artistas em CSV", en: "156,422 artists in CSV" }, { pt: "300.379 parcerias entre eles", en: "300,379 collaborations" }],
    },
    {
      id: "leitura", x: 320, y: 0, w: 260, icone: "file-check", titulo: { pt: "Leitura", en: "Loading" },
      linhas: [{ pt: "confere os arquivos", en: "checks the files" }, { pt: "e numera cada artista", en: "and numbers each artist" }],
    },
    {
      id: "montagem", x: 640, y: 0, w: 260, icone: "share-2", titulo: { pt: "Montagem da rede", en: "Building the network" },
      linhas: [{ pt: "artista vira ponto,", en: "an artist becomes a point," }, { pt: "parceria vira ligação", en: "a collaboration, a link" }],
    },
    {
      id: "contrato", x: 280, y: 210, w: 340, icone: "blocks", titulo: { pt: "Contrato único", en: "Single contract" },
      linhas: ["AbstractGraph", { pt: "o que todo grafo sabe responder", en: "what every graph can answer" }],
    },
    {
      id: "matriz", x: 60, y: 366, w: 340, icone: "table-2", titulo: { pt: "Matriz", en: "Matrix" },
      linhas: [{ pt: "tabela de todos contra todos", en: "a table of everyone against everyone" }, { pt: "nesta rede, não cabe na memória", en: "for this network, too big for memory" }],
    },
    {
      id: "lista", x: 500, y: 366, w: 340, icone: "list-tree", titulo: { pt: "Lista", en: "List" },
      linhas: [{ pt: "guarda só as ligações que existem", en: "stores only the links that exist" }, { pt: "foi a usada na rede completa", en: "the one used for the full network" }],
    },
    {
      id: "comunidades", x: 0, y: 572, w: 280, icone: "users", titulo: { pt: "Quem forma grupo", en: "Who forms a group" },
      linhas: [{ pt: "junta artistas que tocam juntos", en: "groups artists who play together" }, "Label Propagation"],
    },
    {
      id: "influencia", x: 310, y: 572, w: 280, icone: "waypoints", titulo: { pt: "Quem faz a ponte", en: "Who bridges scenes" },
      linhas: [{ pt: "acha quem liga cenas diferentes", en: "finds who links different scenes" }, "Eigenvector Centrality"],
    },
    {
      id: "gexf", x: 620, y: 572, w: 280, icone: "image", titulo: { pt: "Desenho no Gephi", en: "Drawing in Gephi" },
      linhas: [{ pt: "a rede exportada para explorar", en: "the network, exported to explore" }, { pt: "arquivo GEXF", en: "GEXF file" }],
    },
  ],
  setas: [
    { de: "dados", para: "leitura", d: "M260 45H318" },
    { de: "leitura", para: "montagem", d: "M580 45H638" },
    { de: "montagem", para: "contrato", d: "M770 90V255H622", rotulo: ["addEdge"], rx: 700, ry: 247, ancora: "middle" },
    { de: "matriz", para: "contrato", d: "M340 366V302", rotulo: [{ pt: "implementa", en: "implements" }], rx: 332, ry: 338, ancora: "end" },
    { de: "lista", para: "contrato", d: "M560 366V302", rotulo: [{ pt: "implementa", en: "implements" }], rx: 568, ry: 338 },
    { de: "contrato", para: "comunidades", d: "M450 300V524H140V570" },
    { de: "contrato", para: "influencia", d: "M450 300V570", rotulo: ["getNeighbors"], rx: 458, ry: 500 },
    { de: "contrato", para: "gexf", d: "M450 300V524H760V570" },
  ],
};

export const ARQUITETURAS: Record<string, Desenho> = {
  "hortifruti-santa-luzia": hortifruti,
  rodagem,
  biblioo,
  atlasleaf,
  "argos-ndvi": argos,
  "llm-bench": llmBench,
  enki,
  fieldflow,
  "biblioteca-de-grafos": grafos,
};
