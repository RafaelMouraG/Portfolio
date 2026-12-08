"use client";

/* eslint-disable @next/next/no-img-element -- as imagens são transformadas
 * por uma câmera própria (escala e translação por quadro); next/image não
 * ajuda aqui e atrapalharia o encaixe pixel a pixel entre camadas. */

import Link from "next/link";
import { useEffect, useRef } from "react";
import { caminhoDoCase, conteudo } from "@/lib/i18n";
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

const { perfil, projetos } = conteudo.pt;
const cvPrincipal = perfil.curriculos.find((c) => c.principal) ?? perfil.curriculos[0];
const KM_ROTA = Math.round(distanciaKm(LUGARES.oeste, LUGARES.bh));
const ORDEM_ESCALA = ["786km", "12km", "1m", "10cm", "10ms", "0"];
const porEscala = <T extends { escala: string }>(a: T, b: T) =>
  ORDEM_ESCALA.indexOf(a.escala) - ORDEM_ESCALA.indexOf(b.escala);
/* Projetos sem escala física (escala "0") ficam sem rótulo: o texto do case explica. */
const rotuloEscala = (p: { escala: string; escalaRotulo: string }) => (p.escala === "0" ? null : p.escalaRotulo);
const PROJETOS_BH = projetos.filter((p) => p.local === "bh").sort(porEscala);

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

function paradas(vw: number, vh: number): Parada[] {
  const vmax = Math.max(vw, vh);
  const vmin = Math.min(vw, vh);
  const retrato = vw < vh;
  /* m = metros Mercator por px de tela, para um quadro de `km` no lado maior. */
  const q = (km: number) => (km * 1000) / COS_FOCO / vmax;
  const mTerra = (TERRA_DIAMETRO_PX * TERRA.mpp) / (0.8 * vmin);
  const cTerra = {
    x: (TERRA_CENTRO_DISCO.x - TERRA.foco.x) * TERRA.mpp,
    y: -(TERRA_CENTRO_DISCO.y - TERRA.foco.y) * TERRA.mpp,
  };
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
    { t: 0, m: mTerra, c: cTerra },
    { t: 0.7, m: mTerra / 1.12, c: cTerra },
    { t: I.brasil, m: q(retrato ? 3100 : 2600), c: cBrasil },
    { t: I.brasil + 1.0, m: q(retrato ? 2700 : 2200), c: cBrasil },
    { t: I.oeste, m: q(160), c: cOeste },
    { t: I.oeste + 0.8, m: q(125), c: cOeste },
    { t: I.talhao + 0.1, m: q(9), c: { x: 0, y: 0 } },
    { t: I.talhao + 0.6, m: q(7), c: { x: 0, y: 0 } },
    { t: I.campo + 0.1, m: q(2.2), c: { x: 0, y: 0 } },
  ].map(desloca);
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

function projeto(slug: string) {
  const p = projetos.find((x) => x.slug === slug);
  if (!p) throw new Error(`projeto ausente: ${slug}`);
  return p;
}

/* ── Componente ──────────────────────────────────────────────────────── */

const FOTO = { src: "/descida/campo-drone.webp", w: 2880, h: 1920 };

function creditoDe(t: number, curto: boolean): string {
  if (t < INICIO.atmosfera + 0.35) return curto ? "NASA EPIC · 28/12/2021" : TERRA.credito;
  if (t < INICIO.campo + 0.05) return curto ? "Sentinel-2 · EOX · CC BY 4.0" : MOSAICOS[0].credito;
  if (t < INICIO.folha + 0.2) return curto ? "Foto: Rafael Moura, 2021" : "Foto de drone: Rafael Moura · oeste da Bahia, dez 2021";
  return "";
}

function leituraDe(t: number, mSolo: number, vw: number): string {
  if (t < INICIO.campo + 0.1) {
    const km = (mSolo * vw) / 1000;
    const arred = km >= 100 ? Math.round(km / 10) * 10 : Number(km.toFixed(km < 10 ? 1 : 0));
    return `quadro ≈ ${arred.toLocaleString("pt-BR")} km`;
  }
  if (t < INICIO.folha) return "vista oblíqua · sem escala uniforme";
  return "≈ 10 cm";
}

