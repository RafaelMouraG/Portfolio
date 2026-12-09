"use client";

/* eslint-disable @next/next/no-img-element -- as imagens são transformadas
 * por uma câmera própria (escala e translação por quadro); next/image não
 * ajuda aqui e atrapalharia o encaixe pixel a pixel entre camadas. */

import Link from "next/link";
import { useEffect, useRef } from "react";
import { caminhoDaHome, caminhoDoCase, conteudo, type Idioma } from "@/lib/i18n";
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

const KM_ROTA = Math.round(distanciaKm(LUGARES.oeste, LUGARES.bh));
const ORDEM_ESCALA = ["786km", "12km", "1m", "10cm", "10ms", "0"];
const porEscala = <T extends { escala: string }>(a: T, b: T) =>
  ORDEM_ESCALA.indexOf(a.escala) - ORDEM_ESCALA.indexOf(b.escala);
/* Projetos sem escala física (escala "0") ficam sem rótulo: o texto do case explica. */
const rotuloEscala = (p: { escala: string; escalaRotulo: string }) => (p.escala === "0" ? null : p.escalaRotulo);

/* Conteúdo por idioma: a mesma descida em PT (/) e EN (/en). */
function dados(idioma: Idioma) {
  const { perfil, projetos } = conteudo[idioma];
  const cv = perfil.curriculos.find((c) => c.principal) ?? perfil.curriculos[0];
  return { perfil, projetos, cv };
}

/* ── Linha do tempo: 1 unidade = 100svh de rolagem ───────────────────── */

