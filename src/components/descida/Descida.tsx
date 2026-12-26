"use client";

/* eslint-disable @next/next/no-img-element -- as imagens são transformadas
 * por uma câmera própria (escala e translação por quadro); next/image não
 * ajuda aqui e atrapalharia o encaixe pixel a pixel entre camadas. */

import Link from "next/link";
import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import { rotuloEscala } from "@/lib/escala";
import { caminhoDaHome, caminhoDoCase, conteudo, type Idioma } from "@/lib/i18n";
import { CopiarEmail } from "../CopiarEmail";
import { IndiceProjetos } from "../IndiceProjetos";
import { RodapeContato } from "../RodapeContato";
import {
  COS_FOCO,
  FOCO,
  LUGARES,
  MOSAICOS,
  TERRA,
  TERRA_CENTRO_DISCO,
  TERRA_DIAMETRO_PX,
  absoluto,
  distanciaKm,
  escalaGrafica,
  formatarCoord,
  relativo,
  type Camada,
  type Vec,
} from "./geo";
import { Sobre } from "./Sobre";

const KM_ROTA = Math.round(distanciaKm(LUGARES.oeste, LUGARES.bh));

/* Conteúdo por idioma: a mesma descida em PT (/) e EN (/en). */
function dados(idioma: Idioma) {
  const { perfil } = conteudo[idioma];
  const cv = perfil.curriculos.find((c) => c.principal) ?? perfil.curriculos[0];
  return { perfil, cv };
}

/* ── Linha do tempo: 1 unidade = 100svh de rolagem ─────────────────────
 * `repouso` é o ponto do trecho em que a cena está formada: aonde as âncoras
 * levam, onde o altímetro marca a estação e onde a câmera fica quando o
 * visitante prefere menos movimento. */

const TRECHOS = [
  { id: "terra", u: 1.0, repouso: 0, nome: "Terra" },
  { id: "atmosfera", u: 0.35, repouso: 0.15, nome: "Atmosfera" },
  { id: "brasil", u: 1.3, repouso: 0.2, nome: "Brasil central" },
  { id: "oeste", u: 1.2, repouso: 0.2, nome: "Oeste da Bahia" },
  { id: "talhao", u: 0.4, repouso: 0.15, nome: "Talhão" },
  { id: "campo", u: 1.5, repouso: 0.95, nome: "Campo" },
  { id: "folha", u: 1.3, repouso: 0.45, nome: "Folha" },
  /* Último trecho: o palco já escureceu e o índice sobe por cima. */
  { id: "escuro", u: 1.0, repouso: 0.5, nome: "" },
] as const;
type TrechoId = (typeof TRECHOS)[number]["id"];
const NOME_EN: Record<TrechoId, string> = {
  terra: "Earth",
  atmosfera: "Atmosphere",
  brasil: "Central Brazil",
  oeste: "Western Bahia",
  talhao: "Plot",
  campo: "Field",
  folha: "Leaf",
  escuro: "",
};
const nomeTrecho = (tr: (typeof TRECHOS)[number], idioma: Idioma) => (idioma === "en" ? NOME_EN[tr.id] : tr.nome);
const ESTACOES = TRECHOS.filter((t) => t.nome);
const TEM_TEXTO = new Set<TrechoId>(["terra", "brasil", "oeste", "campo", "folha"]);

/* Início e repouso de cada trecho, contados do topo da página. */
const I = {} as Record<TrechoId, number>;
const REPOUSO = {} as Record<TrechoId, number>;
const TOTAL = TRECHOS.reduce((acc, tr) => {
  I[tr.id] = acc;
  REPOUSO[tr.id] = acc + tr.repouso;
  return acc + tr.u;
}, 0);

/* ── Utilidades de interpolação ──────────────────────────────────────── */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rampa = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const suave = (u: number) => u * u * (3 - 2 * u);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerpLog = (a: number, b: number, u: number) => Math.exp(lerp(Math.log(a), Math.log(b), u));

/* ── Câmera ──────────────────────────────────────────────────────────── */

type Parada = { t: number; m: number; c: Vec };

/* Abaixo desta largura (o `sm` do Tailwind) o cartão encosta na base da tela. */
const ESTREITO = 640;
const BASE_CARTAO = 88;
/* Até esta altura (a variante `baixa`: celular deitado, zoom alto) texto e cartão
 * não cabem um sobre o outro: o cartão vai para a direita. */
const BAIXA = 500;
const MARGEM_CARTAO_BAIXA = 40;

/* Onde texto e cartões param, em px de tela: a câmera se acomoda a eles. */
type Medidas = {
  estreito: boolean;
  baixa: boolean;
  larguraCartao: number;
  /* Abertura: borda direita do texto e começo dos rótulos do altímetro. */
  texto: number;
  altimetro: number;
  /* Fim do texto de cada parada e, em telas estreitas, topo dos cartões. */
  fimAbertura: number;
  fimBrasil: number;
  fimOeste: number;
  topoHortifruti: number;
  topoArgos: number;
};

/* Aproximação lenta da Terra enquanto o nome está na tela (t de 0 a 0,6). */
const ZOOM_TERRA = 1.12;

type Roteiro = {
  paradas: Parada[];
  /* Falso quando não sobra altura entre o texto e o cartão para os dois pontos. */
  rota: boolean;
};

function roteiro(vw: number, vh: number, med: Medidas): Roteiro {
  const vmax = Math.max(vw, vh);
  const vmin = Math.min(vw, vh);
  const retrato = vw < vh;
  /* m = metros Mercator por px de tela, para um quadro de `km` no lado maior. */
  const q = (km: number) => (km * 1000) / COS_FOCO / vmax;
  /* Centro da câmera que põe o ponto `v` em (x, y) da tela, na escala m. Duas
   * paradas com o mesmo ponto no mesmo lugar deixam o pino, e o cartão preso a
   * ele, imóveis durante o zoom: o pan da câmera é linear em m (ver `camera`). */
  const mira = (v: Vec, m: number, x: number, y: number): Vec => ({
    x: v.x - (x - vw / 2) * m,
    y: v.y + (y - vh / 2) * m,
  });

  /* Abertura. O disco não encosta no nome nem no altímetro: fica na faixa entre
   * os dois e encolhe para caber. Se a tela está em pé, ou a faixa é estreita
   * demais, nasce embaixo do texto, como um horizonte, para nada ser lido sobre
   * nuvem. As contas já usam o raio do fim da aproximação lenta. */
  const folga = Math.max(24, 0.025 * vw);
  const cabe = (med.altimetro - med.texto - 2 * folga) / (2 * ZOOM_TERRA);
  let raio = 0.4 * vmin;
  let cx = vw / 2;
  let cy = vh / 2;
  if (med.baixa) {
    /* O texto ocupa a altura toda: o disco passa da borda direita. */
    cx = med.texto + folga + ZOOM_TERRA * raio;
  } else if (retrato || cabe < 0.24 * vmin) {
    raio = 0.46 * vw;
    cy = clamp(med.fimAbertura + 0.03 * vh, 0.6 * vh, 0.86 * vh) + ZOOM_TERRA * raio;
  } else {
    raio = Math.min(raio, cabe);
    cx = Math.max(cx, med.texto + folga + ZOOM_TERRA * raio);
  }
  const mTerra = (TERRA_DIAMETRO_PX * TERRA.mpp) / (2 * raio);
  const disco: Vec = {
    x: (TERRA_CENTRO_DISCO.x - TERRA.foco.x) * TERRA.mpp,
    y: -(TERRA_CENTRO_DISCO.y - TERRA.foco.y) * TERRA.mpp,
  };

  /* Em telas baixas, os pinos ficam entre o texto e o cartão da direita. */
  const xBaixa = vw - med.larguraCartao - MARGEM_CARTAO_BAIXA - 48;

  /* Brasil: os dois pontos e a rota cabem na faixa livre entre o texto e o
   * cartão. BH fica parado enquanto a câmera ainda se aproxima um pouco. */
  const bh = relativo(LUGARES.bh);
  const lem = relativo(LUGARES.oeste);
  const yBh = med.estreito && !med.baixa ? med.topoHortifruti - 28 : 0.76 * vh;
  const yLem = retrato ? med.fimBrasil + (med.estreito ? 26 : 44) : 0.14 * vh;
  const enquadra = (lem.y - bh.y) / Math.max(yBh - yLem, 1);
  /* Além de ~6.000 km de quadro, o mosaico não cobre a tela. */
  const rota = !med.baixa && enquadra <= q(6000);
  const perto = rota ? Math.max(enquadra, q(2200)) : q(2600);
  const longe = perto * 1.15;
  const xBh = med.baixa ? xBaixa : retrato ? vw / 2 + (bh.x - lem.x) / (2 * perto) : 0.65 * vw;

  /* Oeste da Bahia, talhão e nuvens: um mergulho só, reto sobre o talhão. */
  const talhao = relativo(LUGARES.talhao);
  const xTalhao = med.baixa ? xBaixa : vw / 2;
  const yTalhao = med.baixa ? 0.62 * vh : med.estreito ? (med.fimOeste + med.topoArgos) / 2 : (retrato ? 0.56 : 0.5) * vh;
  const mergulho = [
    [I.oeste, 160],
    [I.oeste + 0.8, 125],
    [I.talhao + 0.05, 9],
    [I.talhao + 0.25, 7],
    [I.campo + 0.05, 2.2],
  ].map(([t, km]) => ({ t, m: q(km), c: mira(talhao, q(km), xTalhao, yTalhao) }));

  return {
    rota,
    paradas: [
      { t: 0, m: mTerra, c: mira(disco, mTerra, cx, cy) },
      { t: 0.6, m: mTerra / ZOOM_TERRA, c: mira(disco, mTerra / ZOOM_TERRA, cx, cy) },
      { t: I.brasil, m: longe, c: mira(bh, longe, xBh, yBh) },
      { t: I.brasil + 0.8, m: perto, c: mira(bh, perto, xBh, yBh) },
      ...mergulho,
    ],
  };
}

