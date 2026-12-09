"use client";

/* eslint-disable @next/next/no-img-element -- 4K multi-plane WebP layers are
 * transformed per frame inside a shared 16:9 coordinate canvas without async decoding. */

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Download, X } from "lucide-react";
import {
  caminhoAgora,
  caminhoColophon,
  caminhoDaHome,
  caminhoDoCase,
  conteudo,
  type Idioma,
} from "@/lib/i18n";
import "./parallax.css";

/* ── Timeline (p in 0..1) ───────────────────────────────────────────────── */

const T1 = { start: 0.14, end: 0.2, swap: 0.17 }; // Parting cumulus cloud curtains
const T2 = { start: 0.33, end: 0.39 }; // Cloud deck vertical wipe (Bottom -> Top)
const T3 = { start: 0.52, end: 0.58 }; // Timber column lateral wipe (Right -> Left)
const T4 = { start: 0.71, end: 0.77, swap: 0.74 }; // Parting soybean foliage curtains
const T5 = { start: 0.88, end: 0.93 }; // Walnut desk slab vertical wipe (Bottom -> Top)

/* Solid spine centers verified via `layer_pipeline.mjs inspect-alpha`. */
const T2_SPINE_Y = 51.8; // solid Y band 36.02%..67.64%
const T3_SPINE_X = 50.0; // solid X band 30.52%..69.56%
const T5_SPINE_Y = 50.0; // solid Y band 33.47%..66.62%

const SCALE_ORDER = ["786km", "12km", "1m", "10cm", "10ms", "0"];
const DATA_ORDER = ["atlasleaf", "argos-ndvi", "llm-bench", "biblioteca-de-grafos", "rodagem", "hortifruti-santa-luzia", "biblioo", "fieldflow", "enki"];

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ramp = (v: number, a: number, b: number) => (b === a ? (v >= b ? 1 : 0) : clamp((v - a) / (b - a)));
const smooth = (u: number) => u * u * (3 - 2 * u);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/* Replace em/en-dashes in shared catalog copy to keep punctuation plain. */
function plainPunctuation(text: string): string {
  return text.replace(/\s*[—–]\s*/g, ", ").replace(/→/g, "->");
}

function setVisible(el: HTMLElement | null, visible: boolean) {
  if (!el) return;
  const target = visible ? "visible" : "hidden";
  if (el.style.visibility !== target) el.style.visibility = target;
  if (!visible) {
    if (el.style.willChange) el.style.willChange = "";
    if (el.style.filter && el.style.filter !== "none") el.style.filter = "none";
  }
}

function setTransform(el: HTMLElement | null, value: string, blurPx = 0) {
  if (!el) return;
  el.style.transform = value;
  el.style.willChange = "transform";
  if (blurPx > 0.12) {
    el.style.filter = `blur(${blurPx.toFixed(2)}px)`;
  } else if (el.style.filter && el.style.filter !== "none") {
    el.style.filter = "none";
  }
}

function setBeatState(el: HTMLElement | null, op: number, dyPx = 0) {
  if (!el) return;
  const clamped = clamp(op);
  const vis = clamped > 0.005;
  el.style.opacity = clamped.toFixed(4);
  el.style.visibility = vis ? "visible" : "hidden";
  el.style.transform = dyPx !== 0 ? `translate3d(0, ${dyPx.toFixed(1)}px, 0)` : "translate3d(0, 0, 0)";
  el.toggleAttribute("inert", clamped < 0.45);
}

/* ── Copy Table (PT-BR & EN) ────────────────────────────────────────────── */