const TRECHOS = [
  { id: "terra", u: 1.3, nome: "Terra" },
  { id: "atmosfera", u: 0.7, nome: "Atmosfera" },
  { id: "brasil", u: 1.7, nome: "Brasil central" },
  { id: "oeste", u: 1.4, nome: "Oeste da Bahia" },
  { id: "talhao", u: 0.8, nome: "Talhão" },
  { id: "campo", u: 1.9, nome: "Campo" },
  { id: "folha", u: 1.4, nome: "Folha" },
  /* Último trecho: o palco já escureceu e sobe junto com o índice. */
  { id: "escuro", u: 1.0, nome: "" },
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

const INICIO: Record<TrechoId, number> = (() => {
  let acc = 0;
  const r = {} as Record<TrechoId, number>;
  for (const t of TRECHOS) {
    r[t.id] = acc;
    acc += t.u;
  }
  return r;
})();
const TOTAL = TRECHOS.reduce((s, t) => s + t.u, 0);

/* ── Utilidades de interpolação ──────────────────────────────────────── */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rampa = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const suave = (u: number) => u * u * (3 - 2 * u);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerpLog = (a: number, b: number, u: number) => Math.exp(lerp(Math.log(a), Math.log(b), u));

type Parada = { t: number; m: number; c: Vec };

/* Faixa livre da abertura, em px de tela: onde termina o texto (nome, subtítulo,
 * botões) e onde começam os rótulos do altímetro. */
type Faixa = { texto: number; altimetro: number };

/* Aproximação lenta da Terra enquanto o nome está na tela (t de 0 a 0,7). */
const ZOOM_TERRA = 1.12;

function paradas(vw: number, vh: number, faixa?: Faixa): Parada[] {
  const vmax = Math.max(vw, vh);
  const vmin = Math.min(vw, vh);
  const retrato = vw < vh;
  /* m = metros Mercator por px de tela, para um quadro de `km` no lado maior. */
  const q = (km: number) => (km * 1000) / COS_FOCO / vmax;
  /* Em paisagem, o disco não pode encostar no nome: anda para a direita da
   * coluna de texto e, se faltar largura antes do altímetro, encolhe. A conta
   * já usa o raio do fim da aproximação lenta. Em telas largas segue centrado. */
  let raio = 0.4 * vmin;
  let cx = vw / 2;
  if (!retrato && faixa && faixa.texto > 0) {
    const folga = Math.max(24, 0.025 * vw);
    const cabe = (faixa.altimetro - faixa.texto - 2 * folga) / (2 * ZOOM_TERRA);
    raio = clamp(cabe, 0.3 * vmin, raio);
    cx = Math.max(cx, faixa.texto + folga + ZOOM_TERRA * raio);
  }
  const mTerra = (TERRA_DIAMETRO_PX * TERRA.mpp) / (2 * raio);
  /* Câmera que põe o centro do disco em x = cx na escala m. Como o pan é
   * proporcional ao zoom (ver `camera`), o disco cresce sem sair do lugar. */
  const cTerra = (m: number): Vec => ({
    x: (TERRA_CENTRO_DISCO.x - TERRA.foco.x) * TERRA.mpp - (cx - vw / 2) * m,
    y: -(TERRA_CENTRO_DISCO.y - TERRA.foco.y) * TERRA.mpp,
  });
  const bh = relativo(LUGARES.bh);
  const oe = relativo(LUGARES.oeste);
  /* Em paisagem, o mapa anda para a direita e libera a coluna do título. */
  const cBrasil = { x: bh.x / 2 - (retrato ? 0 : 0.12 * vw * q(2400)), y: bh.y / 2 };
  const cOeste = { x: oe.x / 2, y: oe.y / 2 };
  const I = INICIO;
  /* Em retrato, o texto ocupa o alto da tela: o chão desce um pouco. */
  const desloca = (p: Parada): Parada => {
    if (!retrato || p.t < 0.8) return p;
    const k = p.t < I.oeste ? 0.03 : 0.14;
    return { ...p, c: { x: p.c.x, y: p.c.y + k * vh * p.m } };
  };
  return [
    { t: 0, m: mTerra, c: cTerra(mTerra) },
    { t: 0.7, m: mTerra / ZOOM_TERRA, c: cTerra(mTerra / ZOOM_TERRA) },
    { t: I.brasil, m: q(retrato ? 3100 : 2600), c: cBrasil },
    { t: I.brasil + 1.0, m: q(retrato ? 2700 : 2200), c: cBrasil },
    { t: I.oeste, m: q(160), c: cOeste },
    { t: I.oeste + 0.8, m: q(125), c: cOeste },
    { t: I.talhao + 0.1, m: q(9), c: { x: 0, y: 0 } },
    { t: I.talhao + 0.6, m: q(7), c: { x: 0, y: 0 } },
    { t: I.campo + 0.1, m: q(2.2), c: { x: 0, y: 0 } },
  ].map(desloca);
}

function medirFaixa(texto: HTMLElement | null, altimetro: HTMLElement | null, vw: number): Faixa {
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
    texto.querySelectorAll("a").forEach((a) => {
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

/* ── Cartões ancorados ───────────────────────────────────────────────── */

type Ancora =
  | { tipo: "geo"; v: Vec }
  | { tipo: "foto"; x: number; y: number }
  | { tipo: "tela"; x: number; y: number };

type Cartao = {
  chave: string;
  de: number;
  ate: number;
  /* Em telas estreitas os cartões dividem o tempo em vez da tela. */
  deEstreito?: number;
  ateEstreito?: number;
  ancora: Ancora;
  lado: "dir" | "esq";
  /* Em telas largas, o cartão fica em cima (perto do pino) ou embaixo. */
  faixa: "alta" | "baixa";
};

const I = INICIO;
const CARTOES: Cartao[] = [
  /* Satélite: a escala mais alta, sobre a região que ele observa. */
  { chave: "argos-ndvi", de: I.brasil - 0.15, ate: I.brasil + 1.2, ateEstreito: I.brasil + 0.55, ancora: { tipo: "geo", v: relativo(LUGARES.oeste) }, lado: "dir", faixa: "alta" },
  { chave: "bh", de: I.brasil - 0.15, ate: I.brasil + 1.2, deEstreito: I.brasil + 0.55, ancora: { tipo: "geo", v: relativo(LUGARES.bh) }, lado: "esq", faixa: "baixa" },
  { chave: "fieldflow", de: I.oeste - 0.1, ate: I.oeste + 1.0, ancora: { tipo: "geo", v: relativo(LUGARES.oeste) }, lado: "dir", faixa: "baixa" },
  /* Ponto sobre a estrada de terra da foto de drone. */
  { chave: "rodagem", de: I.campo + 1.05, ate: I.campo + 1.95, ancora: { tipo: "foto", x: 0.701, y: 0.726 }, lado: "esq", faixa: "baixa" },
  { chave: "atlasleaf", de: I.folha + 0.15, ate: I.folha + 1.1, ancora: { tipo: "tela", x: 0.66, y: 0.56 }, lado: "esq", faixa: "baixa" },
];

function projeto(slug: string, idioma: Idioma) {
  const p = conteudo[idioma].projetos.find((x) => x.slug === slug);
  if (!p) throw new Error(`projeto ausente: ${slug}`);
  return p;
}

/* ── Componente ──────────────────────────────────────────────────────── */

const FOTO = { src: "/descida/campo-drone.webp", w: 2880, h: 1920 };

function creditoDe(t: number, curto: boolean, idioma: Idioma): string {
  const en = idioma === "en";
  if (t < INICIO.atmosfera + 0.35)
    return curto ? (en ? "NASA EPIC · 2021-12-28" : "NASA EPIC · 28/12/2021") : en ? "NASA EPIC / DSCOVR · 28 Dec 2021" : TERRA.credito;
  if (t < INICIO.campo + 0.05)
    return curto
      ? "Sentinel-2 · EOX · CC BY 4.0"
      : en
        ? "Sentinel-2 cloudless 2016 · EOX (modified Copernicus data) · CC BY 4.0"
        : MOSAICOS[0].credito;
  if (t < INICIO.folha + 0.2)
    return curto
      ? en
        ? "Photo: Rafael Moura, 2021"
        : "Foto: Rafael Moura, 2021"
      : en
        ? "Drone photo: Rafael Moura · western Bahia, Dec 2021"
        : "Foto de drone: Rafael Moura · oeste da Bahia, dez 2021";
  return "";
}

function leituraDe(t: number, mSolo: number, vw: number, idioma: Idioma): string {
  const en = idioma === "en";
  if (t < INICIO.campo + 0.1) {
    const km = (mSolo * vw) / 1000;
    const arred = km >= 100 ? Math.round(km / 10) * 10 : Number(km.toFixed(km < 10 ? 1 : 0));
    return en ? `frame ≈ ${arred.toLocaleString("en-US")} km` : `quadro ≈ ${arred.toLocaleString("pt-BR")} km`;
  }
  if (t < INICIO.folha) return en ? "oblique view · no uniform scale" : "vista oblíqua · sem escala uniforme";
  return "≈ 10 cm";
}

export function Descida({ idioma = "pt" }: { idioma?: Idioma }) {
  const en = idioma === "en";
  const { perfil, cv } = dados(idioma);
  const local = en ? "en-US" : "pt-BR";
  const raiz = useRef<HTMLDivElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const satelite = useRef<HTMLDivElement>(null);
  const camadas = useRef<(HTMLImageElement | null)[]>([]);
  const veu = useRef<HTMLDivElement>(null);
  const foto = useRef<HTMLImageElement>(null);
  const folha = useRef<HTMLDivElement>(null);
  const escuro = useRef<HTMLDivElement>(null);
  const sobre = useRef<SVGSVGElement>(null);
  const veloTexto = useRef<HTMLDivElement>(null);
  const cartoes = useRef<(HTMLElement | null)[]>([]);
  const marca = useRef<HTMLAnchorElement>(null);
  const marcador = useRef<HTMLSpanElement>(null);
  const altimetro = useRef<HTMLElement>(null);
  const regua = useRef<SVGSVGElement>(null);
  const leitura = useRef<HTMLSpanElement>(null);
  const coord = useRef<HTMLSpanElement>(null);
  const credito = useRef<HTMLSpanElement>(null);
  const textos = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)");
    const todas: Camada[] = [TERRA, ...MOSAICOS];
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let ps = paradas(vw, vh);
    const posCartao = CARTOES.map(() => ({ x: NaN, y: NaN }));
    let pedido = 0;
    let ultimoCredito = "";
    let vivo = true;

    const medir = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      ps = paradas(vw, vh, medirFaixa(textos.current[0], altimetro.current, vw));
    };

    const quadro = () => {
      pedido = 0;
      const topo = el.getBoundingClientRect().top;
      const tReal = clamp(-topo / vh, 0, TOTAL - 1);
      let t = tReal;
      if (reduz.matches) {
        /* Sem movimento contínuo: a câmera salta para o repouso de cada trecho. */
        const atual = [...TRECHOS].reverse().find((x) => tReal >= INICIO[x.id] - 0.35) ?? TRECHOS[0];
        const repouso: Partial<Record<TrechoId, number>> = { terra: 0, campo: 1.3, folha: 0.6, talhao: 0.4, escuro: 0.5 };
        t = INICIO[atual.id] + (repouso[atual.id] ?? 0.25);
      }
      const estreito = vw < 640;

      const { m, c } = camera(ps, t);
      const vmax = Math.max(vw, vh);

      /* Satélite e Terra */
      todas.forEach((cam, i) => {
        const img = camadas.current[i];
        if (!img) return;
        const k = cam.mpp / m;
        const x0 = vw / 2 + (-cam.foco.x * cam.mpp - c.x) / m;
        const y0 = vh / 2 + (-cam.foco.y * cam.mpp + c.y) / m;
        img.style.transform = `translate3d(${x0}px, ${y0}px, 0) scale(${k})`;
        if (i > 0) {
          const cobre = (cam.lado * cam.mpp) / vmax;
          img.style.opacity = String(clamp((cobre * 1.7 - m) / (cobre * 0.7)));
        }
      });
      const nevoa = rampa(t, INICIO.talhao + 0.45, INICIO.campo + 0.1);
      if (satelite.current) {
        satelite.current.style.opacity = String(1 - rampa(t, INICIO.campo, INICIO.campo + 0.2));
        satelite.current.style.filter = nevoa > 0 ? `blur(${(nevoa * 10).toFixed(1)}px)` : "";
      }

      /* Atmosfera: céu sem chão entre a Terra e o Brasil. */
      const atm =
        0.95 * Math.min(rampa(t, INICIO.atmosfera - 0.15, INICIO.atmosfera + 0.25), 1 - rampa(t, INICIO.atmosfera + 0.45, INICIO.brasil));
      if (veu.current) veu.current.style.opacity = String(atm);

      /* Foto de drone: entra como nuvem (topo ampliado), afasta e inclina para o chão. */
      const fotoOp = rampa(t, INICIO.talhao + 0.5, INICIO.campo + 0.05);
      const afasta = suave(rampa(t, INICIO.campo + 0.1, INICIO.campo + 0.65));
      const desce = suave(rampa(t, INICIO.campo + 0.65, INICIO.campo + 1.2));
      const mergulho = suave(rampa(t, INICIO.folha - 0.2, INICIO.folha + 0.35));
      const s = lerpLog(lerpLog(2.6, 1.12, afasta), 3.4, mergulho);
      const base = Math.max(vw / FOTO.w, vh / FOTO.h);
      const W = FOTO.w * base * s;
      const H = FOTO.h * base * s;
      const fx = vw < vh ? 0.66 : 0.5;
      const X0 = clamp(vw / 2 - fx * W, vw - W, 0);
      const Y0 = -(H - vh) * (desce * 0.35 + mergulho * 0.65);
      if (foto.current) {
        foto.current.style.opacity = String(fotoOp);
        foto.current.style.transform = `translate3d(${X0}px, ${Y0}px, 0)`;
        foto.current.style.width = `${W}px`;
        foto.current.style.height = `${H}px`;
        foto.current.style.filter = mergulho > 0 ? `blur(${(mergulho * 6).toFixed(1)}px) brightness(${1 - mergulho * 0.35})` : "";
      }
      if (folha.current) folha.current.style.opacity = String(rampa(t, INICIO.folha + 0.05, INICIO.folha + 0.4));

      /* Fim: tudo escurece até o preto do espaço, onde ficam todos os projetos. */
      const apaga = rampa(tReal, INICIO.escuro - 0.6, INICIO.escuro - 0.05);
      if (escuro.current) escuro.current.style.opacity = String(apaga);

      /* Véu de leitura no canto do texto: some sobre as nuvens claras. */
      const claro = Math.min(rampa(t, INICIO.campo - 0.2, INICIO.campo + 0.1), 1 - rampa(t, INICIO.folha - 0.1, INICIO.folha + 0.2));
      if (veloTexto.current) veloTexto.current.style.opacity = String((1 - atm) * (1 - claro) * (1 - apaga));
      /* O topo clareia com o céu e as nuvens; a base só quando a cena toda é clara. */
      const tinta = "var(--ink)";
      const papel = "var(--paper-hi)";
      const baseClara = atm > 0.5 || (claro > 0.5 && desce < 0.25);
      palco.current?.style.setProperty("--margem", atm > 0.5 || claro > 0.5 ? tinta : papel);
      palco.current?.style.setProperty("--margem-base", baseClara ? tinta : papel);
      palco.current?.style.setProperty("--halo", baseClara ? "none" : "0 1px 6px rgb(2 3 4 / 0.45)");
      /* O nome já está grande na abertura; a marca no canto aparece depois. */
      if (marca.current) marca.current.style.opacity = String(rampa(tReal, 0.6, 1.0));

      /* Sobreposição cartográfica: rota, rótulos e linhas de chamada. */
      const tela = (v: Vec) => ({ x: vw / 2 + (v.x - c.x) / m, y: vh / 2 - (v.y - c.y) / m });
      const partes: string[] = [];
      const opBrasil = Math.min(rampa(t, INICIO.brasil - 0.25, INICIO.brasil), 1 - rampa(t, INICIO.brasil + 1.05, INICIO.oeste - 0.2));
      if (opBrasil > 0) {
        const a = tela(relativo(LUGARES.oeste));
        const b = tela(relativo(LUGARES.bh));
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        partes.push(
          `<g opacity="${opBrasil.toFixed(3)}">`,
          `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="var(--road)" stroke-width="2.5" stroke-dasharray="12 7"/>`,
          `<text x="${mx + 14}" y="${my}" class="rotulo-mapa">${KM_ROTA} km ${en ? "in a straight line" : "em linha reta"}</text>`,
          `<text x="${a.x - 14}" y="${a.y + 5}" text-anchor="end" class="rotulo-mapa rotulo-regiao">Luís Eduardo Magalhães</text>`,
          `<text x="${b.x + 14}" y="${b.y + 5}" class="rotulo-mapa rotulo-regiao">Belo Horizonte</text>`,
          `</g>`,
        );
      }

      CARTOES.forEach((cfg, i) => {
        const card = cartoes.current[i];
        if (!card) return;
        const de = estreito ? (cfg.deEstreito ?? cfg.de) : cfg.de;
        const ate = estreito ? (cfg.ateEstreito ?? cfg.ate) : cfg.ate;
        const op = Math.min(rampa(tReal, de, de + 0.15), 1 - rampa(tReal, ate - 0.15, ate));
        card.style.opacity = String(op);
        card.toggleAttribute("inert", op < 0.5);
        card.style.visibility = op <= 0 ? "hidden" : "visible";
        if (op <= 0) {
          posCartao[i].x = NaN;
          return;
        }
        const pino =
          cfg.ancora.tipo === "geo"
            ? tela(cfg.ancora.v)
            : cfg.ancora.tipo === "foto"
              ? { x: X0 + cfg.ancora.x * W, y: Y0 + cfg.ancora.y * H }
              : { x: cfg.ancora.x * vw, y: cfg.ancora.y * vh };
        const cw = card.offsetWidth;
        const ch = card.offsetHeight;
        let alvo: Vec;
        if (estreito) {
          alvo = { x: 16, y: vh - ch - 88 };
        } else {
          const folga = 56 + (cfg.ancora.tipo === "tela" ? Math.min(vw * 0.23, 176) : 0);
          const dx = cfg.lado === "dir" ? folga : -folga - cw;
          let x = pino.x + dx;
          let y: number;
          if (cfg.faixa === "alta") {
            /* No alto, a coluna do título é da esquerda: o cartão fica à direita
             * e, sem espaço ao lado do pino, desce para baixo dele. */
            x = clamp(x, vw * 0.44, vw - 170 - cw);
            y = clamp(pino.y - ch * 0.5, 96, vh * 0.5 - ch * 0.2);
            if (x < pino.x + 24 && x + cw > pino.x - 24) y = pino.y + 36;
          } else {
            if (x + cw > vw - 170) x = pino.x - folga - cw;
            if (x < 24) x = pino.x + folga;
            y = clamp(pino.y - ch * 0.35, vh * 0.42, vh - ch - 72);
          }
          alvo = { x, y };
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
          `<circle cx="${pino.x}" cy="${pino.y}" r="5.5" fill="var(--paper-hi)" stroke="var(--ink)" stroke-width="1.5"/>`,
          `</g>`,
        );
      });

      /* Graticulado nas bordas, só enquanto a vista é de cima. */
      const opGrade = (1 - rampa(t, INICIO.talhao + 0.4, INICIO.campo)) * (1 - atm);
      if (opGrade > 0 && t > 0.5) {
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
      const vistaDeCima = t < INICIO.campo + 0.1;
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
        coord.current.textContent = vistaDeCima ? `${formatarCoord(ll.lat, "lat", 2, local)} · ${formatarCoord(ll.lon, "lon", 2, local)}` : "";
      }
      if (leitura.current) leitura.current.textContent = apaga > 0.5 ? "" : leituraDe(t, mSolo, vw, idioma);
      const cred = creditoDe(t, estreito, idioma);
      if (credito.current && cred !== ultimoCredito) {
        credito.current.textContent = cred;
        ultimoCredito = cred;
      }

      /* Um título por vez: cada texto some antes de o próximo chegar. */
      TRECHOS.forEach((tr, i) => {
        const caixa = textos.current[i];
        if (!caixa) return;
        const ini = INICIO[tr.id];
        const fim = ini + tr.u;
        const entra = i === 0 ? 1 : rampa(tReal, ini - 0.2, ini + 0.05);
        const sai = 1 - rampa(tReal, fim - 0.6, fim - 0.3);
        const op = Math.min(entra, sai);
        caixa.style.opacity = String(op);
        caixa.toggleAttribute("inert", op < 0.4);
      });

      /* Altímetro: posição contínua entre as estações. */
      if (marcador.current) {
        let idx = 0;
        ESTACOES.forEach((tr, i) => {
          const ini = INICIO[tr.id];
          /* Cada estação marca o repouso do trecho, não o seu início. */
          if (tReal >= ini) idx = i + clamp((tReal - ini - 0.3) / tr.u);
        });
        marcador.current.style.top = `${(clamp(idx, 0, ESTACOES.length - 1) / (ESTACOES.length - 1)) * 100}%`;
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

  return (
    <main id="conteudo" className="descida bg-black">
      <div ref={raiz} className="relative" style={{ height: `${TOTAL * 100}svh` }}>
        {/* Palco fixo: a câmera. Decorativo para leitores de tela, exceto cartões e margens. */}
        <div
          ref={palco}
          className="sticky top-0 -mb-[100svh] h-svh overflow-hidden bg-black [--margem-base:var(--paper-hi)] [--margem:var(--paper-hi)]"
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
                className={`absolute top-0 left-0 max-w-none origin-top-left will-change-transform ${i > 0 ? "camada-mosaico opacity-0" : ""}`}
                style={{ width: cam.lado, height: cam.lado }}
              />
            ))}
          </div>
          <div ref={veu} className="veu-atmosfera absolute inset-0 opacity-0" aria-hidden="true" />
          <img
            ref={foto}
            src={FOTO.src}
            alt=""
            aria-hidden="true"
            decoding="async"
            className="absolute top-0 left-0 max-w-none opacity-0 will-change-transform"
          />
          <div ref={folha} className="absolute inset-0 opacity-0" aria-hidden="true">
            <div className="absolute top-1/2 left-[66%] flex aspect-square w-[min(46vw,22rem)] -translate-x-1/2 -translate-y-1/2 items-center justify-center border border-dashed border-paper-hi/80 p-6 text-center max-sm:top-[44%] max-sm:w-[62vw]">
              <p className="text-sm leading-snug text-paper-hi">
                {en
                  ? "Reserved slot: a photo of a soybean leaf seen from above, at ~10 cm. It goes in after the next field trip."
                  : "Espaço reservado: foto de uma folha de soja vista de cima, a ~10 cm. Entra depois da próxima ida ao campo."}
              </p>
            </div>
          </div>

          <div
            ref={veloTexto}
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(2,3,4,0.5)_0%,rgba(2,3,4,0.18)_42%,transparent_62%)]"
            aria-hidden="true"
          />
          <svg ref={sobre} className="sobreposicao pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />

          {CARTOES.map((cfg, i) => (
            <article
              key={cfg.chave}
              ref={(n) => {
                cartoes.current[i] = n;
              }}
              className="cartao-descida absolute top-0 left-0 w-[min(19rem,calc(100vw-2rem))] opacity-0 will-change-transform"
              style={{ visibility: "hidden" }}
            >
              {cfg.chave === "bh" ? <CartaoBH idioma={idioma} /> : <CartaoProjeto slug={cfg.chave} idioma={idioma} />}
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
              className="text-sm font-semibold tracking-[0.14em] whitespace-nowrap uppercase opacity-0 [font-stretch:112%]">
              {perfil.nomeCurto}
            </Link>
            <nav aria-label={en ? "Shortcuts" : "Atalhos"} className="flex gap-3.5 text-sm font-medium sm:gap-5">
              <a href={cv.href} className="underline decoration-1 underline-offset-4">
                {en ? "Résumé" : "Currículo"}
              </a>
              <a href="#indice" className="underline decoration-1 underline-offset-4">
                {en ? "Projects" : "Projetos"}
              </a>
              {/* No celular não cabe ao lado da marca; os contatos fecham o índice. */}
              <a href="#contato" className="underline decoration-1 underline-offset-4 max-sm:hidden">
                {en ? "Contact" : "Contato"}
              </a>
              <Link
                href={caminhoDaHome(en ? "pt" : "en")}
                hrefLang={en ? "pt-BR" : "en"}
                lang={en ? "pt-BR" : "en"}
                aria-label={en ? "Ler em português" : "Read in English"}
                className="underline decoration-1 underline-offset-4"
              >
                {en ? "PT" : "EN"}
              </Link>
            </nav>
          </header>

          <nav
            ref={altimetro}
            aria-label={en ? "Altimeter" : "Altímetro"}
            className="altimetro absolute top-1/2 right-3 h-[48svh] -translate-y-1/2 text-(--margem-base) transition-colors duration-300 sm:right-6"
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
                  <a href={`#${tr.id}`} className="text-3xs font-medium opacity-85 hover:opacity-100 max-sm:sr-only">
                    {nomeTrecho(tr, idioma)}
                  </a>
                  <span className="block h-px w-3 bg-current opacity-80" aria-hidden="true" />
                </li>
              ))}
              <span ref={marcador} className="absolute right-0 h-0 w-0 -translate-y-1/2" aria-hidden="true">
                <span className="absolute top-[-6px] right-[14px] block h-0 w-0 border-y-[6px] border-l-[9px] border-y-transparent border-l-current" />
              </span>
            </ol>
          </nav>

          <footer className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 px-4 pb-4 text-(--margem-base) transition-colors duration-300 sm:px-8 sm:pb-5">
            <div className="flex flex-col gap-1">
              <svg ref={regua} width="220" height="16" className="overflow-visible" aria-hidden="true" />
              <span className="flex flex-wrap gap-x-3 text-3xs tabular-nums">
                <span ref={leitura} />
                <span ref={coord} className="max-sm:hidden" />
              </span>
            </div>
            <span ref={credito} className="max-w-[22rem] text-right text-3xs leading-snug opacity-85" />
          </footer>
        </div>

        {/* Texto: rola por cima do palco e fica preso enquanto a câmera repousa. */}
        {TRECHOS.map((tr, i) => (
          <section
            key={tr.id}
            id={tr.id}
            aria-labelledby={TEM_TEXTO.has(tr.id) ? `${tr.id}-titulo` : undefined}
            aria-hidden={TEM_TEXTO.has(tr.id) ? undefined : true}
            className="pointer-events-none relative"
            style={{ height: `${tr.u * 100}svh` }}
          >
            <div
              ref={(n) => {
                textos.current[i] = n;
              }}
              className="h-full"
            >
              <Texto id={tr.id} idioma={idioma} />
            </div>
          </section>
        ))}
      </div>

      <Indice idioma={idioma} />
    </main>
  );
}