/* Faixa livre da abertura: onde termina o texto (nome, papel, botões) e onde
 * começam os rótulos do altímetro. */
function faixaDaAbertura(texto: HTMLElement | null, altimetro: HTMLElement | null, vw: number) {
  /* Borda do texto pelas linhas de fato (o h1 é um bloco de 38rem; o nome não). */
  let dir = 0;
  if (texto) {
    const linhas = document.createTreeWalker(texto, NodeFilter.SHOW_TEXT);
    const r = document.createRange();
    for (let n = linhas.nextNode(); n; n = linhas.nextNode()) {
      if (!n.textContent?.trim()) continue;
      r.selectNodeContents(n);
      for (const q of r.getClientRects()) dir = Math.max(dir, q.right);
    }
    /* Botões: a moldura passa do texto. */
    texto.querySelectorAll("a, button").forEach((a) => {
      dir = Math.max(dir, a.getBoundingClientRect().right);
    });
  }
  let esq = vw;
  altimetro?.querySelectorAll("a").forEach((a) => {
    const q = a.getBoundingClientRect();
    if (q.width > 1) esq = Math.min(esq, q.left);
  });
  return { texto: dir, altimetro: esq };
}

/* Fim do texto de um trecho quando ele está preso no alto da tela. Vem do
 * estilo, não da posição na página: vale em qualquer ponto da rolagem. */
function fimDoTexto(secao: HTMLElement | null): number {
  const bloco = secao?.firstElementChild;
  if (!(bloco instanceof HTMLElement)) return 0;
  return (parseFloat(getComputedStyle(bloco).top) || 0) + bloco.offsetHeight;
}

function camera(ps: Parada[], t: number): { m: number; c: Vec } {
  if (t <= ps[0].t) return ps[0];
  for (let i = 0; i < ps.length - 1; i++) {
    const a = ps[i];
    const b = ps[i + 1];
    if (t <= b.t) {
      const e = suave(rampa(t, a.t, b.t));
      const m = lerpLog(a.m, b.m, e);
      /* Pan proporcional ao zoom: ao aproximar, desloca cedo (ainda de longe);
       * ao afastar, desloca tarde. Mantém o alvo na tela durante o mergulho. */
      const w = Math.abs(a.m - b.m) < 1e-6 ? e : clamp((a.m - m) / (a.m - b.m));
      return { m, c: { x: lerp(a.c.x, b.c.x, w), y: lerp(a.c.y, b.c.y, w) } };
    }
  }
  return ps[ps.length - 1];
}

/* Parte opaca da máscara redonda dos mosaicos (`.camada-mosaico`, em globals.css). */
const MASCARA_OPACA = 0.72;
/* Acima desta ampliação um mosaico é só borrão. O seguinte, até 8 vezes mais
 * detalhado, já cobre a tela bem antes disso. */
const ESCALA_MAX = 16;
/* Cor média dos mosaicos do oeste da Bahia: fica no lugar deles até a imagem chegar. */
const CHAO = "#4f4c3a";

/* ── Fotos do chão ───────────────────────────────────────────────────── */

/* `claroAte`: fração da altura em que as nuvens claras acabam. Medida na foto: acima
 * dela a tinta tem mais contraste que o branco; abaixo (nuvem escura e campo), o branco. */
const DRONE = { src: "/descida/campo-drone.webp", w: 2880, h: 1920, claroAte: 0.42 };
/* A mesma foto que abre o case do AtlasLeaf; o celular recebe a cópia menor. */
const FOLHA = {
  src: "/casos/atlasleaf-folha-hd.webp",
  srcPequeno: "/descida/folha-1200.webp",
  w: 2400,
  h: 3200,
  /* Parte da foto que fica à vista quando a tela corta o resto. */
  paisagem: { x: 0.55, y: 0.42 },
  retrato: { x: 0.75, y: 0.45 },
};

/* ── Cartões ancorados ───────────────────────────────────────────────── */

type Ancora =
  | { tipo: "geo"; v: Vec }
  /* Frações da largura e da altura da foto. */
  | { tipo: "drone" | "folha"; x: number; y: number };

type Cartao = {
  slug: string;
  /* Parada cujo texto divide a tela com o cartão. */
  trecho: TrechoId;
  de: number;
  ate: number;
  ancora: Ancora;
  /* Em telas largas: ao lado do pino ou no canto de baixo, sob o texto. */
  lado: "dir" | "esq" | "canto";
  /* Mostra o resultado medido no próprio cartão. */
  metrica?: boolean;
  /* Rodapé com os outros projetos do lugar, que não têm parada própria. */
  vizinhos?: Record<Idioma, string>;
};