export function Descida() {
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

    const medir = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      ps = paradas(vw, vh);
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
          `<text x="${mx + 14}" y="${my}" class="rotulo-mapa">${KM_ROTA} km em linha reta</text>`,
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
          partes.push(`<line x1="${x}" y1="0" x2="${x}" y2="10"/><text x="${x + 5}" y="22">${formatarCoord(lon, "lon", casas)}</text>`);
        }
        for (let lat = Math.ceil(se.lat / passo) * passo; lat < no.lat; lat += passo) {
          const y = tela(relativo({ lat, lon: FOCO.lon })).y;
          if (estreito || y < vh * 0.66 || y > vh - 90) continue;
          partes.push(`<line x1="0" y1="${y}" x2="10" y2="${y}"/><text x="14" y="${y + 4}">${formatarCoord(lat, "lat", casas)}</text>`);
        }
        partes.push(`</g>`);
      }
      if (sobre.current) sobre.current.innerHTML = partes.join("");

      /* Escala gráfica, coordenada do centro e leitura do quadro. */
      const mSolo = m * COS_FOCO;
      const vistaDeCima = t < INICIO.campo + 0.1;
      if (regua.current) {
        if (vistaDeCima) {
          const { px, rotulo } = escalaGrafica(mSolo, estreito ? 90 : 140);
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
        coord.current.textContent = vistaDeCima ? `${formatarCoord(ll.lat, "lat", 2)} · ${formatarCoord(ll.lon, "lon", 2)}` : "";
      }
      if (leitura.current) leitura.current.textContent = apaga > 0.5 ? "" : leituraDe(t, mSolo, vw);
      const cred = creditoDe(t, estreito);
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
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", aoRedimensionar);
    reduz.addEventListener("change", agendar);
    return () => {
      cancelAnimationFrame(pedido);
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", aoRedimensionar);
      reduz.removeEventListener("change", agendar);
    };
  }, []);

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
                Espaço reservado: foto de uma folha de soja vista de cima, a ~10 cm. Entra depois da próxima ida ao campo.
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
              {cfg.chave === "bh" ? <CartaoBH /> : <CartaoProjeto slug={cfg.chave} />}
            </article>
          ))}

          <div ref={escuro} className="pointer-events-none absolute inset-0 bg-black opacity-0" aria-hidden="true" />

          {/* Margens da folha */}
          <header className="absolute inset-x-0 top-0 flex items-start justify-between px-4 pt-4 text-(--margem) transition-colors duration-300 sm:px-8 sm:pt-6">
            <Link ref={marca} href="/" className="text-sm font-semibold tracking-[0.14em] uppercase opacity-0 [font-stretch:112%]">
              {perfil.nomeCurto}
            </Link>
            <nav aria-label="Atalhos" className="flex gap-5 text-sm font-medium">
              <a href={cvPrincipal.href} className="underline decoration-1 underline-offset-4">
                Currículo
              </a>
              <a href="#indice" className="underline decoration-1 underline-offset-4">
                Projetos
              </a>
              <a href="#contato" className="underline decoration-1 underline-offset-4">
                Contato
              </a>
            </nav>
          </header>

          <nav
            aria-label="Altímetro"
            className="altimetro absolute top-1/2 right-3 h-[48svh] -translate-y-1/2 text-(--margem-base) transition-colors duration-300 sm:right-6"
          >
            <ol className="relative h-full w-36 max-sm:w-6">
              {ESTACOES.map((tr, i) => (
                <li
                  key={tr.id}
                  className="absolute right-0 flex -translate-y-1/2 items-center justify-end gap-2"
                  style={{ top: `${(i / (ESTACOES.length - 1)) * 100}%` }}
                >
                  <a href={`#${tr.id}`} className="text-3xs font-medium opacity-85 hover:opacity-100 max-sm:sr-only">
                    {tr.nome}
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
              <Texto id={tr.id} />
            </div>
          </section>
        ))}
      </div>

      <Indice />
    </main>
  );
}

const TEM_TEXTO = new Set<TrechoId>(["terra", "brasil", "oeste", "campo", "folha"]);

function CartaoProjeto({ slug }: { slug: string }) {
  const p = projeto(slug);
  return (
    <>
      <h3 className="text-lg leading-tight font-semibold">{p.nomeCurto ?? p.titulo}</h3>
      <p className="mt-1.5 text-sm leading-snug text-ink/80">{p.linha}</p>
      <p className="mt-3 flex items-baseline justify-between gap-3 text-2xs">
        <span className="font-medium text-sepia tabular-nums">{rotuloEscala(p)}</span>
        <Link
          href={caminhoDoCase("pt", slug)}
          className="text-sm font-semibold whitespace-nowrap underline decoration-1 underline-offset-4"
        >
          Abrir projeto
        </Link>
      </p>
    </>
  );
}