const TEM_TEXTO = new Set<TrechoId>(["terra", "brasil", "oeste", "campo", "folha"]);

function CartaoProjeto({ slug, idioma }: { slug: string; idioma: Idioma }) {
  const p = projeto(slug, idioma);
  return (
    <>
      <h3 className="text-lg leading-tight font-semibold">{p.nomeCurto ?? p.titulo}</h3>
      <p className="mt-1.5 text-sm leading-snug text-ink/80">{p.linha}</p>
      <p className="mt-2 text-2xs font-medium text-ink/70">{p.stack.slice(0, 3).join(" · ")}</p>
      <p className="mt-3 flex items-baseline justify-between gap-3 text-2xs">
        <span className="font-medium text-sepia tabular-nums">{rotuloEscala(p)}</span>
        <Link
          href={caminhoDoCase(idioma, slug)}
          className="text-sm font-semibold whitespace-nowrap underline decoration-1 underline-offset-4"
        >
          {idioma === "en" ? "Open project" : "Abrir projeto"}
        </Link>
      </p>
    </>
  );
}

/* Legenda de mapa: tudo o que foi feito em Belo Horizonte, num só pino. */
function CartaoBH({ idioma }: { idioma: Idioma }) {
  const bh = conteudo[idioma].projetos.filter((p) => p.local === "bh").sort(porEscala);
  return (
    <>
      <h3 className="text-lg leading-tight font-semibold">{idioma === "en" ? "Made in Belo Horizonte" : "Feito em Belo Horizonte"}</h3>
      <ul className="mt-2 divide-y divide-line border-t border-line">
        {bh.map((p) => (
          <li key={p.slug}>
            <Link
              href={caminhoDoCase(idioma, p.slug)}
              className="flex items-baseline justify-between gap-3 py-1.5 hover:underline"
            >
              <span className="text-sm font-semibold">{p.nomeCurto ?? p.titulo}</span>
              {rotuloEscala(p) && (
                <span className="shrink-0 text-2xs font-medium text-sepia tabular-nums">{rotuloEscala(p)?.split(" · ")[0]}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function Texto({ id, idioma }: { id: TrechoId; idioma: Idioma }) {
  const en = idioma === "en";
  const { cv } = dados(idioma);
  const caixa = "pointer-events-auto sticky top-[15svh] max-w-[38rem] px-4 sm:top-[17svh] sm:px-8";
  const h2 = "texto-descida text-[clamp(2rem,4.6vw,4rem)] leading-[1.02] font-semibold tracking-[-0.025em] text-balance";
  const sub = "texto-descida mt-4 max-w-[34ch] text-base leading-snug sm:text-lg";
  switch (id) {
    case "terra":
      return (
        <div className={caixa}>
          <h1
            id="terra-titulo"
            className="texto-descida text-[clamp(3.5rem,11vw,9rem)] leading-[0.9] font-semibold tracking-[-0.035em]"
          >
            Rafael
            <br />
            Moura
          </h1>
          {/* Papel explícito logo abaixo do nome: ninguém deve ler "geógrafo" aqui. */}
          <p className="texto-descida mt-5 text-[clamp(1.35rem,2.4vw,2rem)] leading-tight font-medium tracking-[-0.015em] text-balance">
            {en ? "Software engineering · backend, FDE and applied AI" : "Engenharia de software · backend, FDE e IA aplicada"}
          </p>
          <p className={`${sub} mt-3`}>
            {en ? (
              <>
                From satellite to <em className="italic">leaf</em>: from a manual process with a real client to a system in production.
              </>
            ) : (
              <>
                Do satélite à <em className="italic">folha</em>: do processo manual com cliente real ao sistema em produção.
              </>
            )}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a id="acao-curriculo" href={cv.href} className="bg-paper-hi px-5 py-3 text-sm font-semibold text-ink hover:bg-white">
              {en ? "Download résumé (PDF)" : "Baixar currículo (PDF)"}
            </a>
            <a href="#indice" className="border border-paper-hi/80 px-5 py-3 text-sm font-semibold text-paper-hi hover:bg-paper-hi/10">
              {en ? "Skip to the projects" : "Pular para os projetos"}
            </a>
          </div>
        </div>
      );
    case "brasil":
      return (
        <div className={caixa}>
          <h2 id="brasil-titulo" className={h2}>
            {en ? `Two places, ${KM_ROTA} km apart in a straight line.` : `Dois lugares, ${KM_ROTA} km em linha reta.`}
          </h2>
          <p className={sub}>
            {en
              ? "I grew up on Fazenda Moura, in western Bahia. Today I study Software Engineering in Belo Horizonte."
              : "Cresci na Fazenda Moura, no oeste da Bahia. Hoje estudo Engenharia de Software em Belo Horizonte."}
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
            {en
              ? "The smallest scale in this portfolio is a soybean leaf. AtlasLeaf identifies seven diseases on it."
              : "A menor escala do portfólio é uma folha de soja. O AtlasLeaf identifica sete doenças nela."}
          </p>
        </div>
      );
    default:
      return null;
  }
}

/* Fundo preto, como o espaço do começo: todos os projetos, da órbita ao código. */
function Indice({ idioma }: { idioma: Idioma }) {
  const en = idioma === "en";
  const { perfil, projetos, cv } = dados(idioma);
  const lista = [...projetos].sort(porEscala);
  return (
    <section id="indice" aria-labelledby="indice-titulo" className="relative z-10 bg-black text-paper-hi">
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-8">
        <h2 id="indice-titulo" className="text-[clamp(2rem,4.6vw,4rem)] leading-[1.02] font-semibold tracking-[-0.025em] text-balance">
          {en ? "Every project, from orbit to code." : "Todos os projetos, da órbita ao código."}
        </h2>
        <ol className="mt-12 border-t border-paper-hi/40">
          {lista.map((p) => (
            <li key={p.slug} className="border-b border-paper-hi/20">
              <Link
                href={caminhoDoCase(idioma, p.slug)}
                className="group grid gap-1 py-5 sm:grid-cols-[10rem_13rem_1fr] sm:items-baseline sm:gap-x-6 sm:gap-y-2 lg:grid-cols-[10rem_13rem_1fr_15rem]"
              >
                <span className="text-sm font-medium text-paper-hi/65 tabular-nums max-sm:empty:hidden">{rotuloEscala(p)}</span>
                <span className="text-xl leading-tight font-semibold group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                  {p.nomeCurto ?? p.titulo}
                </span>
                <span className="max-w-[62ch] text-base leading-snug text-paper-hi/80">{p.linha}</span>
                {/* Resultado medido, como está nos dados do projeto. */}
                <span className="mt-2 flex flex-col sm:col-start-3 sm:mt-0 lg:col-start-auto lg:text-right">
                  <span className="text-xl leading-tight font-semibold tabular-nums">{p.metrica.valor}</span>
                  <span className="text-sm leading-snug text-paper-hi/65">{p.metrica.rotulo}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <div id="contato" className="mt-16 flex flex-wrap items-baseline gap-x-6 gap-y-3 text-lg">
          <a href={`mailto:${perfil.links.email}`} className="font-semibold underline decoration-1 underline-offset-4">
            {perfil.links.email}
          </a>
          <a href={perfil.links.linkedin} className="underline decoration-1 underline-offset-4">
            LinkedIn
          </a>
          <a href={perfil.links.github} className="underline decoration-1 underline-offset-4">
            GitHub
          </a>
          <a href={cv.href} className="underline decoration-1 underline-offset-4">
            {en ? "Résumé (PDF)" : "Currículo (PDF)"}
          </a>
        </div>
      </div>
    </section>
  );
}