/* Um cartão por parada. O do cliente real vem primeiro. */
const CARTOES: Cartao[] = [
  {
    slug: "hortifruti-santa-luzia",
    trecho: "brasil",
    de: I.brasil - 0.1,
    ate: I.oeste - 0.3,
    ancora: { tipo: "geo", v: relativo(LUGARES.bh) },
    lado: "esq",
    metrica: true,
    vizinhos: { pt: "Também em Belo Horizonte", en: "Also in Belo Horizonte" },
  },
  /* Preso ao talhão, atravessa a parada e o mergulho até ele. */
  {
    slug: "argos-ndvi",
    trecho: "oeste",
    de: I.oeste - 0.1,
    ate: I.talhao + 0.35,
    ancora: { tipo: "geo", v: relativo(LUGARES.talhao) },
    lado: "dir",
    vizinhos: { pt: "Também no oeste da Bahia", en: "Also in western Bahia" },
  },
  /* Ponto sobre a estrada de terra da foto de drone. */
  {
    slug: "rodagem",
    trecho: "campo",
    de: I.campo + 0.55,
    ate: I.folha,
    ancora: { tipo: "drone", x: 0.701, y: 0.726 },
    lado: "esq",
  },
  {
    slug: "atlasleaf",
    trecho: "folha",
    de: I.folha + 0.1,
    ate: I.escuro - 0.2,
    ancora: { tipo: "folha", x: 0.47, y: 0.38 },
    lado: "canto",
  },
];
const TEM_CARTAO = new Set(CARTOES.map((c) => c.slug));

function projeto(slug: string, idioma: Idioma) {
  const p = conteudo[idioma].projetos.find((x) => x.slug === slug);
  if (!p) throw new Error(`projeto ausente: ${slug}`);
  return p;
}

/* ── Margens: crédito e leitura do quadro ────────────────────────────── */

function creditoDe(t: number, curto: boolean, idioma: Idioma): string {
  const en = idioma === "en";
  if (t < I.atmosfera + 0.15)
    return curto ? (en ? "NASA EPIC · 2021-12-28" : "NASA EPIC · 28/12/2021") : en ? "NASA EPIC / DSCOVR · 28 Dec 2021" : TERRA.credito;
  if (t < I.campo + 0.05)
    return curto
      ? "Sentinel-2 · EOX · CC BY 4.0"
      : en
        ? "Sentinel-2 cloudless 2016 · EOX (modified Copernicus data) · CC BY 4.0"
        : MOSAICOS[0].credito;
  if (t < I.folha + 0.12)
    return curto
      ? en
        ? "Photo: Rafael Moura, 2021"
        : "Foto: Rafael Moura, 2021"
      : en
        ? "Drone photo: Rafael Moura · western Bahia, Dec 2021"
        : "Foto de drone: Rafael Moura · oeste da Bahia, dez 2021";
  return curto
    ? en
      ? "Photo: Rafael Moura, upscaled with\u00a0AI"
      : "Foto: Rafael Moura, ampliada com\u00a0IA"
    : en
      ? "Photo: Rafael Moura, upscaled with\u00a0AI\u00a0· soybean leaf, western Bahia"
      : "Foto: Rafael Moura, ampliada com\u00a0IA\u00a0· folha de soja, oeste da Bahia";
}

function leituraDe(t: number, mSolo: number, vw: number, idioma: Idioma): string {
  const en = idioma === "en";
  if (t < I.campo + 0.05) {
    const km = (mSolo * vw) / 1000;
    const arred = km >= 100 ? Math.round(km / 10) * 10 : Number(km.toFixed(km < 10 ? 1 : 0));
    return en ? `frame ≈ ${arred.toLocaleString("en-US")} km` : `quadro ≈ ${arred.toLocaleString("pt-BR")} km`;
  }
  if (t < I.folha) return en ? "oblique view · no uniform scale" : "vista oblíqua · sem escala uniforme";
  return "≈ 10 cm";
}

/* ── Componente ──────────────────────────────────────────────────────── */

