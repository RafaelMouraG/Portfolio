import type { Idioma } from "@/lib/i18n";

/*
 * Abertura de cada case: a imagem real do próprio projeto, na escala dele.
 * - "foto": fotografia ou satélite em tela cheia, texto sobre a imagem.
 * - "tela": captura de tela ou gráfico real, sobre fundo preto, cortado pela borda.
 * - "reservado": não há imagem real ainda; um espaço tracejado diz o que entra ali.
 * Todo arquivo publicado aqui foi regravado sem metadados (EXIF/XMP).
 */

type Texto = Record<Idioma, string>;

export type Capa =
  | {
      tipo: "foto";
      src: string;
      largura: number;
      altura: number;
      credito: Texto;
      alt: Texto;
      /** Cena clara (céu, nuvem): texto em tinta e sem véu escuro. */
      clara?: boolean;
      /** Retrato: em telas largas ocupa a metade direita, inteira, sem ampliar. */
      retrato?: boolean;
      /** object-position em telas largas e em telas estreitas. */
      foco?: string;
      focoEstreito?: string;
    }
  | {
      tipo: "tela";
      src: string;
      largura: number;
      altura: number;
      credito: Texto;
      alt: Texto;
    }
  | { tipo: "reservado"; texto: Texto };

export const CAPAS: Record<string, Capa> = {
  "hortifruti-santa-luzia": {
    tipo: "tela",
    src: "/casos/hortifruti-site.webp",
    largura: 2400,
    altura: 1500,
    alt: {
      pt: "Página inicial do sistema do Hortifruti Santa Luzia, no ar",
      en: "Home page of the Hortifruti Santa Luzia system, live",
    },
    credito: {
      pt: "Captura do site no ar · hortifrutisl.zone.id · dez 2026",
      en: "Screenshot of the live site · hortifrutisl.zone.id · Dec 2026",
    },
  },
  // Ilustração gerada por IA (Nano Banana 3), enviada pelo autor; a placa foi borrada.
  // O crédito diz isso na tela, para não passar por foto.
  rodagem: {
    tipo: "foto",
    src: "/casos/rodagem-caminhao.webp",
    largura: 3200,
    altura: 1800,
    credito: {
      pt: "Ilustração gerada com IA (Nano Banana 3) · caminhão graneleiro entre lavouras",
      en: "AI-generated illustration (Nano Banana 3) · grain truck between fields",
    },
    alt: {
      pt: "Ilustração de um caminhão graneleiro azul numa estrada asfaltada entre lavouras de soja, sob céu com nuvens",
      en: "Illustration of a blue grain truck on a paved road between soybean fields, under a cloudy sky",
    },
    clara: true,
    foco: "55% 50%",
    focoEstreito: "68% 50%",
  },
  biblioo: {
    tipo: "tela",
    src: "/casos/biblioo-comunidades.webp",
    largura: 1727,
    altura: 971,
    alt: {
      pt: "Tela de comunidades do Biblioo na web",
      en: "Biblioo’s communities screen on the web",
    },
    credito: {
      pt: "Captura de tela do Biblioo · repositório do projeto",
      en: "Biblioo screenshot · project repository",
    },
  },
  // Foto do autor, ampliada com IA (Nano Banana 3) a partir da cópia de 960×1280.
  atlasleaf: {
    tipo: "foto",
    src: "/casos/atlasleaf-folha-hd.webp",
    largura: 2400,
    altura: 3200,
    alt: {
      pt: "Folha de soja segurada na mão, na lavoura, com amarelecimento entre as nervuras",
      en: "A soybean leaf held in a hand in the field, yellowing between the veins",
    },
    credito: {
      pt: "Foto: Rafael Moura, ampliada com IA · folha de soja na lavoura, oeste da Bahia",
      en: "Photo: Rafael Moura, upscaled with AI · soybean leaf in the field, western Bahia",
    },
    foco: "55% 42%",
    focoEstreito: "55% 45%",
  },
  "argos-ndvi": {
    tipo: "foto",
    src: "/descida/s2-z14.webp",
    largura: 4096,
    altura: 4096,
    alt: {
      pt: "Imagem de satélite Sentinel-2 de talhões retangulares e veredas no oeste da Bahia",
      en: "Sentinel-2 satellite image of rectangular plots and stream valleys in western Bahia",
    },
    credito: {
      pt: "Sentinel-2 cloudless 2016 · EOX (dados Copernicus modificados) · CC BY 4.0",
      en: "Sentinel-2 cloudless 2016 · EOX (modified Copernicus data) · CC BY 4.0",
    },
    foco: "50% 50%",
    focoEstreito: "50% 50%",
  },
  "llm-bench": {
    tipo: "tela",
    src: "/casos/llm-bench-latencia.webp",
    largura: 1995,
    altura: 1040,
    alt: {
      pt: "Gráfico do piloto: latência p50 e p99 das quatro entregas aceitas em carga normal, em escala logarítmica",
      en: "Pilot chart: p50 and p99 latency of the four accepted deliveries under normal load, on a log scale",
    },
    credito: {
      pt: "Gráfico do relatório do piloto · repositório llm-bench",
      en: "Chart from the pilot report (in Portuguese) · llm-bench repository",
    },
  },
  enki: {
    tipo: "tela",
    src: "/casos/enki-foco.webp",
    largura: 1200,
    altura: 800,
    alt: {
      pt: "O Enki durante um foco: a janela é um tanque de água, e o nível marca os 16 min 58 s que faltam",
      en: "Enki during a focus session: the window is a tank of water, and the level marks the 16 min 58 s left",
    },
    credito: {
      pt: "Captura de tela do Enki 1.1 no macOS, com dados de exemplo · repositório do projeto",
      en: "Enki 1.1 screenshot on macOS, with sample data (in Portuguese) · project repository",
    },
  },
  fieldflow: {
    tipo: "tela",
    src: "/fieldflow-home.png",
    largura: 1206,
    altura: 2622,
    alt: {
      pt: "Tela inicial do produtor no app FieldFlow",
      en: "Producer home screen in the FieldFlow app",
    },
    credito: {
      pt: "Captura de tela do app FieldFlow",
      en: "FieldFlow app screenshot",
    },
  },
  "biblioteca-de-grafos": {
    tipo: "reservado",
    texto: {
      pt: "Espaço reservado: o grafo de 156 mil artistas desenhado no Gephi a partir do GEXF que a biblioteca exporta. Entra quando a imagem for regerada.",
      en: "Reserved slot: the graph of 156k artists drawn in Gephi from the GEXF the library exports. It goes here once the image is regenerated.",
    },
  },
};