/* Legenda de mapa: tudo o que foi feito em Belo Horizonte, num só pino. */
function CartaoBH() {
  return (
    <>
      <h3 className="text-lg leading-tight font-semibold">Feito em Belo Horizonte</h3>
      <ul className="mt-2 divide-y divide-line border-t border-line">
        {PROJETOS_BH.map((p) => (
          <li key={p.slug}>
            <Link
              href={caminhoDoCase("pt", p.slug)}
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

function Texto({ id }: { id: TrechoId }) {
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
          <p className="texto-descida mt-5 text-[clamp(1.35rem,2.4vw,2rem)] leading-tight font-medium tracking-[-0.015em]">
            Do satélite à <em className="italic">folha</em>.
          </p>
          <p className={`${sub} mt-3`}>{perfil.posicionamento}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a id="acao-curriculo" href={cvPrincipal.href} className="bg-paper-hi px-5 py-3 text-sm font-semibold text-ink hover:bg-white">
              Baixar currículo (PDF)
            </a>
            <a href="#indice" className="border border-paper-hi/80 px-5 py-3 text-sm font-semibold text-paper-hi hover:bg-paper-hi/10">
              Pular para os projetos
            </a>
          </div>
        </div>
      );
    case "brasil":
      return (
        <div className={caixa}>
          <h2 id="brasil-titulo" className={h2}>
            Dois lugares, {KM_ROTA} km em linha reta.
          </h2>
          <p className={sub}>Cresci na Fazenda Moura, no oeste da Bahia. Hoje estudo Engenharia de Software em Belo Horizonte.</p>
        </div>
      );
    case "oeste":
      return (
        <div className={caixa}>
          <h2 id="oeste-titulo" className={h2}>
            Oeste da Bahia.
          </h2>
          <p className={sub}>Lavoura em chapada, talhões retos e estrada de terra. Boa parte do que construí começou aqui.</p>
        </div>
      );
    case "campo":
      return (
        <div className={`${caixa} campo`}>
          <h2 id="campo-titulo" className={h2}>
            Abaixo das nuvens, sem sinal.
          </h2>
          <p className={sub}>Na lavoura o celular perde a rede. O Rodagem controla os caminhões da fazenda mesmo assim.</p>
        </div>
      );
    case "folha":
      return (
        <div className={caixa}>
          <h2 id="folha-titulo" className={h2}>
            Dez centímetros.
          </h2>
          <p className={sub}>A menor escala do portfólio é uma folha de soja. O AtlasLeaf identifica sete doenças nela.</p>
        </div>
      );
    default:
      return null;
  }
}

/* Fundo preto, como o espaço do começo: todos os projetos, da órbita ao código. */
function Indice() {
  const lista = [...projetos].sort(porEscala);
  return (
    <section id="indice" aria-labelledby="indice-titulo" className="relative z-10 bg-black text-paper-hi">
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-8">
        <h2 id="indice-titulo" className="text-[clamp(2rem,4.6vw,4rem)] leading-[1.02] font-semibold tracking-[-0.025em] text-balance">
          Todos os projetos, da órbita ao código.
        </h2>
        <ol className="mt-12 border-t border-paper-hi/40">
          {lista.map((p) => (
            <li key={p.slug} className="border-b border-paper-hi/20">
              <Link
                href={caminhoDoCase("pt", p.slug)}
                className="group grid gap-1 py-5 sm:grid-cols-[12rem_16rem_1fr] sm:items-baseline sm:gap-6"
              >
                <span className="text-sm font-medium text-paper-hi/65 tabular-nums max-sm:empty:hidden">{rotuloEscala(p)}</span>
                <span className="text-xl leading-tight font-semibold group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                  {p.nomeCurto ?? p.titulo}
                </span>
                <span className="max-w-[62ch] text-base leading-snug text-paper-hi/80">{p.linha}</span>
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
          <a href={cvPrincipal.href} className="underline decoration-1 underline-offset-4">
            Currículo (PDF)
          </a>
        </div>
      </div>
    </section>
  );
}