export function Descida({ idioma = "pt" }: { idioma?: Idioma }) {
  const en = idioma === "en";
  const { perfil, cv } = dados(idioma);
  const local = en ? "en-US" : "pt-BR";
  const raiz = useRef<HTMLDivElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const satelite = useRef<HTMLDivElement>(null);
  const camadas = useRef<(HTMLImageElement | null)[]>([]);
  const veu = useRef<HTMLDivElement>(null);
  const drone = useRef<HTMLImageElement>(null);
  const folha = useRef<HTMLDivElement>(null);
  const fotoFolha = useRef<HTMLImageElement>(null);
  const escuro = useRef<HTMLDivElement>(null);
  const sobre = useRef<SVGSVGElement>(null);
  const veloTexto = useRef<HTMLDivElement>(null);
  const veloBase = useRef<HTMLDivElement>(null);
  const cartoes = useRef<(HTMLElement | null)[]>([]);
  const marca = useRef<HTMLAnchorElement>(null);
  const marcador = useRef<HTMLSpanElement>(null);
  const altimetro = useRef<HTMLElement>(null);
  const rodape = useRef<HTMLElement>(null);
  const regua = useRef<SVGSVGElement>(null);
  const leitura = useRef<HTMLSpanElement>(null);
  const coord = useRef<HTMLSpanElement>(null);
  const credito = useRef<HTMLSpanElement>(null);
  const textos = useRef<(HTMLDivElement | null)[]>([]);

  /* Ao abrir a home (voltando de um case, ou por /#indice), o navegador vai direto ao
   * ponto. Sem isto, a rolagem suave do CSS animaria oito telas de descida até lá. */
  useLayoutEffect(() => {
    const { style } = document.documentElement;
    style.scrollBehavior = "auto";
    const libera = window.setTimeout(() => {
      style.scrollBehavior = "";
    }, 400);
    return () => {
      window.clearTimeout(libera);
      style.scrollBehavior = "";
    };
  }, []);

  useEffect(() => {
    const el = raiz.current;
    const tablado = palco.current;
    if (!el || !tablado) return;
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)");
    const todas: Camada[] = [TERRA, ...MOSAICOS];
    let vw = 0;
    let vh = 0;
    let hPalco = 0;
    let estreito = false;
    let baixa = false;
    let ps: Parada[] = [];
    let rota = true;
    let aberturaCabe = true;
    let cartaoCabe = CARTOES.map(() => true);
    const estacoes = Array.from(altimetro.current?.querySelectorAll("li") ?? []);
    const posCartao = CARTOES.map(() => ({ x: NaN, y: NaN }));
    let pedido = 0;
    let ultimoCredito = "";
    let vivo = true;

    /* Cada imagem é decodificada até duas cenas antes de aparecer, e só a que já está
     * pronta pode esconder as de trás: numa descida rápida, melhor ver o mosaico
     * anterior borrado do que um quadro preto. */
    const pedidas = new Set<HTMLImageElement>();
    const prontas = new Set<HTMLImageElement>();
    const preparar = (img: HTMLImageElement | null) => {
      if (!img || pedidas.has(img)) return;
      pedidas.add(img);
      img.decode().then(
        () => {
          prontas.add(img);
          if (vivo) agendar();
        },
        /* Falhou o download: as de trás continuam à vista. */
        () => {},
      );
    };

    const medir = () => {
      vw = tablado.clientWidth;
      /* 1 unidade = 100svh, medida no próprio contêiner: window.innerHeight muda
       * quando as barras do navegador somem no celular e descolaria a câmera do
       * texto. O palco tem 100lvh, para a imagem cobrir a tela sem as barras. */
      vh = el.offsetHeight / TOTAL;
      hPalco = tablado.offsetHeight;
      estreito = window.innerWidth < ESTREITO;
      baixa = window.innerHeight <= BAIXA;
      const texto = (id: TrechoId) => textos.current[TRECHOS.findIndex((tr) => tr.id === id)];
      const fim = (id: TrechoId) => fimDoTexto(texto(id));
      const topo = (slug: string) => vh - BASE_CARTAO - (cartoes.current[CARTOES.findIndex((c) => c.slug === slug)]?.offsetHeight ?? 0);
      const larguraCartao = cartoes.current[0]?.offsetWidth ?? 0;

      /* O texto fica preso no lugar até sumir, em vez de subir por trás do menu.
       * Se não cabe na tela, rola junto com a página, para dar para ler até o fim. */
      TEM_TEXTO.forEach((id) => {
        const caixa = texto(id);
        if (caixa) caixa.style.height = fim(id) <= vh - 56 ? "calc(100% + 75svh)" : "";
      });
      aberturaCabe = fim("terra") <= vh - 56;
      /* Sem espaço para o texto e o cartão, fica o texto: todo projeto está no índice. */
      cartaoCabe = CARTOES.map((cfg) => {
        const bloco = texto(cfg.trecho)?.firstElementChild;
        if (baixa) return bloco instanceof HTMLElement && vw - larguraCartao - MARGEM_CARTAO_BAIXA >= bloco.offsetWidth;
        return !estreito || topo(cfg.slug) >= fim(cfg.trecho) + 8;
      });

      ({ paradas: ps, rota } = roteiro(vw, vh, {
        estreito,
        baixa,
        larguraCartao,
        ...faixaDaAbertura(textos.current[0], altimetro.current, vw),
        fimAbertura: fim("terra"),
        fimBrasil: fim("brasil"),
        fimOeste: fim("oeste"),
        topoHortifruti: topo("hortifruti-santa-luzia"),
        topoArgos: topo("argos-ndvi"),
      }));
    };

    const quadro = () => {
      pedido = 0;
      const topo = el.getBoundingClientRect().top;
      const tReal = clamp(-topo / vh, 0, TOTAL - 1);
      let t = tReal;
      if (reduz.matches) {
        /* Sem movimento contínuo: a câmera salta para o repouso de cada trecho,
         * no intervalo entre um texto sair e o próximo entrar. */
        const atual = [...TRECHOS].reverse().find((x) => tReal >= I[x.id] - 0.2) ?? TRECHOS[0];
        t = REPOUSO[atual.id];
      }

      const { m, c } = camera(ps, t);
      const vmax = Math.max(vw, vh);

      /* Satélite e Terra, da camada mais próxima para a mais distante. A que já está
       * coberta some e para de crescer: seguindo o zoom, passaria de centenas de vezes
       * o tamanho, e o navegador trava por segundos ao refazer os azulejos dela e da
       * máscara. Fica transparente, e não fora da página, para voltar na subida sem
       * precisar decodificar a imagem de novo. */
      let coberta = t >= I.campo + 0.2;
      let emCena = coberta ? todas.length : 0;
      let terraVisivel = true;
      for (let i = todas.length - 1; i >= 0; i--) {
        const cam = todas[i];
        const img = camadas.current[i];
        if (!img) continue;
        const k = cam.mpp / m;
        const cobre = (cam.lado * cam.mpp) / vmax;
        const op = coberta || k > ESCALA_MAX ? 0 : i > 0 ? clamp((cobre * 1.7 - m) / (cobre * 0.7)) : 1;
        img.style.opacity = String(op);
        if (i === 0) terraVisivel = op > 0;
        if (op <= 0) continue;
        emCena = Math.max(emCena, i);
        const x0 = vw / 2 + (-cam.foco.x * cam.mpp - c.x) / m;
        const y0 = vh / 2 + (-cam.foco.y * cam.mpp + c.y) / m;
        img.style.transform = `translate3d(${x0}px, ${y0}px, 0) scale(${k})`;
        /* Cobre as de trás quando o canto mais distante da tela cai, com folga, na
         * parte opaca da máscara. */
        const raio = (cam.lado * k) / 2;
        const canto = Math.hypot(
          Math.max(Math.abs(x0 + raio), Math.abs(vw - x0 - raio)),
          Math.max(Math.abs(y0 + raio), Math.abs(hPalco - y0 - raio)),
        );
        coberta = prontas.has(img) && op >= 1 && canto * 1.5 <= raio * MASCARA_OPACA;
      }
      if (t > 0) [...camadas.current, drone.current, fotoFolha.current].slice(emCena, emCena + 3).forEach(preparar);

      const nevoa = rampa(t, I.talhao + 0.15, I.campo + 0.05);
      if (satelite.current) {
        satelite.current.style.opacity = String(1 - rampa(t, I.campo, I.campo + 0.2));
        satelite.current.style.backgroundColor = terraVisivel ? "" : CHAO;
        satelite.current.style.filter = nevoa > 0 ? `blur(${(nevoa * 10).toFixed(1)}px)` : "";
      }

      /* Atmosfera: céu sem chão entre a Terra e o Brasil, no meio do mergulho. */
      const queda = rampa(t, 0.6, I.brasil);
      const atm = 0.95 * Math.min(rampa(queda, 0.35, 0.65), 1 - rampa(queda, 0.8, 1));
      if (veu.current) veu.current.style.opacity = String(atm);

      /* Foto de drone: entra como nuvem (topo ampliado), afasta e inclina para o chão. */
      const nuvem = rampa(t, I.campo - 0.2, I.campo + 0.05);
      const afasta = suave(rampa(t, I.campo + 0.05, I.campo + 0.45));
      const desce = suave(rampa(t, I.campo + 0.45, I.campo + 0.85));
      const mergulho = suave(rampa(t, I.folha - 0.2, I.folha + 0.25));
      const s = lerpLog(lerpLog(2.6, 1.12, afasta), 3.4, mergulho);
      const base = Math.max(vw / DRONE.w, hPalco / DRONE.h);
      const W = DRONE.w * base * s;
      const H = DRONE.h * base * s;
      const fx = vw < vh ? 0.66 : 0.5;
      const X0 = clamp(vw / 2 - fx * W, vw - W, 0);
      const Y0 = -(H - hPalco) * (desce * 0.35 + mergulho * 0.65);
      if (drone.current) {
        /* Depois que a folha cobre a foto, não há por que desfocar o que ninguém vê. */
        drone.current.style.opacity = t > I.folha + 0.3 ? "0" : String(nuvem);
        drone.current.style.transform = `translate3d(${X0}px, ${Y0}px, 0)`;
        drone.current.style.width = `${W}px`;
        drone.current.style.height = `${H}px`;
        drone.current.style.filter = mergulho > 0 ? `blur(${(mergulho * 6).toFixed(1)}px) brightness(${1 - mergulho * 0.35})` : "";
      }

      /* Folha: cobre a tela e segue se aproximando devagar, como a câmera. */
      const kFolha = Math.max(vw / FOLHA.w, hPalco / FOLHA.h) * lerp(1, 1.08, rampa(t, I.folha, I.escuro));
      const vista = vw < vh ? FOLHA.retrato : FOLHA.paisagem;
      const xFolha = (vw - FOLHA.w * kFolha) * vista.x;
      const yFolha = (hPalco - FOLHA.h * kFolha) * vista.y;
      if (folha.current) {
        folha.current.style.opacity = String(rampa(t, I.folha - 0.02, I.folha + 0.25));
        /* Escondida até a descida começar: é o que faz `loading="lazy"` esperar. */
        if (t > 0.2) folha.current.style.display = "block";
      }
      if (fotoFolha.current) fotoFolha.current.style.transform = `translate3d(${xFolha}px, ${yFolha}px, 0) scale(${kFolha})`;

      /* Fim: tudo escurece até o preto do espaço, onde ficam todos os projetos. */
      const apaga = rampa(tReal, I.escuro - 0.4, I.escuro - 0.04);
      if (escuro.current) escuro.current.style.opacity = String(apaga);

      /* Véu de leitura no canto do texto: some sobre as nuvens claras. */
      const claro = Math.min(rampa(t, I.campo - 0.15, I.campo + 0.05), 1 - rampa(t, I.folha - 0.1, I.folha + 0.15));
      if (veloTexto.current) veloTexto.current.style.opacity = String((1 - atm) * (1 - claro) * (1 - apaga));
      /* Até que altura da tela a cena é clara: o céu cobre tudo; na foto de drone, as
       * nuvens acabam no horizonte, que sobe com a câmera. Quem está acima do corte
       * escreve em tinta; quem está abaixo, em branco. */
      const corte = atm > 0.5 ? Infinity : claro > 0.5 ? Y0 + DRONE.claroAte * H : -Infinity;
      const cor = (y: number) => (y < corte ? "var(--ink)" : "var(--paper-hi)");
      const yBase = vh - 24;
      if (veloBase.current) veloBase.current.style.opacity = String(1 - Math.max(atm, claro * rampa(corte, vh - 60, yBase)));
      tablado.style.setProperty("--margem", cor(32));
      tablado.style.setProperty("--margem-base", cor(yBase));
      tablado.style.setProperty("--halo", yBase < corte ? "none" : "0 0 4px rgb(2 3 4 / 0.55), 0 1px 6px rgb(2 3 4 / 0.45)");
      /* O altímetro vai de 26 a 74% da tela. */
      const yEstacao = (pos: number) => (0.26 + (0.48 * pos) / (ESTACOES.length - 1)) * vh;
      estacoes.forEach((li, i) => li.toggleAttribute("data-claro", yEstacao(i) < corte));
      /* O nome já está grande na abertura; a marca no canto aparece depois. */
      if (marca.current) {
        marca.current.style.opacity = String(rampa(tReal, 0.45, 0.75));
        marca.current.toggleAttribute("inert", tReal < 0.6);
      }

      /* Sobreposição cartográfica: rota, rótulos e linhas de chamada. */
      const tela = (v: Vec) => ({ x: vw / 2 + (v.x - c.x) / m, y: vh / 2 - (v.y - c.y) / m });
      const pinoSvg = (p: Vec) =>
        `<circle cx="${p.x}" cy="${p.y}" r="5.5" fill="var(--paper-hi)" stroke="var(--ink)" stroke-width="1.5"/>`;
      const partes: string[] = [];
      const opBrasil = Math.min(rampa(t, I.brasil - 0.08, I.brasil + 0.08), 1 - rampa(t, I.brasil + 0.85, I.oeste - 0.15));
      if (opBrasil > 0) {
        const a = tela(relativo(LUGARES.oeste));
        const b = tela(relativo(LUGARES.bh));
        /* À direita do pino, longe do título; onde não há largura, à esquerda. */
        const aEsquerda = estreito || baixa;
        const nome = (p: Vec, rotulo: string) =>
          `<text x="${p.x + (aEsquerda ? -14 : 14)}" y="${p.y + 5}" text-anchor="${aEsquerda ? "end" : "start"}" class="rotulo-mapa rotulo-regiao">${rotulo}</text>`;
        partes.push(`<g opacity="${opBrasil.toFixed(3)}">`);
        if (rota) {
          partes.push(
            `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="var(--road)" stroke-width="2.5" stroke-dasharray="12 7"/>`,
            /* No celular só cabem a distância (o título já diz "em linha reta") e o
             * nome da região, que é como o texto chama o lugar. */
            `<text x="${(a.x + b.x) / 2 + 14}" y="${(a.y + b.y) / 2 + 5}" class="rotulo-mapa">${KM_ROTA} km${aEsquerda ? "" : en ? " in a straight line" : " em linha reta"}</text>`,
            pinoSvg(a),
            nome(a, aEsquerda ? (en ? "Western Bahia" : "Oeste da Bahia") : "Luís Eduardo Magalhães"),
          );
        }
        partes.push(nome(b, "Belo Horizonte"), `</g>`);
      }

      CARTOES.forEach((cfg, i) => {
        const card = cartoes.current[i];
        if (!card) return;
        const op = cartaoCabe[i] ? Math.min(rampa(tReal, cfg.de, cfg.de + 0.15), 1 - rampa(tReal, cfg.ate - 0.15, cfg.ate)) : 0;
        card.style.opacity = String(op);
        card.toggleAttribute("inert", op < 0.5);
        card.style.visibility = op <= 0 ? "hidden" : "visible";
        if (op <= 0) {
          posCartao[i].x = NaN;
          return;
        }
        const { ancora } = cfg;
        const pino =
          ancora.tipo === "geo"
            ? tela(ancora.v)
            : ancora.tipo === "drone"
              ? { x: X0 + ancora.x * W, y: Y0 + ancora.y * H }
              : { x: xFolha + ancora.x * FOLHA.w * kFolha, y: yFolha + ancora.y * FOLHA.h * kFolha };
        const cw = card.offsetWidth;
        const ch = card.offsetHeight;
        let alvo: Vec;
        if (baixa) {
          alvo = { x: vw - cw - MARGEM_CARTAO_BAIXA, y: Math.max(48, (vh - ch) / 2) };
        } else if (estreito || cfg.lado === "canto") {
          alvo = { x: estreito ? 16 : 32, y: vh - ch - BASE_CARTAO };
        } else {
          const folga = 56;
          let x = cfg.lado === "dir" ? pino.x + folga : pino.x - folga - cw;
          if (x + cw > vw - 170) x = pino.x - folga - cw;
          if (x < 24) x = pino.x + folga;
          alvo = { x, y: clamp(pino.y - ch * 0.35, vh * 0.42, vh - ch - 72) };
        }
        const pos = posCartao[i];
        if (Number.isNaN(pos.x) || reduz.matches) {
          pos.x = alvo.x;
          pos.y = alvo.y;
        } else {
          /* Inércia leve: o cartão flutua acima do chão e chega um pouco depois. */
          pos.x += (alvo.x - pos.x) * 0.16;
          pos.y += (alvo.y - pos.y) * 0.16;
          if (Math.abs(alvo.x - pos.x) + Math.abs(alvo.y - pos.y) > 0.5 && !pedido) pedido = requestAnimationFrame(quadro);
        }
        card.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
        /* Linha de chamada até o ponto do cartão mais próximo do pino. */
        const bordaX = clamp(pino.x, pos.x, pos.x + cw);
        const bordaY = clamp(pino.y, pos.y, pos.y + ch);
        partes.push(
          `<g opacity="${op.toFixed(3)}">`,
          `<line x1="${pino.x}" y1="${pino.y}" x2="${bordaX}" y2="${bordaY}" stroke="var(--paper-hi)" stroke-width="1.25"/>`,
          pinoSvg(pino),
          `</g>`,
        );
      });

      /* Graticulado nas bordas, só enquanto a vista é um mapa. A foto da Terra é
       * uma esfera: ali a conta de Mercator daria coordenadas erradas. */
      const mapa = t > I.brasil - 0.15;
      const opGrade = (1 - rampa(t, I.talhao + 0.15, I.campo)) * (1 - atm);
      if (opGrade > 0 && mapa) {
        const no = absoluto({ x: c.x - (vw / 2) * m, y: c.y + (vh / 2) * m });
        const se = absoluto({ x: c.x + (vw / 2) * m, y: c.y - (vh / 2) * m });
        const span = se.lon - no.lon;
        const passo = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10].find((p) => span / p <= 7) ?? 10;
        const casas = passo < 0.1 ? 2 : passo < 1 ? 1 : 0;
        partes.push(`<g opacity="${(opGrade * 0.9).toFixed(3)}" class="graticulado">`);
        for (let lon = Math.ceil(no.lon / passo) * passo; lon < se.lon; lon += passo) {
          const x = tela(relativo({ lat: FOCO.lat, lon })).x;
          if (x < 240 || x > vw - 400) continue;
          partes.push(`<line x1="${x}" y1="0" x2="${x}" y2="10"/><text x="${x + 5}" y="22">${formatarCoord(lon, "lon", casas, local)}</text>`);
        }
        for (let lat = Math.ceil(se.lat / passo) * passo; lat < no.lat; lat += passo) {
          const y = tela(relativo({ lat, lon: FOCO.lon })).y;
          if (estreito || y < vh * 0.66 || y > vh - 90) continue;
          partes.push(`<line x1="0" y1="${y}" x2="10" y2="${y}"/><text x="14" y="${y + 4}">${formatarCoord(lat, "lat", casas, local)}</text>`);
        }
        partes.push(`</g>`);
      }
      if (sobre.current) sobre.current.innerHTML = partes.join("");

      /* Escala gráfica, coordenada do centro e leitura do quadro. */
      const mSolo = m * COS_FOCO;
      const vistaDeCima = t < I.campo + 0.05;
      if (regua.current) {
        if (vistaDeCima) {
          const { px, rotulo } = escalaGrafica(mSolo, estreito ? 90 : 140, local);
          regua.current.style.display = "";
          regua.current.innerHTML =
            `<rect x="0" y="6" width="${px}" height="5" fill="var(--paper-hi)" stroke="var(--ink)" stroke-width="1"/>` +
            `<rect x="0" y="6" width="${px / 2}" height="5" fill="var(--ink)"/>` +
            `<text x="${px + 8}" y="12" class="rotulo-regua">${rotulo}</text>`;
        } else {
          regua.current.style.display = "none";
        }
      }
      if (coord.current) {
        const ll = absoluto(c);
        coord.current.textContent = mapa && vistaDeCima ? `${formatarCoord(ll.lat, "lat", 2, local)} · ${formatarCoord(ll.lon, "lon", 2, local)}` : "";
      }
      if (leitura.current) leitura.current.textContent = apaga > 0.5 ? "" : leituraDe(t, mSolo, vw, idioma);
      const cred = apaga > 0.5 ? "" : creditoDe(t, estreito, idioma);
      if (credito.current && cred !== ultimoCredito) {
        credito.current.textContent = cred;
        ultimoCredito = cred;
      }

      /* Um título por vez: cada texto some antes de o próximo chegar. */
      TRECHOS.forEach((tr, i) => {
        const caixa = textos.current[i];
        if (!caixa) return;
        const ini = I[tr.id];
        const fim = ini + tr.u;
        const entra = i === 0 ? 1 : rampa(tReal, ini - 0.15, ini + 0.05);
        const sai = 1 - rampa(tReal, fim - 0.5, fim - 0.25);
        const op = Math.min(entra, sai);
        caixa.style.opacity = String(op);
        /* Fora de cena, sai do ponteiro e do teclado, mas segue legível para leitor de tela. */
        const oculto = op < 0.4;
        if (caixa.hasAttribute("data-oculto") !== oculto) {
          caixa.toggleAttribute("data-oculto", oculto);
          caixa.querySelectorAll("a, button").forEach((e) => e.toggleAttribute("inert", oculto));
        }
      });

      /* As margens da cena apagam com ela; na abertura, se o texto ocupa a tela
       * toda, a régua e o crédito esperam ele passar. */
      if (altimetro.current) {
        altimetro.current.style.opacity = String(1 - apaga);
        altimetro.current.toggleAttribute("inert", apaga > 0.5);
      }
      if (rodape.current) rodape.current.style.opacity = aberturaCabe || tReal > 0.6 ? "1" : "0";

      /* Altímetro: anda sem saltos entre o repouso de uma estação e o da próxima. */
      if (marcador.current) {
        let pos = 0;
        ESTACOES.forEach((tr, i) => {
          if (tReal < REPOUSO[tr.id]) return;
          const prox = ESTACOES[i + 1];
          pos = prox ? i + rampa(tReal, REPOUSO[tr.id], REPOUSO[prox.id]) : i;
        });
        marcador.current.style.top = `${(pos / (ESTACOES.length - 1)) * 100}%`;
        marcador.current.toggleAttribute("data-claro", yEstacao(pos) < corte);
      }
    };

    const agendar = () => {
      if (!pedido) pedido = requestAnimationFrame(quadro);
    };
    const aoRedimensionar = () => {
      medir();
      agendar();
    };
    medir();
    /* ?t=N abre a descida no ponto N (em telas de 100svh). Útil para revisão. */
    const tInicial = Number(new URLSearchParams(window.location.search).get("t"));
    if (tInicial > 0) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + tInicial * vh);
    quadro();
    /* A largura do nome muda quando a fonte da marca termina de carregar. */
    document.fonts?.ready.then(() => {
      if (vivo) aoRedimensionar();
    });
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", aoRedimensionar);
    reduz.addEventListener("change", agendar);
    return () => {
      vivo = false;
      cancelAnimationFrame(pedido);
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", aoRedimensionar);
      reduz.removeEventListener("change", agendar);
    };
  }, [en, idioma, local]);

  const todas: Camada[] = [TERRA, ...MOSAICOS];
  const linkMargem = "underline decoration-1 underline-offset-4";

  return (
    <>
      <main id="conteudo" className="descida bg-black">
        <div ref={raiz} className="relative" style={{ height: `${TOTAL * 100}svh` }}>
          {/* Palco fixo: a câmera. Decorativo para leitores de tela, exceto cartões e margens. */}
          <div
            ref={palco}
            className="sticky top-0 -mb-[100lvh] h-lvh overflow-hidden bg-black [--margem-base:var(--paper-hi)] [--margem:var(--paper-hi)]"
          >
            <div ref={satelite} className="absolute inset-0" aria-hidden="true">
              {todas.map((cam, i) => (
                <img
                  key={cam.id}
                  ref={(n) => {
                    camadas.current[i] = n;
                  }}
                  src={cam.src}
                  srcSet={cam.srcPequeno ? `${cam.srcPequeno} 2048w, ${cam.src} 4096w` : undefined}
                  sizes={cam.srcPequeno ? "(max-width: 1024px) 640px, 4096px" : undefined}
                  alt=""
                  width={cam.lado}
                  height={cam.lado}
                  decoding="async"
                  fetchPriority={i === 0 ? "high" : "low"}
                  /* Transparente até a câmera pôr no lugar: no tamanho original, a Terra cobriria o texto. */
                  className={`absolute top-0 left-0 max-w-none origin-top-left opacity-0 will-change-transform ${i > 0 ? "camada-mosaico" : ""}`}
                  style={{ width: cam.lado, height: cam.lado }}
                />
              ))}
            </div>
            <div ref={veu} className="veu-atmosfera absolute inset-0 opacity-0" aria-hidden="true" />
            <img
              ref={drone}
              src={DRONE.src}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="absolute top-0 left-0 max-w-none opacity-0 will-change-transform"
            />
            <div ref={folha} className="absolute inset-0 opacity-0" style={{ display: "none" }} aria-hidden="true">
              <img
                ref={fotoFolha}
                src={FOLHA.src}
                srcSet={`${FOLHA.srcPequeno} 1200w, ${FOLHA.src} 2400w`}
                sizes="(max-width: 640px) 400px, max(100vw, 75vh)"
                alt=""
                width={FOLHA.w}
                height={FOLHA.h}
                loading="lazy"
                decoding="async"
                className="absolute top-0 left-0 max-w-none origin-top-left will-change-transform"
                style={{ width: FOLHA.w, height: FOLHA.h }}
              />
              {/* A folha é clara: escurece sob o texto (à esquerda; no celular, em cima) e sob o altímetro. */}
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,3,4,0.5),transparent_55%)] max-sm:bg-[linear-gradient(180deg,rgba(2,3,4,0.45),rgba(2,3,4,0.32)_26%,transparent_44%)]" />
              <div className="absolute inset-y-0 right-0 w-72 bg-[linear-gradient(270deg,rgba(2,3,4,0.7),rgba(2,3,4,0.4)_50%,transparent)] max-sm:w-16" />
            </div>

            <div
              ref={veloTexto}
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(2,3,4,0.5)_0%,rgba(2,3,4,0.18)_42%,transparent_62%)]"
              aria-hidden="true"
            />
            {/* Base escura para a régua e o crédito sobre a imagem. */}
            <div
              ref={veloBase}
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[calc(100lvh-100svh+9rem)] bg-[linear-gradient(0deg,rgba(2,3,4,0.7),transparent)]"
              aria-hidden="true"
            />
            <svg ref={sobre} className="sobreposicao pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />

            {CARTOES.map((cfg, i) => (
              <article
                key={cfg.slug}
                ref={(n) => {
                  cartoes.current[i] = n;
                }}
                className="cartao-descida absolute top-0 left-0 w-[min(19rem,calc(100vw-2rem))] opacity-0 will-change-transform"
                style={{ visibility: "hidden" }}
              >
                <CartaoProjeto cfg={cfg} idioma={idioma} />
              </article>
            ))}

            <div ref={escuro} className="pointer-events-none absolute inset-0 bg-black opacity-0" aria-hidden="true" />

            {/* Margens da folha */}
            <header className="absolute inset-x-0 top-0 flex items-start justify-between gap-4 px-4 pt-4 text-(--margem) transition-colors duration-300 sm:px-8 sm:pt-6">
              <Link
                ref={marca}
                href={caminhoDaHome(idioma)}
                onClick={(e) => {
                  /* Já estamos na home: o nome sobe de volta à órbita em vez de
                   * renavegar para a mesma rota. Ctrl/⌘ e botão do meio continuam
                   * abrindo em nova aba. */
                  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  /* Tira #indice, #contato ou ?t= da URL, para recarregar também no começo. */
                  window.history.replaceState(null, "", caminhoDaHome(idioma));
                  /* Sem `behavior`: vale o scroll-behavior do CSS (suave, ou instantâneo
                   * com prefers-reduced-motion). */
                  window.scrollTo(0, 0);
                }}
                className="-m-3 p-3 text-sm font-semibold tracking-[0.14em] whitespace-nowrap uppercase opacity-0 [font-stretch:112%]">
                {perfil.nomeCurto}
              </Link>
              <nav aria-label={en ? "Shortcuts" : "Atalhos"} className="flex gap-3.5 text-sm font-medium sm:gap-5">
                <a href={cv.href} className={linkMargem}>
                  {en ? "Résumé" : "Currículo"}
                </a>
                <a href="#indice" className={linkMargem}>
                  {en ? "Projects" : "Projetos"}
                </a>
                {/* No celular não cabem ao lado da marca; os dois vêm depois do índice. */}
                <a href="#sobre" className={`${linkMargem} max-sm:hidden`}>
                  {en ? "About" : "Sobre"}
                </a>
                <a href="#contato" className={`${linkMargem} max-sm:hidden`}>
                  {en ? "Contact" : "Contato"}
                </a>
                <Link
                  href={caminhoDaHome(en ? "pt" : "en")}
                  hrefLang={en ? "pt-BR" : "en"}
                  lang={en ? "pt-BR" : "en"}
                  aria-label={en ? "PT, ler em português" : "EN, read in English"}
                  className={linkMargem}
                >
                  {en ? "PT" : "EN"}
                </Link>
              </nav>
            </header>

            <nav
              ref={altimetro}
              aria-label={en ? "Altimeter" : "Altímetro"}
              className="altimetro absolute top-[50svh] right-3 h-[48svh] -translate-y-1/2 sm:right-6"
            >
              <ol className="relative h-full w-36 max-sm:w-6">
                {ESTACOES.map((tr, i) => (
                  <li
                    key={tr.id}
                    /* gap-5: o marcador (9px, a 14px da borda) passa no vão entre o
                     * rótulo e o traço, sem cobrir a última letra. */
                    className="absolute right-0 flex -translate-y-1/2 items-center justify-end gap-5"
                    style={{ top: `${(i / (ESTACOES.length - 1)) * 100}%` }}
                  >
                    <a href={`#${tr.id}`} className="text-3xs font-medium hover:underline max-sm:sr-only baixa:sr-only">
                      {nomeTrecho(tr, idioma)}
                    </a>
                    <span className="block h-px w-3 bg-current opacity-80" aria-hidden="true" />
                  </li>
                ))}
                <span ref={marcador} className="marcador absolute right-0 h-0 w-0 -translate-y-1/2" aria-hidden="true">
                  <span className="absolute top-[-6px] right-[14px] block h-0 w-0 border-y-[6px] border-l-[9px] border-y-transparent border-l-current" />
                </span>
              </ol>
            </nav>

            <footer
              ref={rodape}
              className="absolute inset-x-0 bottom-[calc(100lvh-100svh)] flex items-end justify-between gap-6 px-4 pb-4 text-(--margem-base) transition-[color,opacity] duration-300 sm:px-8 sm:pb-5"
            >
              <div className="flex flex-col gap-1">
                <svg ref={regua} height="16" className="w-55 overflow-visible max-sm:w-36" aria-hidden="true" />
                <span className="flex flex-wrap gap-x-3 text-3xs tabular-nums">
                  <span ref={leitura} />
                  <span ref={coord} className="max-sm:hidden" />
                </span>
              </div>
              <span ref={credito} className="max-w-[22rem] text-right text-3xs leading-snug text-balance" />
            </footer>
          </div>

          {/* Texto: rola por cima do palco e fica preso enquanto a câmera repousa. */}
          {TRECHOS.map((tr, i) => (
            <section
              key={tr.id}
              aria-labelledby={TEM_TEXTO.has(tr.id) ? `${tr.id}-titulo` : undefined}
              aria-hidden={TEM_TEXTO.has(tr.id) ? undefined : true}
              className="pointer-events-none relative"
              style={{ height: `${tr.u * 100}svh` }}
            >
              {/* Alvo da âncora: o repouso da cena, não a divisa do trecho. */}
              <span id={tr.id} className="absolute left-0" style={{ top: `${tr.repouso * 100}svh` }} />
              <div
                ref={(n) => {
                  textos.current[i] = n;
                }}
                className="group/texto h-full"
              >
                <Texto id={tr.id} idioma={idioma} />
              </div>
            </section>
          ))}
        </div>

        {/* Fundo preto, como o espaço do começo: projetos, quem fez e contato. */}
        <div className="fim-escuro relative z-10 bg-black text-paper-hi">
          <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-8">
            <section id="indice" aria-labelledby="indice-titulo" className="scroll-mt-8">
              <IndiceProjetos idioma={idioma} />
            </section>
            <Sobre idioma={idioma} />
          </div>
        </div>
      </main>

      <footer className="fim-escuro bg-black text-paper-hi">
        <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-8">
          <RodapeContato idioma={idioma} destinoIdioma={caminhoDaHome(en ? "pt" : "en")} />
        </div>
      </footer>
    </>
  );
}