const COPY = {
  pt: {
    brand: "Rafael Moura",
    navProjects: "Projetos",
    navResume: "Currículo",
    coverTitle: "Rafael Moura",
    coverLead:
      "Engenharia de software: backend, IA aplicada e forward-deployed engineering (FDE), do satélite à folha.",
    coverResume: "Baixar currículo",
    coverProjects: "Ver projetos",
    s2Title: "Só os pixels limpos do talhão.",
    s2Body:
      "A 786 km de órbita, o argos-ndvi lê o Sentinel-2 por janela HTTP e descarta cenas nubladas antes de baixar as bandas. Entrega API em FastAPI, séries temporais e camadas prontas para o QGIS.",
    s2Action: "Abrir argos-ndvi",
    s3Title: "Caminhão na estrada, sistema sem sinal.",
    s3Body:
      "Na lavoura do oeste da Bahia a rede cai, e o Rodagem grava viagens, abastecimentos e despesas no SQLite para sincronizar depois. No mesmo chão, o FieldFlow coordena serviços rurais por eventos no RabbitMQ.",
    s3Primary: "Abrir Rodagem",
    s3Secondary: "FieldFlow",
    s4Title: "Conciliação de 4 horas em 15 minutos.",
    s4Body:
      "Para o Hortifruti Santa Luzia, em Belo Horizonte, unifiquei extratos PDF do Sicoob e do Banco do Brasil com boleto mTLS, Focus NFe e WhatsApp, levando boletos de 2 h para 10 min por dia. Hoje também atuo em sistemas Java na Business Tec.",
    s4Action: "Abrir Hortifruti SL",
    s5Title: "Sete doenças foliares medidas em campo.",
    s5Body:
      "O AtlasLeaf classifica folhas de soja com EfficientNet-V2-S em PyTorch e ONNX: 95,3% de acurácia em câmera nunca vista e 84,4% fora do país. Quando a confiança cai abaixo do limiar, pede revisão em vez de chutar.",
    s5Action: "Abrir AtlasLeaf",
    s6Title: "Da órbita ao código em produção.",
    s6Body:
      "Estudante de Engenharia de Software na PUC Minas (dez 2027). Além das escalas físicas, construí o Biblioo (71 testes de carga em k6), o benchmark isolado llm-bench e o timer nativo Enki em Rust.",
    s6AllProjects: "Todos os projetos",
    s6Resume: "Currículos e contato",
    s6Original: "Versão original",
    s6Meta: "Belo Horizonte, MG · origem no oeste da Bahia · PT nativo e EN técnico",
    dlgProjectsTitle: "Todos os projetos",
    dlgProjectsSub: "Ordenados da órbita ao código. Clique em qualquer entrada para abrir o case completo.",
    dlgProjectsSubData: "Ordenados pela lente de dados e IA (?lente=dados).",
    dlgNow: "Agora (/agora)",
    dlgColophon: "Sobre o site",
    dlgOriginal: "Comparar com Descida",
    dlgLang: "English",
    dlgProvenance:
      "Origem das imagens: cena orbital baseada em NASA EPIC/DSCOVR (28 dez 2021); oeste da Bahia em Sentinel-2 cloudless 2016 (EOX, CC BY 4.0); lavoura em foto de drone de Rafael Moura; folha de soja em foto real de Rafael Moura. Camadas 4K em múltiplos planos, ampliações e cenas ilustrativas (hortifruti e estúdio) geradas com Gemini Nano Banana 3.",
    dlgResumeTitle: "Currículos e contato",
    dlgResumeSub: "Estagiário de Desenvolvimento Java na Business Tec (remoto) · PUC Minas (dez 2027).",
    downloadPdf: "PDF",
    copyEmail: "Copiar e-mail",
    copied: "E-mail copiado para a área de transferência.",
    copyFailed: "Não foi possível copiar automaticamente. Use o botão de e-mail ao lado.",
    sendEmail: "Abrir e-mail",
    close: "Fechar",
    returnTop: "Voltar ao início",
  },
  en: {
    brand: "Rafael Moura",
    navProjects: "Projects",
    navResume: "Résumé",
    coverTitle: "Rafael Moura",
    coverLead:
      "Software engineering: backend, applied AI, and forward-deployed engineering (FDE), from satellite to leaf.",
    coverResume: "Download résumé",
    coverProjects: "View projects",
    s2Title: "Only the clear pixels per plot.",
    s2Body:
      "From 786 km up, argos-ndvi reads Sentinel-2 via HTTP range requests and skips cloudy scenes before downloading bands. Built with FastAPI, time-series stats, and QGIS-ready exports.",
    s2Action: "Open argos-ndvi",
    s3Title: "Trucks on the road, zero signal.",
    s3Body:
      "Across western Bahia fields coverage drops out, so Rodagem writes trips, fuel, and expenses to local SQLite and syncs in batches later. Beside it, FieldFlow runs rural service hiring over RabbitMQ events.",
    s3Primary: "Open Rodagem",
    s3Secondary: "FieldFlow",
    s4Title: "Four hours of reconciliation in 15 minutes.",
    s4Body:
      "For Hortifruti Santa Luzia in Belo Horizonte, I unified Sicoob and Banco do Brasil PDF statements with mTLS billing, Focus NFe, and WhatsApp, cutting daily invoices from 2 h to 10 min. Today I also intern on live Java portals at Business Tec.",
    s4Action: "Open Hortifruti SL",
    s5Title: "Seven soybean diseases measured in field.",
    s5Body:
      "AtlasLeaf classifies soybean leaves with EfficientNet-V2-S in PyTorch and ONNX: 95.3% accuracy on an unseen camera and 84.4% across regions. Below its calibrated threshold, it asks for review instead of guessing.",
    s5Action: "Open AtlasLeaf",
    s6Title: "From orbit down to production code.",
    s6Body:
      "Software Engineering student at PUC Minas (Dec 2027). Beyond physical scales, I built Biblioo (71 k6 load tests), the isolated llm-bench runner, and Enki, a native focus app in Rust.",
    s6AllProjects: "All projects",
    s6Resume: "Résumés and contact",
    s6Original: "Original version",
    s6Meta: "Belo Horizonte, Brazil · raised in western Bahia · PT native, EN working",
    dlgProjectsTitle: "All projects",
    dlgProjectsSub: "Ordered from orbit to code. Open any row for the full engineering write-up.",
    dlgProjectsSubData: "Ordered by the data and AI lens (?lente=dados).",
    dlgNow: "Now (/en/now)",
    dlgColophon: "Colophon",
    dlgOriginal: "Compare with Descida",
    dlgLang: "Português",
    dlgProvenance:
      "Image provenance: orbital scene grounded in NASA EPIC/DSCOVR (28 Dec 2021); western Bahia grounded in Sentinel-2 cloudless 2016 (EOX, CC BY 4.0); farm field upscaled from Rafael Moura's drone photo; soybean leaf grounded in Rafael Moura's field photo. Multi-plane 4K RGBA layers and illustrative scenes (market counter and night studio) generated with Gemini Nano Banana 3.",
    dlgResumeTitle: "Résumés and contact",
    dlgResumeSub: "Java Software Engineering Intern at Business Tec (remote) · PUC Minas (Dec 2027).",
    downloadPdf: "PDF",
    copyEmail: "Copy email",
    copied: "Email copied to clipboard.",
    copyFailed: "Could not copy automatically. Use the email button next to it.",
    sendEmail: "Send email",
    close: "Close",
    returnTop: "Back to top",
  },
} as const;

/* ── Component ──────────────────────────────────────────────────────────── */