/* "Sentinel-2" não se parte no hífen: troca só na tela, o conteúdo fica como está. */
const semQuebraNoNumero = (texto: string) => texto.replace(/(\w)-(\d)/g, "$1\u2011$2");

function CartaoProjeto({ cfg, idioma }: { cfg: Cartao; idioma: Idioma }) {
  const p = projeto(cfg.slug, idioma);
  /* Outros projetos do mesmo lugar que não têm cartão na descida. */
  const vizinhos = cfg.vizinhos ? conteudo[idioma].projetos.filter((x) => x.local === p.local && !TEM_CARTAO.has(x.slug)) : [];
  return (
    <>
      <h3 className="text-lg leading-tight font-semibold">{p.nomeCurto ?? p.titulo}</h3>
      {/* No celular muito baixo, o resultado medido vale mais que a descrição. */}
      <p className={`mt-1.5 text-sm leading-snug text-ink/80 ${cfg.metrica ? "mini:hidden" : ""}`}>{semQuebraNoNumero(p.linha)}</p>
      {cfg.metrica && (
        <p className="mt-2.5 flex items-baseline gap-3">
          <span className="text-xl leading-tight font-semibold whitespace-nowrap tabular-nums">{(p.simples ?? p.metrica).valor}</span>
          <span className="text-2xs leading-snug text-ink/75">{(p.simples ?? p.metrica).rotulo}</span>
        </p>
      )}
      <p className="mt-2 text-2xs font-medium text-ink/75 apertada:hidden">{p.stack.slice(0, 3).join(" · ")}</p>
      <p className="mt-3 flex items-baseline justify-between gap-3 text-2xs apertada:mt-2">
        <span className="font-medium text-sepia tabular-nums">{rotuloEscala(p)}</span>
        <Link
          href={caminhoDoCase(idioma, p.slug)}
          className="text-sm font-semibold whitespace-nowrap underline decoration-1 underline-offset-4"
        >
          {idioma === "en" ? "Open project" : "Abrir projeto"}
        </Link>
      </p>
      {cfg.vizinhos && vizinhos.length > 0 && (
        <p className="mt-3 border-t border-line pt-2.5 text-2xs leading-relaxed text-ink/75 apertada:hidden">
          {cfg.vizinhos[idioma]}:{" "}
          {vizinhos.map((v, i) => (
            <Fragment key={v.slug}>
              {i > 0 && ", "}
              <Link href={caminhoDoCase(idioma, v.slug)} className="font-semibold text-ink underline decoration-1 underline-offset-2">
                {v.nomeCurto ?? v.titulo}
              </Link>
            </Fragment>
          ))}
        </p>
      )}
    </>
  );
}

function Texto({ id, idioma }: { id: TrechoId; idioma: Idioma }) {
  const en = idioma === "en";
  const { perfil, cv } = dados(idioma);
  /* No celular, a margem direita é maior: ali correm os traços do altímetro. */
  const caixa =
    "pointer-events-auto sticky top-[11svh] max-w-[38rem] pr-10 pl-4 group-data-oculto/texto:pointer-events-none sm:top-[17svh] sm:px-8 baixa:max-w-[max(45vw,calc(100vw-22rem))]";
  const h2 =
    "texto-descida text-[clamp(2rem,min(4.6vw,8.5svh),4rem)] leading-[1.02] font-semibold tracking-[-0.025em] text-balance";
  const sub = "texto-descida mt-4 max-w-[34ch] text-base leading-snug sm:text-lg";
  switch (id) {
    case "terra": {
      const { papel, quem, prova } = perfil.abertura;
      const paragrafo = "texto-descida mt-3 max-w-[34ch] text-base leading-snug sm:max-w-[34rem] sm:text-lg curta:text-[0.9375rem]";
      const secundario =
        "border border-paper-hi/80 px-5 py-3 text-sm font-semibold text-paper-hi hover:bg-paper-hi/10 curta:px-4 curta:py-2.5";
      return (
        <div className="pointer-events-auto sticky top-[11svh] max-w-[38rem] pr-10 pl-4 group-data-oculto/texto:pointer-events-none sm:top-[14svh] sm:px-8 mini:top-12">
          {/* Margem negativa: alinha a haste do R e do M à coluna do texto. */}
          <h1
            id="terra-titulo"
            className="texto-descida -ml-[0.055em] text-[clamp(3rem,min(11vw,16svh),9rem)] leading-[0.9] font-semibold tracking-[-0.035em] max-sm:text-[3.5rem] max-sm:curta:text-[3rem] mini:text-[2.6rem]"
          >
            Rafael
            <br />
            Moura
          </h1>
          {/* Quem é, nível, o que busca e uma prova: tudo antes de rolar. */}
          <p className="texto-descida mt-5 text-[clamp(1.35rem,2.4vw,2rem)] leading-tight font-medium tracking-[-0.015em] text-balance curta:mt-3 curta:text-[1.35rem]">
            {papel}
          </p>
          <p className={paragrafo}>
            {quem} {perfil.focoVagas}
          </p>
          <p className={paragrafo}>
            {prova.texto} <strong className="font-semibold">{prova.forte}</strong>.{" "}
            <Link href={caminhoDoCase(idioma, prova.slug)} className="whitespace-nowrap underline decoration-1 underline-offset-4">
              {en ? "See the case" : "Ver o case"}
            </Link>
          </p>
          <div className="mt-7 flex flex-wrap gap-3 curta:mt-4 curta:gap-2">
            <a
              id="acao-curriculo"
              href={cv.href}
              className="border border-paper-hi bg-paper-hi px-5 py-3 text-sm font-semibold text-ink hover:bg-white curta:px-4 curta:py-2.5"
            >
              {en ? "Download résumé (PDF)" : "Baixar currículo (PDF)"}
            </a>
            <a href="#indice" className={secundario}>
              {en ? "See the projects" : "Ver os projetos"}
            </a>
            <CopiarEmail
              email={perfil.links.email}
              rotulo={en ? "Copy email" : "Copiar e-mail"}
              rotuloCopiado={en ? "Email copied" : "E-mail copiado"}
              rotuloFalhou={en ? "Open in mail app" : "Abrir no app de e-mail"}
              className={secundario}
            />
          </div>
        </div>
      );
    }
    case "brasil":
      return (
        <div className={caixa}>
          <h2 id="brasil-titulo" className={h2}>
            {en ? `Two places, ${KM_ROTA}\u00a0km apart in a straight line.` : `Dois lugares, ${KM_ROTA}\u00a0km em linha reta.`}
          </h2>
          <p className={sub}>
            {en
              ? "I grew up on Fazenda Moura, in western Bahia. Today I study in Belo Horizonte."
              : "Cresci na Fazenda Moura, no oeste da Bahia. Hoje estudo em Belo Horizonte."}
          </p>
        </div>
      );
    case "oeste":
      return (
        <div className={caixa}>
          <h2 id="oeste-titulo" className={h2}>
            {en ? "Western Bahia." : "Oeste da Bahia."}
          </h2>
          <p className={sub}>
            {en
              ? "Farmland on a plateau, straight plots and dirt roads. Much of what I've built started here."
              : "Lavoura em chapada, talhões retos e estrada de terra. Boa parte do que construí começou aqui."}
          </p>
        </div>
      );
    case "campo":
      return (
        <div className={`${caixa} campo`}>
          <h2 id="campo-titulo" className={h2}>
            {en ? "Below the clouds, no signal." : "Abaixo das nuvens, sem sinal."}
          </h2>
          <p className={sub}>
            {en
              ? "Out in the field the phone loses its network. Rodagem keeps track of the farm's trucks anyway."
              : "Na lavoura o celular perde a rede. O Rodagem controla os caminhões da fazenda mesmo assim."}
          </p>
        </div>
      );
    case "folha":
      return (
        <div className={caixa}>
          <h2 id="folha-titulo" className={h2}>
            {en ? "Ten centimetres." : "Dez centímetros."}
          </h2>
          <p className={sub}>
            {en ? (
              <>
                From satellite to <em className="italic">leaf</em>. From a photo like this one, AtlasLeaf tells a healthy leaf from five diseases and
                potassium deficiency.
              </>
            ) : (
              <>
                Do satélite à <em className="italic">folha</em>. De uma foto como esta, o AtlasLeaf separa folha sadia de cinco doenças e da falta de
                potássio.
              </>
            )}
          </p>
        </div>
      );
    default:
      return null;
  }
}