export function DescidaParallax({ idioma = "pt" }: { idioma?: Idioma }) {
  const t = COPY[idioma];
  const en = idioma === "en";
  const { perfil, projetos } = conteudo[idioma];

  const [dataLens, setDataLens] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "err">("idle");

  const sortedProjects = useMemo(() => {
    const list = [...projetos];
    if (dataLens) {
      return list.sort((a, b) => DATA_ORDER.indexOf(a.slug) - DATA_ORDER.indexOf(b.slug));
    }
    return list.sort((a, b) => SCALE_ORDER.indexOf(a.escala) - SCALE_ORDER.indexOf(b.escala));
  }, [projetos, dataLens]);

  const spacerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  const sceneRefs = useRef<(HTMLDivElement | null)[]>([]);
  const coverTitleRef = useRef<HTMLHeadingElement>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);

  const projectsDialogRef = useRef<HTMLDialogElement>(null);
  const resumeDialogRef = useRef<HTMLDialogElement>(null);

  const openProjectsDialog = () => {
    const params = new URLSearchParams(window.location.search);
    setDataLens(params.get("lente") === "dados" || params.get("area") === "dados");
    const dlg = projectsDialogRef.current;
    if (!dlg || dlg.open) return;
    dlg.showModal();
  };

  const openResumeDialog = () => {
    const dlg = resumeDialogRef.current;
    if (!dlg || dlg.open) return;
    dlg.showModal();
  };

  const closeDialog = (ref: React.RefObject<HTMLDialogElement | null>) => {
    const dlg = ref.current;
    if (!dlg || !dlg.open) return;
    dlg.close();
  };

  const handleCopyEmail = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(perfil.links.email);
      setCopyState("ok");
    } catch {
      setCopyState("err");
    }
  };

  const scrollToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  useEffect(() => {
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;

    /* Prevent root h-full + smooth-scroll fixed-stage offset bugs on tall scroll tracks */
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlHeight = htmlEl.style.height;
    const prevHtmlScroll = htmlEl.style.scrollBehavior;
    const prevHtmlBg = htmlEl.style.backgroundColor;
    const prevBodyBg = bodyEl.style.backgroundColor;
    htmlEl.style.height = "auto";
    htmlEl.style.scrollBehavior = "auto";
    htmlEl.style.backgroundColor = "#090d13";
    bodyEl.style.backgroundColor = "#090d13";

    const layers: Record<string, HTMLImageElement | null> = {};
    canvasEl.querySelectorAll<HTMLImageElement>("[data-layer]").forEach((img) => {
      const key = img.dataset.layer;
      if (key) layers[key] = img;
    });
    const wipes: Record<string, HTMLImageElement | null> = {};
    canvasEl.querySelectorAll<HTMLImageElement>("[data-wipe]").forEach((img) => {
      const key = img.dataset.wipe;
      if (key) wipes[key] = img;
    });

    const params = new URLSearchParams(window.location.search);
    const isScreenshot = params.get("screenshot") === "1";
    const forceReduced = params.get("reducedMotion") === "1";
    const rawP = params.get("p");
    const fixedP = rawP !== null && rawP !== "" && Number.isFinite(Number(rawP)) ? clamp(Number(rawP)) : null;

    const handleHash = () => {
      if (window.location.hash === "#indice") {
        const p = new URLSearchParams(window.location.search);
        setDataLens(p.get("lente") === "dados" || p.get("area") === "dados");
        projectsDialogRef.current?.showModal();
      }
      if (window.location.hash === "#contato") resumeDialogRef.current?.showModal();
    };
    if (!isScreenshot) handleHash();
    window.addEventListener("hashchange", handleHash);

    const mediaReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mediaCoarse = window.matchMedia("(pointer: coarse)");

    if (isScreenshot && loaderRef.current) {
      loaderRef.current.classList.add("px-loader-instant");
    }

    /* Resize shared 16:9 cover canvas with 8% overscan */
    const sizeCanvas = () => {
      const c = canvasRef.current;
      if (!c) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scale = Math.max(vw / 1920, vh / 1080) * 1.08;
      c.style.width = `${(1920 * scale).toFixed(2)}px`;
      c.style.height = `${(1080 * scale).toFixed(2)}px`;
    };
    sizeCanvas();

    let targetP = fixedP ?? 0;
    let currentP = targetP;
    let targetMx = 0;
    let targetMy = 0;
    let currentMx = 0;
    let currentMy = 0;
    let rafId = 0;
    let disposed = false;

    const readScrollP = (): number => {
      if (fixedP !== null && isScreenshot) return fixedP;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return clamp(window.scrollY / maxScroll);
    };

    if (fixedP !== null) {
      if (!isScreenshot) {
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo({ top: Math.round(fixedP * maxScroll), behavior: "instant" });
      }
      targetP = fixedP;
      currentP = fixedP;
    } else {
      targetP = readScrollP();
      currentP = targetP;
    }

    /* Pure reversible render of all 6 scenes, Z-sandwiched title, 5 wipes, header & beats */
    const render = (p: number, mx: number, my: number, reduced: boolean) => {
      const pmx = reduced ? 0 : mx;
      const pmy = reduced ? 0 : my;

      /* Active scene visibility windows (strictly gated, zero pre-wipe flashes!) */
      const showS1 = p < T1.swap;
      const showS2 = p >= T1.swap && p < T2.end;
      const showS3 = p > T2.start && p < T3.end;
      const showS4 = p > T3.start && p < T4.swap;
      const showS5 = p >= T4.swap && p < T5.end;
      const showS6 = p > T5.start;

      const sEl = sceneRefs.current;
      const L = layers;
      const W = wipes;

      /* ── Scene 1: Orbital Horizon (Cover) ──────────────────────────── */
      setVisible(sEl[0], showS1);
      if (showS1) {
        const u = reduced ? 0 : smooth(ramp(p, 0, T1.start));
        const scScene = lerp(1.02, 1.12, u);
        const sx = lerp(0, 0.4, u) + pmx * -0.55;
        const sy = lerp(0, -1.8, u) + pmy * -0.45;
        setVisible(L.s1Scene, true);
        setTransform(L.s1Scene, `translate3d(${sx.toFixed(3)}%, ${sy.toFixed(3)}%, 0) scale(${scScene.toFixed(4)})`);

        /* Giant Z-sandwiched cover title (sits between s1-scene atmospheric glow & s1-mid Earth limb) */
        const titleEl = coverTitleRef.current;
        if (titleEl) {
          const titleFade = reduced ? 1 : 1 - smooth(ramp(p, 0.068, 0.12));
          const titleY = reduced ? 0 : lerp(0, -14, u);
          const titleS = reduced ? 1 : lerp(1, 0.93, u);
          const tx = pmx * 0.45;
          const ty = titleY + pmy * 0.35;
          titleEl.style.opacity = titleFade.toFixed(4);
          titleEl.style.visibility = titleFade > 0.01 ? "visible" : "hidden";
          titleEl.style.transform = `translate3d(${tx.toFixed(3)}%, ${ty.toFixed(3)}%, 0) scale(${titleS.toFixed(4)})`;
        }

        /* Earth limb dome (bottom/left/right anchored: clamp inward so cut seams never show) */
        const midS = lerp(1.03, 1.18, u);
        const midX = pmx * 0.95;
        const midY = Math.max(-1.2, lerp(0, -1.2, u)) + pmy * 0.7;
        setVisible(L.s1Mid, true);
        setTransform(L.s1Mid, `translate3d(${midX.toFixed(3)}%, ${midY.toFixed(3)}%, 0) scale(${midS.toFixed(4)})`);

        /* Near spacecraft optical baffle (right/bottom anchored, subtle bokeh, tucked slightly outward) */
        const nearS = lerp(1.02, 1.24, u);
        const nearX = Math.max(0.4, lerp(3.5, 16.0, u) + pmx * 1.85);
        const nearY = Math.max(0.4, lerp(3.0, 14.0, u) + pmy * 1.45);
        const nearBlur = reduced ? 0 : lerp(0.9, 4.2, u);
        setVisible(L.s1Near, true);
        setTransform(L.s1Near, `translate3d(${nearX.toFixed(3)}%, ${nearY.toFixed(3)}%, 0) scale(${nearS.toFixed(4)})`, nearBlur);
      } else {
        setVisible(L.s1Scene, false);
        setVisible(L.s1Mid, false);
        setVisible(L.s1Near, false);
        if (coverTitleRef.current) coverTitleRef.current.style.visibility = "hidden";
      }

      /* ── Scene 2: 786 km Sentinel-2 (argos-ndvi) ───────────────────── */
      setVisible(sEl[1], showS2);
      if (showS2) {
        const u = reduced ? 0.45 : smooth(ramp(p, T1.swap, T2.start));
        const scS = lerp(1.04, 1.17, u);
        const sx = lerp(-1.2, 1.4, u) + pmx * -0.5;
        const sy = lerp(0.8, -1.6, u) + pmy * -0.45;
        setVisible(L.s2Scene, true);
        setTransform(L.s2Scene, `translate3d(${sx.toFixed(3)}%, ${sy.toFixed(3)}%, 0) scale(${scS.toFixed(4)})`);

        /* Bottom-right nadir cumulus cluster (anchored right, bottom) */
        const midX = Math.max(0.2, lerp(2.5, 12.5, u) + pmx * 1.1);
        const midY = Math.max(0.2, lerp(2.0, 10.5, u) + pmy * 0.9);
        setVisible(L.s2Mid, true);
        setTransform(L.s2Mid, `translate3d(${midX.toFixed(3)}%, ${midY.toFixed(3)}%, 0) scale(${lerp(1.02, 1.14, u).toFixed(4)})`);

        /* Top-right near cloud ridge: smoothly exits offscreen by T2.start so active 4K textures <= 6 during T2 */
        const exit2 = reduced ? 0 : smooth(ramp(p, 0.295, T2.start));
        const showS2Near = p < T2.start;
        setVisible(L.s2Near, showS2Near);
        if (showS2Near) {
          const nearX = Math.max(0.2, lerp(4.0, 11.0, u) + exit2 * 30 + pmx * 2.1);
          const nearY = Math.min(-0.2, lerp(-2.5, -9.0, u) - exit2 * 34 + pmy * 1.5);
          setTransform(L.s2Near, `translate3d(${nearX.toFixed(3)}%, ${nearY.toFixed(3)}%, 0) scale(${lerp(1.04, 1.18, u).toFixed(4)})`, reduced ? 0 : 0.8);
        }
      } else {
        setVisible(L.s2Scene, false);
        setVisible(L.s2Mid, false);
        setVisible(L.s2Near, false);
      }

      /* ── Scene 3: 12 km Western Bahia Farm & Road (Rodagem) ────────── */
      setVisible(sEl[2], showS3);
      if (showS3) {
        const u = reduced ? 0.45 : smooth(ramp(p, T2.end, T3.start));
        /* Pan base drone photo down inside overscan so flat horizon drops to ~56% (generous bright pale-sky pocket!) */
        const scS = lerp(1.14, 1.22, u);
        const sx = lerp(1.2, -1.6, u) + pmx * -0.5;
        const sy = lerp(5.4, 4.0, u) + pmy * -0.4;
        setVisible(L.s3Scene, true);
        setTransform(L.s3Scene, `translate3d(${sx.toFixed(3)}%, ${sy.toFixed(3)}%, 0) scale(${scS.toFixed(4)})`);

        /* Blue DAF grain truck centered squarely on the diagonal red dirt road vector */
        const truckScale = lerp(0.54, 0.44, u);
        const truckX = lerp(14.6, 6.2, u) + pmx * 0.55;
        const truckY = lerp(22.8, 14.4, u) + pmy * 0.4;
        setVisible(L.s3Mid, true);
        setTransform(L.s3Mid, `translate3d(${truckX.toFixed(3)}%, ${truckY.toFixed(3)}%, 0) scale(${truckScale.toFixed(4)})`);

        /* Bottom-left eucalyptus treetop canopy: glides cleanly off left/bottom by T3.start (keeps <= 6 textures in T3) */
        const exit3 = reduced ? 0 : smooth(ramp(p, 0.485, T3.start));
        const showS3Near = p < T3.start;
        setVisible(L.s3Near, showS3Near);
        if (showS3Near) {
          const nearX = Math.min(-0.4, lerp(-3.0, -10.5, u) - exit3 * 28 + pmx * 2.1);
          const nearY = Math.max(0.4, lerp(4.5, 11.5, u) + exit3 * 30 + pmy * 1.4);
          setTransform(L.s3Near, `translate3d(${nearX.toFixed(3)}%, ${nearY.toFixed(3)}%, 0) scale(${lerp(1.04, 1.16, u).toFixed(4)})`, reduced ? 0 : 1.0);
        }

        /* Lock incoming clip-path strictly inside T2's opaque horizontal cloud band */
        if (p < T2.end) {
          const wt = smooth(ramp(p, T2.start, T2.end));
          const bandTy = lerp(78, -74, wt);
          const spineY = clamp(T2_SPINE_Y + bandTy, 0, 100);
          sEl[2]!.style.clipPath = `inset(${spineY.toFixed(3)}% 0 0 0)`;
        } else if (sEl[2]!.style.clipPath) {
          sEl[2]!.style.clipPath = "";
        }
      } else {
        setVisible(L.s3Scene, false);
        setVisible(L.s3Mid, false);
        setVisible(L.s3Near, false);
        if (sEl[2]) sEl[2].style.clipPath = "";
      }

      /* ── Scene 4: 1 m Hortifruti Santa Luzia Counter (BH) ──────────── */
      setVisible(sEl[3], showS4);
      if (showS4) {
        const u = reduced ? 0.45 : smooth(ramp(p, T3.end, T4.start));
        const scS = lerp(1.05, 1.15, u);
        const sx = lerp(1.8, -1.6, u) + pmx * -0.5;
        const sy = lerp(0.5, -0.8, u) + pmy * -0.4;
        setVisible(L.s4Scene, true);
        setTransform(L.s4Scene, `translate3d(${sx.toFixed(3)}%, ${sy.toFixed(3)}%, 0) scale(${scS.toFixed(4)})`);

        /* Closer foreground timber counter with kraft ledger, receipt roll & limes (anchored right, bottom) */
        const midX = Math.max(0.5, lerp(4.5, 1.2, u) + pmx * 1.25);
        const midY = Math.max(0.5, lerp(5.0, 1.8, u) + pmy * 0.9);
        setVisible(L.s4Mid, true);
        setTransform(L.s4Mid, `translate3d(${midX.toFixed(3)}%, ${midY.toFixed(3)}%, 0) scale(${lerp(1.03, 1.13, u).toFixed(4)})`);

        /* Near enamel pendant lamp & far-right doorway timber post (anchored right, top, bottom) */
        const nearX = Math.max(0.2, lerp(4.2, 0.8, u) + pmx * 2.2);
        const nearY = Math.min(-0.2, lerp(-5.6, -8.4, u) + pmy * 1.1);
        setVisible(L.s4Near, true);
        setTransform(L.s4Near, `translate3d(${nearX.toFixed(3)}%, ${nearY.toFixed(3)}%, 0) scale(${lerp(1.04, 1.14, u).toFixed(4)})`, reduced ? 0 : 0.75);

        /* Lock incoming clip-path strictly inside T3's opaque vertical timber column */
        if (p < T3.end) {
          const wt = smooth(ramp(p, T3.start, T3.end));
          const colTx = lerp(72, -72, wt);
          const spineX = clamp(T3_SPINE_X + colTx, 0, 100);
          sEl[3]!.style.clipPath = `inset(0 0 0 ${spineX.toFixed(3)}%)`;
        } else if (sEl[3]!.style.clipPath) {
          sEl[3]!.style.clipPath = "";
        }
      } else {
        setVisible(L.s4Scene, false);
        setVisible(L.s4Mid, false);
        setVisible(L.s4Near, false);
        if (sEl[3]) sEl[3].style.clipPath = "";
      }

      /* ── Scene 5: 10 cm Soybean Leaf Macro (AtlasLeaf) ─────────────── */
      setVisible(sEl[4], showS5);
      if (showS5) {
        const u = reduced ? 0.45 : smooth(ramp(p, T4.swap, T5.start));
        const scS = lerp(1.06, 1.16, u);
        const sx = lerp(-1.4, 1.4, u) + pmx * -0.55;
        const sy = lerp(1.0, -1.2, u) + pmy * -0.45;
        setVisible(L.s5Scene, true);
        setTransform(L.s5Scene, `translate3d(${sx.toFixed(3)}%, ${sy.toFixed(3)}%, 0) scale(${scS.toFixed(4)})`);

        /* Razor-sharp trifoliate soybean leaf with chlorosis (petiole bled cleanly off bottom edge!) */
        const midX = Math.max(0.0, lerp(3.5, 0.2, u) + pmx * 1.35);
        const midY = Math.max(2.2, lerp(6.8, 2.8, u) + pmy * 1.0);
        const midRot = reduced ? 0 : lerp(1.4, -1.2, u);
        setVisible(L.s5Mid, true);
        setTransform(
          L.s5Mid,
          `translate3d(${midX.toFixed(3)}%, ${midY.toFixed(3)}%, 0) scale(${lerp(1.05, 1.15, u).toFixed(4)}) rotate(${midRot.toFixed(2)}deg)`
        );

        /* Soft bokeh lower-left soybean leaves (tucked well below copy; exits by T5.start so <= 6 textures in T5) */
        const exit5 = reduced ? 0 : smooth(ramp(p, 0.85, T5.start));
        const showS5Near = p < T5.start;
        setVisible(L.s5Near, showS5Near);
        if (showS5Near) {
          const nearX = Math.min(-1.0, lerp(-7.5, -13.5, u) - exit5 * 22 + pmx * 2.2);
          const nearY = Math.max(6.0, lerp(16.5, 22.0, u) + exit5 * 30 + pmy * 1.5);
          setTransform(L.s5Near, `translate3d(${nearX.toFixed(3)}%, ${nearY.toFixed(3)}%, 0) scale(${lerp(1.02, 1.14, u).toFixed(4)})`, reduced ? 0 : 1.4);
        }
      } else {
        setVisible(L.s5Scene, false);
        setVisible(L.s5Mid, false);
        setVisible(L.s5Near, false);
      }

      /* ── Scene 6: Finale — Nocturnal BH Studio (Code & Contact) ────── */
      setVisible(sEl[5], showS6);
      if (showS6) {
        const u = reduced ? 0.7 : smooth(ramp(p, T5.end, 1.0));
        const scS = lerp(1.08, 1.03, u);
        const sx = lerp(-1.2, 0.2, u) + pmx * -0.45;
        const sy = lerp(1.0, 0.0, u) + pmy * -0.35;
        setVisible(L.s6Scene, true);
        setTransform(L.s6Scene, `translate3d(${sx.toFixed(3)}%, ${sy.toFixed(3)}%, 0) scale(${scS.toFixed(4)})`);

        /* Closer foreground oiled-walnut desk & open-back headphones (tucked right so left dark wall stays clean) */
        const midX = Math.max(3.5, lerp(10.8, 7.2, u) + pmx * 1.15);
        const midY = Math.max(0.8, lerp(4.4, 1.4, u) + pmy * 0.8);
        setVisible(L.s6Mid, true);
        setTransform(L.s6Mid, `translate3d(${midX.toFixed(3)}%, ${midY.toFixed(3)}%, 0) scale(${lerp(1.02, 1.08, u).toFixed(4)})`);

        /* Far-right walnut shelf & indigo linen curtain reveal */
        const nearX = Math.max(0.5, lerp(4.8, 2.2, u) + pmx * 1.9);
        const nearY = pmy * 0.7;
        setVisible(L.s6Near, true);
        setTransform(L.s6Near, `translate3d(${nearX.toFixed(3)}%, ${nearY.toFixed(3)}%, 0) scale(1.06)`, reduced ? 0 : 0.7);

        /* Lock incoming clip-path strictly inside T5's opaque horizontal walnut slab */
        if (p < T5.end) {
          const wt = smooth(ramp(p, T5.start, T5.end));
          const bandTy = lerp(70, -70, wt);
          const spineY = clamp(T5_SPINE_Y + bandTy, 0, 100);
          sEl[5]!.style.clipPath = `inset(${spineY.toFixed(3)}% 0 0 0)`;
        } else if (sEl[5]!.style.clipPath) {
          sEl[5]!.style.clipPath = "";
        }
      } else {
        setVisible(L.s6Scene, false);
        setVisible(L.s6Mid, false);
        setVisible(L.s6Near, false);
        if (sEl[5]) sEl[5].style.clipPath = "";
      }

      /* ── Physical Transition Wipes (T1..T5) ────────────────────────── */
      /* T1: Symmetrical parting cumulus clouds (solid overlap 41.5%..57.5% at scale 1.48 when closed) */
      const inT1 = p > T1.start && p < T1.end;
      setVisible(W.t1L, inT1);
      setVisible(W.t1R, inT1);
      if (inT1) {
        const wt = ramp(p, T1.start, T1.end);
        const closeU = wt < 0.45 ? smooth(wt / 0.45) : wt <= 0.55 ? 1 : 1 - smooth((wt - 0.55) / 0.45);
        const offset = lerp(70, 0, closeU);
        const s = 1.48;
        const blur = reduced ? 0 : lerp(2.0, 0.0, closeU);
        setTransform(W.t1L, `translate3d(${(-offset).toFixed(3)}%, 0, 0) scale(${s})`, blur);
        setTransform(W.t1R, `translate3d(${offset.toFixed(3)}%, 0, 0) scale(${s})`, blur);
      }

      /* T2: Horizontal overcast cloud deck (Bottom -> Top) */
      const inT2 = p > T2.start && p < T2.end;
      setVisible(W.t2, inT2);
      if (inT2) {
        const wt = smooth(ramp(p, T2.start, T2.end));
        const bandTy = lerp(78, -74, wt);
        setTransform(W.t2, `translate3d(0, ${bandTy.toFixed(3)}%, 0) scale(1.06)`);
      }

      /* T3: Vertical rustic hardwood column (Right -> Left) */
      const inT3 = p > T3.start && p < T3.end;
      setVisible(W.t3, inT3);
      if (inT3) {
        const wt = smooth(ramp(p, T3.start, T3.end));
        const colTx = lerp(72, -72, wt);
        setTransform(W.t3, `translate3d(${colTx.toFixed(3)}%, 0, 0) scale(1.06)`);
      }

      /* T4: Symmetrical parting living soybean foliage (solid overlap 44%..54% at scale 1.80 when closed) */
      const inT4 = p > T4.start && p < T4.end;
      setVisible(W.t4L, inT4);
      setVisible(W.t4R, inT4);
      if (inT4) {
        const wt = ramp(p, T4.start, T4.end);
        const closeU = wt < 0.45 ? smooth(wt / 0.45) : wt <= 0.55 ? 1 : 1 - smooth((wt - 0.55) / 0.45);
        const offset = lerp(78, 0, closeU);
        const s = 1.8;
        setTransform(W.t4L, `translate3d(${(-offset).toFixed(3)}%, 0, 0) scale(${s})`);
        setTransform(W.t4R, `translate3d(${offset.toFixed(3)}%, 0, 0) scale(${s})`);
      }

      /* T5: Horizontal oiled-walnut workbench slab (Bottom -> Top) */
      const inT5 = p > T5.start && p < T5.end;
      setVisible(W.t5, inT5);
      if (inT5) {
        const wt = smooth(ramp(p, T5.start, T5.end));
        const bandTy = lerp(70, -70, wt);
        setTransform(W.t5, `translate3d(0, ${bandTy.toFixed(3)}%, 0) scale(1.06)`);
      }

      /* ── Minimal Corner Header: strictly hidden at p = 0, crisp reveal once scrolling starts ── */
      const hdr = headerRef.current;
      if (hdr) {
        const hOp = smooth(ramp(p, 0.022, 0.048));
        const hVis = hOp > 0.01;
        hdr.style.opacity = hOp.toFixed(4);
        hdr.style.visibility = hVis ? "visible" : "hidden";
        hdr.toggleAttribute("inert", hOp < 0.5);
        const overT1Cloud = p >= 0.158 && p <= 0.184;
        const isLightSky = overT1Cloud || (p >= T2.start + 0.048 && p < T3.end - 0.014);
        hdr.dataset.tone = isLightSky ? "light" : "dark";
      }

      /* ── Text Beats (one calm beat per scene, fully faded before wipes hit) ── */
      const b = beatRefs.current;
      const b1 = 1 - smooth(ramp(p, 0.072, 0.12));
      setBeatState(b[0], b1, reduced ? 0 : (1 - b1) * 18);

      const b2 = Math.min(smooth(ramp(p, 0.195, 0.225)), 1 - smooth(ramp(p, 0.3, 0.328)));
      setBeatState(b[1], b2, reduced ? 0 : (1 - b2) * 14);

      const b3 = Math.min(smooth(ramp(p, 0.385, 0.415)), 1 - smooth(ramp(p, 0.49, 0.518)));
      setBeatState(b[2], b3, reduced ? 0 : (1 - b3) * 14);

      const b4 = Math.min(smooth(ramp(p, 0.575, 0.605)), 1 - smooth(ramp(p, 0.68, 0.708)));
      setBeatState(b[3], b4, reduced ? 0 : (1 - b4) * 14);

      const b5 = Math.min(smooth(ramp(p, 0.765, 0.795)), 1 - smooth(ramp(p, 0.855, 0.878)));
      setBeatState(b[4], b5, reduced ? 0 : (1 - b5) * 14);

      const b6 = smooth(ramp(p, 0.925, 0.955));
      setBeatState(b[5], b6, reduced ? 0 : (1 - b6) * 14);
    };

    const tick = () => {
      rafId = 0;
      if (disposed) return;
      const reduced = forceReduced || mediaReduced.matches;
      if (isScreenshot || reduced) {
        currentP = targetP;
        currentMx = 0;
        currentMy = 0;
      } else {
        currentP += (targetP - currentP) * 0.16;
        currentMx += (targetMx - currentMx) * 0.1;
        currentMy += (targetMy - currentMy) * 0.1;
      }
      render(currentP, currentMx, currentMy, reduced);

      const needsMore =
        !isScreenshot &&
        !reduced &&
        (Math.abs(targetP - currentP) > 0.00015 ||
          Math.abs(targetMx - currentMx) > 0.001 ||
          Math.abs(targetMy - currentMy) > 0.001);
      if (needsMore) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const schedule = () => {
      if (!rafId && !disposed) rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (isScreenshot && fixedP !== null) return;
      targetP = readScrollP();
      schedule();
    };

    const onResize = () => {
      sizeCanvas();
      if (!(isScreenshot && fixedP !== null)) targetP = readScrollP();
      schedule();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isScreenshot || forceReduced || mediaReduced.matches || mediaCoarse.matches) return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      targetMx = (e.clientX / vw - 0.5) * 2;
      targetMy = (e.clientY / vh - 0.5) * 2;
      schedule();
    };

    const onPointerLeave = () => {
      targetMx = 0;
      targetMy = 0;
      schedule();
    };

    /* Initial synchronous frame */
    render(currentP, 0, 0, forceReduced || mediaReduced.matches);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    mediaReduced.addEventListener("change", schedule);

    /* Wait for an <img> via complete/naturalWidth (load + error + timeout), never blocking on decode() */
    const waitImg = (img: HTMLImageElement | null, timeoutMs = 6000) =>
      new Promise<void>((resolve) => {
        if (!img || (img.complete && img.naturalWidth > 0)) {
          resolve();
          return;
        }
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          img.removeEventListener("load", done);
          img.removeEventListener("error", done);
          resolve();
        };
        const timer = window.setTimeout(done, timeoutMs);
        img.addEventListener("load", done, { once: true });
        img.addEventListener("error", done, { once: true });
      });

    /* Warm-decode offscreen 4K layers staggered after Beat 0 boots */
    const warmDecodeAll = () => {
      const imgs = [
        ...Object.values(layers),
        ...Object.values(wipes),
      ].filter((n): n is HTMLImageElement => Boolean(n));
      let idx = 0;
      const next = () => {
        if (disposed || idx >= imgs.length) return;
        const img = imgs[idx++];
        if (typeof img.decode === "function") {
          img.decode().catch(() => undefined).finally(() => window.setTimeout(next, 24));
        } else {
          window.setTimeout(next, 16);
        }
      };
      next();
    };

    const boot = async () => {
      if (isScreenshot) {
        const visibleImgs = [
          ...Object.values(layers),
          ...Object.values(wipes),
        ].filter((img): img is HTMLImageElement => Boolean(img && img.style.visibility === "visible"));
        await Promise.all([
          ...visibleImgs.map((img) => waitImg(img, 12000)),
          document.fonts ? document.fonts.ready.catch(() => undefined) : Promise.resolve(),
        ]);
        if (disposed) return;
        sizeCanvas();
        render(currentP, 0, 0, forceReduced || mediaReduced.matches);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (!disposed) document.body.id = "screenshot-ready";
          });
        });
      } else {
        const beat0 = [layers.s1Scene, layers.s1Mid, layers.s1Near];
        await Promise.all(beat0.map((img) => waitImg(img, 4500)));
        if (disposed) return;
        if (loaderRef.current) loaderRef.current.dataset.ready = "true";
        warmDecodeAll();
      }
    };
    void boot();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", handleHash);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      mediaReduced.removeEventListener("change", schedule);
      htmlEl.style.height = prevHtmlHeight;
      htmlEl.style.scrollBehavior = prevHtmlScroll;
      htmlEl.style.backgroundColor = prevHtmlBg;
      bodyEl.style.backgroundColor = prevBodyBg;
      if (document.body.id === "screenshot-ready") document.body.removeAttribute("id");
    };
  }, []);

  return (
    <main id="conteudo" className="px-root">
      {/* Boot loader: gated on Beat-0 load+error+timeout; hidden immediately in ?screenshot=1 */}
      <div id="stage-loader" ref={loaderRef} className="px-loader" aria-hidden="true">
        <span className="px-loader-mark">{t.brand}</span>
      </div>

      {/* Minimal bar-free corner header: hidden + inert at p = 0, fades in on scroll */}
      <header ref={headerRef} className="px-header" data-tone="dark" inert>
        <button
          type="button"
          onClick={scrollToTop}
          className="px-brand brand-mark"
          aria-label={`${t.brand} - ${t.returnTop}`}
          data-qa-label="brand-mark"
        >
          {t.brand}
        </button>
        <div className="px-header-actions">
          <button
            type="button"
            onClick={openProjectsDialog}
            className="px-btn px-header-btn-secondary"
          >
            {t.navProjects}
          </button>
          <button
            type="button"
            onClick={openResumeDialog}
            className="px-btn px-btn-primary px-header-btn-primary"
          >
            {t.navResume}
          </button>
        </div>
      </header>

      {/* Fixed full-viewport 4K multi-plane stage */}
      <div className="px-stage">
        <div ref={canvasRef} className="px-canvas">
          {/* Scene 1: Orbital Horizon + Monumental Z-Sandwiched Title */}
          <div ref={(n) => { sceneRefs.current[0] = n; }} className="px-scene" style={{ zIndex: 1 }}>
            <img
              data-layer="s1Scene"
              src="/parallax/layers/s1-scene-3840.webp"
              alt=""
              width={3840}
              height={2160}
              loading="eager"
              fetchPriority="high"
              className="px-layer"
              style={{ zIndex: 1 }}
            />
            <div className="px-cover-title-wrap">
              <h1 ref={coverTitleRef} className="px-cover-title cover-title" data-qa-label="cover-title">
                {t.coverTitle}
              </h1>
            </div>
            <img
              data-layer="s1Mid"
              src="/parallax/layers/s1-mid-3840.webp"
              alt=""
              width={3840}
              height={2160}
              loading="eager"
              fetchPriority="high"
              className="px-layer"
              style={{ zIndex: 3 }}
            />
            <img
              data-layer="s1Near"
              src="/parallax/layers/s1-near-3840.webp"
              alt=""
              width={3840}
              height={2160}
              loading="eager"
              fetchPriority="high"
              className="px-layer"
              style={{ zIndex: 4 }}
            />
          </div>

          {/* Scene 2: 786 km Sentinel-2 Western Bahia (argos-ndvi) */}
          <div ref={(n) => { sceneRefs.current[1] = n; }} className="px-scene" style={{ zIndex: 2 }} aria-hidden="true">
            <img data-layer="s2Scene" src="/parallax/layers/s2-scene-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 1 }} />
            <img data-layer="s2Mid" src="/parallax/layers/s2-mid-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 2 }} />
            <img data-layer="s2Near" src="/parallax/layers/s2-near-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 3 }} />
          </div>

          {/* Scene 3: 12 km Western Bahia Farm & Road (Rodagem + FieldFlow) */}
          <div ref={(n) => { sceneRefs.current[2] = n; }} className="px-scene" style={{ zIndex: 3 }} aria-hidden="true">
            <img data-layer="s3Scene" src="/parallax/layers/s3-scene-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 1 }} />
            <img data-layer="s3Mid" src="/parallax/layers/s3-mid-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 2 }} />
            <img data-layer="s3Near" src="/parallax/layers/s3-near-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 3 }} />
          </div>

          {/* Scene 4: 1 m Hortifruti Santa Luzia Counter (Belo Horizonte) */}
          <div ref={(n) => { sceneRefs.current[3] = n; }} className="px-scene" style={{ zIndex: 4 }} aria-hidden="true">
            <img data-layer="s4Scene" src="/parallax/layers/s4-scene-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 1 }} />
            <img data-layer="s4Mid" src="/parallax/layers/s4-mid-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 2 }} />
            <img data-layer="s4Near" src="/parallax/layers/s4-near-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 3 }} />
          </div>

          {/* Scene 5: 10 cm Soybean Leaf Macro (AtlasLeaf) */}
          <div ref={(n) => { sceneRefs.current[4] = n; }} className="px-scene" style={{ zIndex: 5 }} aria-hidden="true">
            <img data-layer="s5Scene" src="/parallax/layers/s5-scene-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 1 }} />
            <img data-layer="s5Mid" src="/parallax/layers/s5-mid-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 2 }} />
            <img data-layer="s5Near" src="/parallax/layers/s5-near-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 3 }} />
          </div>

          {/* Scene 6: Finale — Nocturnal BH Studio */}
          <div ref={(n) => { sceneRefs.current[5] = n; }} className="px-scene" style={{ zIndex: 6 }} aria-hidden="true">
            <img data-layer="s6Scene" src="/parallax/layers/s6-scene-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 1 }} />
            <img data-layer="s6Mid" src="/parallax/layers/s6-mid-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 2 }} />
            <img data-layer="s6Near" src="/parallax/layers/s6-near-3840.webp" alt="" width={3840} height={2160} className="px-layer" style={{ zIndex: 3 }} />
          </div>

          {/* Physical One-Way & Parting Transition Wipes (strictly above scene stack) */}
          <img data-wipe="t1L" src="/parallax/layers/t1-clouds-left-3840.webp" alt="" width={3840} height={2160} className="px-wipe px-wipe-left" style={{ zIndex: 12 }} aria-hidden="true" />
          <img data-wipe="t1R" src="/parallax/layers/t1-clouds-right-3840.webp" alt="" width={3840} height={2160} className="px-wipe px-wipe-right" style={{ zIndex: 13 }} aria-hidden="true" />
          <img data-wipe="t2" src="/parallax/layers/t2-cloudband-3840.webp" alt="" width={3840} height={2160} className="px-wipe" style={{ zIndex: 14 }} aria-hidden="true" />
          <img data-wipe="t3" src="/parallax/layers/t3-column-3840.webp" alt="" width={3840} height={2160} className="px-wipe" style={{ zIndex: 15 }} aria-hidden="true" />
          <img data-wipe="t4L" src="/parallax/layers/t4-leaves-left-3840.webp" alt="" width={3840} height={2160} className="px-wipe px-wipe-left" style={{ zIndex: 16 }} aria-hidden="true" />
          <img data-wipe="t4R" src="/parallax/layers/t4-leaves-right-3840.webp" alt="" width={3840} height={2160} className="px-wipe px-wipe-right" style={{ zIndex: 17 }} aria-hidden="true" />
          <img data-wipe="t5" src="/parallax/layers/t5-deskband-3840.webp" alt="" width={3840} height={2160} className="px-wipe" style={{ zIndex: 18 }} aria-hidden="true" />
        </div>
      </div>

      {/* Story Copy Beats (1 per scene, clean negative-space pockets, zero eyebrows) */}
      <div className="px-beats">
        {/* Beat 0: Cover identity strip below the glowing orbital limb */}
        <div ref={(n) => { beatRefs.current[0] = n; }} className="px-beat">
          <div className="px-copy px-cover-footer">
            <p className="px-cover-lead">{t.coverLead}</p>
            <div className="px-actions">
              <button
                type="button"
                onClick={openResumeDialog}
                className="px-btn px-btn-primary"
              >
                {t.coverResume}
              </button>
              <button
                type="button"
                onClick={openProjectsDialog}
                className="px-btn px-btn-outline-light"
              >
                {t.coverProjects}
              </button>
            </div>
          </div>
        </div>

        {/* Beat 1: 786 km argos-ndvi */}
        <div ref={(n) => { beatRefs.current[1] = n; }} className="px-beat" inert>
          <section className="px-copy px-pocket px-pocket-s2" aria-labelledby="px-s2-title">
            <h2 id="px-s2-title" className="px-h2">{t.s2Title}</h2>
            <p className="px-body">{t.s2Body}</p>
            <div className="px-actions">
              <Link href={caminhoDoCase(idioma, "argos-ndvi")} className="px-btn px-btn-primary">
                {t.s2Action}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        {/* Beat 2: 12 km Rodagem + FieldFlow (dark ink over calm bright overcast sky) */}
        <div ref={(n) => { beatRefs.current[2] = n; }} className="px-beat" inert>
          <section className="px-copy px-pocket px-pocket-s3" aria-labelledby="px-s3-title">
            <h2 id="px-s3-title" className="px-h2">{t.s3Title}</h2>
            <p className="px-body">{t.s3Body}</p>
            <div className="px-actions">
              <Link href={caminhoDoCase(idioma, "rodagem")} className="px-btn px-btn-dark">
                {t.s3Primary}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href={caminhoDoCase(idioma, "fieldflow")} className="px-btn px-btn-outline-dark">
                {t.s3Secondary}
              </Link>
            </div>
          </section>
        </div>

        {/* Beat 3: 1 m Hortifruti Santa Luzia + Business Tec */}
        <div ref={(n) => { beatRefs.current[3] = n; }} className="px-beat" inert>
          <section className="px-copy px-pocket px-pocket-s4" aria-labelledby="px-s4-title">
            <h2 id="px-s4-title" className="px-h2">{t.s4Title}</h2>
            <p className="px-body">{t.s4Body}</p>
            <div className="px-actions">
              <Link href={caminhoDoCase(idioma, "hortifruti-santa-luzia")} className="px-btn px-btn-primary">
                {t.s4Action}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        {/* Beat 4: 10 cm AtlasLeaf */}
        <div ref={(n) => { beatRefs.current[4] = n; }} className="px-beat" inert>
          <section className="px-copy px-pocket px-pocket-s5 px-pocket-veil" aria-labelledby="px-s5-title">
            <h2 id="px-s5-title" className="px-h2">{t.s5Title}</h2>
            <p className="px-body">{t.s5Body}</p>
            <div className="px-actions">
              <Link href={caminhoDoCase(idioma, "atlasleaf")} className="px-btn px-btn-primary">
                {t.s5Action}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>

        {/* Beat 5: Finale — Nocturnal BH Studio */}
        <div ref={(n) => { beatRefs.current[5] = n; }} className="px-beat" inert>
          <section className="px-copy px-pocket px-pocket-s6" aria-labelledby="px-s6-title">
            <h2 id="px-s6-title" className="px-h2">{t.s6Title}</h2>
            <p className="px-body">{t.s6Body}</p>
            <div className="px-finale-projects">
              <Link href={caminhoDoCase(idioma, "biblioo")} className="px-chip-link">
                Biblioo
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link href={caminhoDoCase(idioma, "llm-bench")} className="px-chip-link">
                llm-bench
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link href={caminhoDoCase(idioma, "enki")} className="px-chip-link">
                Enki
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="px-actions">
              <button
                type="button"
                onClick={openProjectsDialog}
                className="px-btn px-btn-primary"
              >
                {t.s6AllProjects}
              </button>
              <button
                type="button"
                onClick={openResumeDialog}
                className="px-btn px-btn-outline-light"
              >
                {t.s6Resume}
              </button>
              <Link href={caminhoDaHome(idioma)} className="px-btn px-btn-outline-light">
                {t.s6Original}
              </Link>
            </div>
            <p className="px-finale-meta">{t.s6Meta}</p>
          </section>
        </div>
      </div>

      {/* Scroll spacer driving pure progress p in 0..1 */}
      <div ref={spacerRef} className="px-spacer" aria-hidden="true" />

      {/* Native <dialog>: Complete Project Index + Provenance */}
      <dialog
        ref={projectsDialogRef}
        id="dialog-projetos"
        className="px-dialog"
        aria-labelledby="dlg-projetos-title"
        onClick={(e) => {
          if (e.target === projectsDialogRef.current) closeDialog(projectsDialogRef);
        }}
      >
        <div className="px-dialog-inner">
          <div className="px-dialog-head">
            <div>
              <h2 id="dlg-projetos-title" className="px-dialog-title">{t.dlgProjectsTitle}</h2>
              <p className="px-dialog-sub">{dataLens ? t.dlgProjectsSubData : t.dlgProjectsSub}</p>
            </div>
            <button
              type="button"
              className="px-dialog-close"
              onClick={() => closeDialog(projectsDialogRef)}
              aria-label={t.close}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="px-dialog-body">
            <ul className="px-project-list">
              {sortedProjects.map((p) => {
                const scaleLabel = p.escala === "0" ? "" : p.escalaRotulo.split(" · ")[0];
                return (
                  <li key={p.slug} className="px-project-row">
                    <Link
                      href={caminhoDoCase(idioma, p.slug)}
                      className="px-project-link"
                      onClick={() => closeDialog(projectsDialogRef)}
                    >
                      <span className="px-project-scale">{scaleLabel}</span>
                      <span className="px-project-name">{p.nomeCurto ?? p.titulo}</span>
                      <span className="px-project-desc">{plainPunctuation(p.linha)}</span>
                      <span className="px-project-metric">{plainPunctuation(p.metrica.valor)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="px-dialog-foot">
              <div className="px-actions">
                <Link href={caminhoAgora(idioma)} className="px-chip-link">
                  {t.dlgNow}
                </Link>
                <Link href={caminhoColophon(idioma)} className="px-chip-link">
                  {t.dlgColophon}
                </Link>
                <Link href={caminhoDaHome(idioma)} className="px-chip-link">
                  {t.dlgOriginal}
                </Link>
              </div>
              <Link
                href={en ? "/parallax" : "/en/parallax"}
                hrefLang={en ? "pt-BR" : "en"}
                lang={en ? "pt-BR" : "en"}
                className="px-chip-link"
              >
                {t.dlgLang}
              </Link>
            </div>

            <p className="px-provenance">{t.dlgProvenance}</p>
          </div>
        </div>
      </dialog>

      {/* Native <dialog>: PDF Résumés & Contact */}
      <dialog
        ref={resumeDialogRef}
        id="dialog-curriculo"
        className="px-dialog px-dialog-narrow"
        aria-labelledby="dlg-curriculo-title"
        onClick={(e) => {
          if (e.target === resumeDialogRef.current) closeDialog(resumeDialogRef);
        }}
      >
        <div className="px-dialog-inner">
          <div className="px-dialog-head">
            <div>
              <h2 id="dlg-curriculo-title" className="px-dialog-title">{t.dlgResumeTitle}</h2>
              <p className="px-dialog-sub">{t.dlgResumeSub}</p>
            </div>
            <button
              type="button"
              className="px-dialog-close"
              onClick={() => closeDialog(resumeDialogRef)}
              aria-label={t.close}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="px-dialog-body">
            <div className="px-cv-grid">
              {perfil.curriculos.map((c) => (
                <a
                  key={c.href}
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`px-cv-card ${c.principal ? "px-cv-card-primary" : ""}`}
                >
                  <span>{c.rotulo}</span>
                  <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider">
                    {t.downloadPdf}
                    <Download className="size-3.5" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>

            <div className="px-contact-block">
              <span className="px-contact-email">{perfil.links.email}</span>
              <div className="px-actions">
                <button type="button" onClick={handleCopyEmail} className="px-btn px-btn-primary">
                  {copyState === "ok" ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                  {t.copyEmail}
                </button>
                <a href={`mailto:${perfil.links.email}`} className="px-btn px-btn-outline-light">
                  {t.sendEmail}
                </a>
                <a href={perfil.links.linkedin} target="_blank" rel="noopener noreferrer" className="px-chip-link">
                  LinkedIn
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
                <a href={perfil.links.github} target="_blank" rel="noopener noreferrer" className="px-chip-link">
                  GitHub
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              </div>
              <p className="px-copy-status" role="status" aria-live="polite">
                {copyState === "ok" ? t.copied : copyState === "err" ? t.copyFailed : ""}
              </p>
            </div>
          </div>
        </div>
      </dialog>
    </main>
  );
}
