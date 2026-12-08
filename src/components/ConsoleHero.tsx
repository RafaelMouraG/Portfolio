"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowDown,
  BarChart3,
  CheckCircle2,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";
import type { Idioma } from "@/lib/i18n";
import { tocarClique } from "@/lib/som";

type AbaConsole = "signal" | "rota" | "audit" | "bench";
type MetricaBench = "tempo" | "custo" | "testes";

const AUDITORIA = [
  {
    tag: "AtlasLeaf",
    pitchPt: "98% de acerto identificando doenças na soja",
    pitchEn: "98% accuracy detecting soybean diseases",
    realPt: "Os 98% estavam viciados na câmera. Corrigido: 95% em câmera nova.",
    realEn: "That 98% memorized the camera. Fixed: 95% on an unseen camera.",
  },
  {
    tag: "llm-bench",
    pitchPt: "Comparativo de agentes de programação",
    pitchEn: "Coding-agent benchmark showcase",
    realPt: "Um dos modelos gastou todo o limite pensando e não criou nenhum arquivo.",
    realEn: "One model spent its entire budget thinking and wrote zero files.",
  },
  {
    tag: "Biblioo",
    pitchPt: "Assistente de IA conversacional",
    pitchEn: "Conversational AI book assistant",
    realPt: "Limitado a ações reais do sistema para não inventar livros.",
    realEn: "Constrained to real platform actions so it can’t invent books.",
  },
  {
    tag: "Rodagem",
    pitchPt: "Plataforma de gestão de frota na nuvem",
    pitchEn: "Cloud fleet management platform",
    realPt: "Salva tudo no celular primeiro porque na estrada o sinal cai.",
    realEn: "Saves everything locally first because rural roads lose signal.",
  },
];

const PINOS_ROTA = [
  { slug: "argos-ndvi", label: "argos-ndvi", areaPt: "Satélite", areaEn: "Satellite", loc: "ba" as const, x: 96, y: 58 },
  { slug: "atlasleaf", label: "AtlasLeaf", areaPt: "Lavoura", areaEn: "Field", loc: "ba" as const, x: 74, y: 88 },
  { slug: "rodagem", label: "Rodagem", areaPt: "Estrada", areaEn: "Road", loc: "ba" as const, x: 124, y: 96 },
  { slug: "hortifruti-santa-luzia", label: "Hortifruti", areaPt: "Cliente real", areaEn: "Real client", loc: "bh" as const, x: 256, y: 122 },
  { slug: "biblioo", label: "Biblioo", areaPt: "Sistemas", areaEn: "Systems", loc: "bh" as const, x: 292, y: 98 },
  { slug: "llm-bench", label: "llm-bench", areaPt: "Experimento", areaEn: "Research", loc: "bh" as const, x: 304, y: 136 },
  { slug: "enki", label: "Enki", areaPt: "Desktop", areaEn: "Desktop", loc: "bh" as const, x: 266, y: 152 },
];

const DADOS_BENCH = [
  { nome: "Opus", lang: "Go", tempo: 197, custo: 0.65, testes: 10, ok: true },
  { nome: "Sol", lang: "Python", tempo: 375, custo: 0.28, testes: 3, ok: true },
  { nome: "Astra", lang: "Python", tempo: 367, custo: 0.95, testes: 14, ok: true },
  { nome: "Muse", lang: "Python", tempo: 602, custo: 0.63, testes: 0, ok: true, obsPt: "apagou testes", obsEn: "deleted tests" },
  { nome: "MiMo", lang: "vazio", tempo: 958, custo: 0, testes: 0, ok: false, obsPt: "0 arquivos", obsEn: "0 files" },
];

function Osciloscopio({ filtro, idioma }: { filtro: number; idioma: Idioma }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; ativo: boolean }>({ x: 0.5, ativo: false });
  const pt = idioma === "pt";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let fase = 0;

    const desenhar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 360;
      const h = canvas.clientHeight || 168;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const midY = h * 0.52;
      const ruidoAmp = ((100 - filtro) / 100) * (h * 0.28);
      const freqBase = pointerRef.current.ativo ? 2.0 + pointerRef.current.x * 1.4 : 2.5;

      ctx.strokeStyle = "rgba(151, 178, 164, 0.2)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();

      if (ruidoAmp > 2) {
        ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(255, 107, 74, ${0.22 + ((100 - filtro) / 100) * 0.55})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 3) {
          const t = (x / w) * Math.PI * 2 * freqBase + fase;
          const sinal =
            Math.sin(t) * (h * 0.22) + Math.sin(t * 2.5 - fase * 0.7) * (h * 0.08);
          const jitter =
            (Math.sin(x * 0.43 + fase * 5.2) * 0.55 +
              Math.cos(x * 0.91 - fase * 7.1) * 0.45) *
            ruidoAmp;
          const y = midY - sinal - jitter;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      ctx.setLineDash([]);
      ctx.strokeStyle = "#6cf0a0";
      ctx.lineWidth = 2.2;
      ctx.shadowColor = "rgba(108, 240, 160, 0.35)";
      ctx.shadowBlur = 7;
      ctx.beginPath();
      const residual = ruidoAmp * 0.14;
      for (let x = 0; x <= w; x += 2) {
        const t = (x / w) * Math.PI * 2 * freqBase + fase;
        const sinal =
          Math.sin(t) * (h * 0.24) + Math.sin(t * 2.5 - fase * 0.7) * (h * 0.075);
        const micro = Math.sin(x * 0.6 + fase * 4) * residual;
        const y = midY - sinal - micro;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (pointerRef.current.ativo) {
        const cx = pointerRef.current.x * w;
        const t = (cx / w) * Math.PI * 2 * freqBase + fase;
        const sy =
          midY -
          (Math.sin(t) * (h * 0.24) + Math.sin(t * 2.5 - fase * 0.7) * (h * 0.075));
        ctx.strokeStyle = "rgba(244, 184, 76, 0.55)";
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(cx, 6);
        ctx.lineTo(cx, h - 6);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#f4b84c";
        ctx.beginPath();
        ctx.arc(cx, sy, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduzido) {
        fase += 0.03;
        raf = window.requestAnimationFrame(desenhar);
      }
    };

    desenhar();
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [filtro]);

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        pointerRef.current = { x, ativo: true };
      }}
      onPointerLeave={() => {
        pointerRef.current.ativo = false;
      }}
      aria-label={
        pt
          ? "Gráfico interativo separando sinal de ruído"
          : "Interactive wave separating signal from noise"
      }
      className="h-[158px] w-full cursor-crosshair touch-none"
    />
  );
}

export function ConsoleHero({
  idioma,
  onIrProjeto,
}: {
  idioma: Idioma;
  onIrProjeto: (slug: string) => void;
}) {
  const pt = idioma === "pt";
  const [aba, setAba] = useState<AbaConsole>("signal");
  const [filtro, setFiltro] = useState(74);
  const [modoReal, setModoReal] = useState(true);
  const [pinoAtivo, setPinoAtivo] = useState(PINOS_ROTA[3]);
  const [metricaBench, setMetricaBench] = useState<MetricaBench>("tempo");

  const abas: Array<{ id: AbaConsole; rotulo: string; icone: LucideIcon }> = [
    { id: "signal", rotulo: pt ? "Sinal" : "Signal", icone: Activity },
    { id: "rota", rotulo: pt ? "Mapa" : "Map", icone: MapPin },
    { id: "audit", rotulo: pt ? "Prática" : "Reality", icone: SlidersHorizontal },
    { id: "bench", rotulo: pt ? "Testes IA" : "AI Pilot", icone: BarChart3 },
  ];

  const maxBench = metricaBench === "tempo" ? 958 : metricaBench === "custo" ? 0.95 : 14;
  const nivelTexto =
    filtro >= 70
      ? pt
        ? "Sinal limpo"
        : "Clean signal"
      : filtro >= 35
        ? pt
          ? "Moderado"
          : "Moderate"
        : pt
          ? "Muito ruído"
          : "Noisy";

  return (
    <div className="flex flex-col gap-3">
      <div className="oled-screen relative flex min-h-[282px] flex-col justify-between overflow-hidden rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 border-b border-screen-line pb-2.5 text-2xs font-medium sm:text-xs">
          <span className="inline-flex min-w-0 items-center gap-2 text-screen-sig">
            {aba === "signal" && <Activity className="size-3.5 shrink-0" strokeWidth={1.8} aria-hidden />}
            {aba === "rota" && <MapPin className="size-3.5 shrink-0" strokeWidth={1.8} aria-hidden />}
            {aba === "audit" && <SlidersHorizontal className="size-3.5 shrink-0" strokeWidth={1.8} aria-hidden />}
            {aba === "bench" && <BarChart3 className="size-3.5 shrink-0" strokeWidth={1.8} aria-hidden />}
            <span>
              {aba === "signal" && (pt ? "Separando sinal de ruído" : "Separating signal from noise")}
              {aba === "rota" && (pt ? "De onde vêm os projetos" : "Where the projects come from")}
              {aba === "audit" && (pt ? "Marketing vs. prática" : "Hype vs. reality")}
              {aba === "bench" && (pt ? "Piloto com 5 agentes de IA" : "Pilot with 5 AI agents")}
            </span>
          </span>
          <span className="shrink-0 whitespace-nowrap text-screen-muted tabular">
            {aba === "signal" && nivelTexto}
            {aba === "rota" && (pinoAtivo.loc === "ba" ? "Bahia" : "BH")}
            {aba === "audit" && (modoReal ? (pt ? "Na prática" : "In practice") : "Pitch")}
            {aba === "bench" && "llm-bench"}
          </span>
        </div>

        {aba === "signal" && (
          <div className="flex flex-1 flex-col justify-between pt-2">
            <Osciloscopio filtro={filtro} idioma={idioma} />
            <div className="mt-1 border-t border-screen-line pt-2.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="hero-snr" className="text-screen-muted">
                  {pt ? "Reduzir ruído" : "Reduce noise"}
                </label>
                <span className="font-medium text-screen-ink tabular">{filtro}%</span>
              </div>
              <input
                id="hero-snr"
                type="range"
                min={0}
                max={100}
                value={filtro}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Math.abs(v - filtro) >= 6) tocarClique("tick");
                  setFiltro(v);
                }}
                className="field-range"
              />
            </div>
          </div>
        )}

        {aba === "rota" && (
          <div className="flex flex-1 flex-col justify-between pt-2">
            <svg viewBox="0 0 380 176" className="h-[172px] w-full select-none">
              <circle cx="98" cy="80" r="46" fill="none" stroke="rgba(108,240,160,0.16)" strokeDasharray="2 4" />
              <circle cx="98" cy="80" r="24" fill="none" stroke="rgba(108,240,160,0.22)" />
              <circle cx="280" cy="126" r="46" fill="none" stroke="rgba(244,184,76,0.16)" strokeDasharray="2 4" />
              <circle cx="280" cy="126" r="24" fill="none" stroke="rgba(244,184,76,0.22)" />

              <path
                d="M98 80 Q195 22 280 126"
                fill="none"
                stroke="#6cf0a0"
                strokeWidth="1.3"
                strokeDasharray="4 4"
                opacity="0.7"
              />
              <circle r="3" fill="#f4b84c">
                <animateMotion dur="4.2s" repeatCount="indefinite" path="M98 80 Q195 22 280 126" />
              </circle>

              <text x="98" y="25" textAnchor="middle" className="text-2xs font-medium" fill="#97b2a4">
                {pt ? "Oeste da Bahia" : "Western Bahia"}
              </text>
              <text x="280" y="72" textAnchor="middle" className="text-2xs font-medium" fill="#97b2a4">
                Belo Horizonte
              </text>

              {PINOS_ROTA.map((pino) => {
                const ativo = pino.slug === pinoAtivo.slug;
                return (
                  <g
                    key={pino.slug}
                    onMouseEnter={() => setPinoAtivo(pino)}
                    onClick={() => {
                      tocarClique("forte");
                      setPinoAtivo(pino);
                      onIrProjeto(pino.slug);
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={pino.x}
                      cy={pino.y}
                      r={ativo ? 11 : 7}
                      fill={ativo ? "rgba(255,107,74,0.26)" : "transparent"}
                    />
                    <circle
                      cx={pino.x}
                      cy={pino.y}
                      r={ativo ? 5 : 3.6}
                      fill={ativo ? "#ff6b4a" : pino.loc === "ba" ? "#6cf0a0" : "#f4b84c"}
                    />
                  </g>
                );
              })}
            </svg>
            <div className="flex items-center justify-between gap-3 border-t border-screen-line pt-2.5 text-xs">
              <span className="min-w-0 text-screen-ink">
                <strong className="font-medium">{pinoAtivo.label}</strong>
                <span className="text-screen-muted">
                  {" · "}
                  {pt ? pinoAtivo.areaPt : pinoAtivo.areaEn}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  tocarClique("forte");
                  onIrProjeto(pinoAtivo.slug);
                }}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-medium text-screen-sig hover:text-screen-ink"
              >
                <span>{pt ? "Ver projeto" : "Jump to card"}</span>
                <ArrowDown className="size-3.5" strokeWidth={1.8} aria-hidden />
              </button>
            </div>
          </div>
        )}

        {aba === "audit" && (
          <div className="flex flex-1 flex-col justify-between gap-2.5 pt-3">
            <ul className="space-y-2 text-xs">
              {AUDITORIA.map((row) => (
                <li
                  key={row.tag}
                  className="rounded-lg border border-screen-line bg-screen-2/85 px-3 py-2"
                >
                  <div className="flex items-center justify-between text-2xs font-medium">
                    <span className="text-screen-amber">{row.tag}</span>
                    <span className={modoReal ? "text-screen-sig" : "text-screen-hot"}>
                      {modoReal ? (pt ? "Real" : "Real") : "Pitch"}
                    </span>
                  </div>
                  <p className="mt-0.5 leading-snug text-screen-ink">
                    {modoReal
                      ? pt
                        ? row.realPt
                        : row.realEn
                      : pt
                        ? row.pitchPt
                        : row.pitchEn}
                  </p>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                tocarClique("forte");
                setModoReal((v) => !v);
              }}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-screen-line bg-screen-2 py-2 text-xs font-medium text-screen-sig transition-colors hover:border-screen-sig"
            >
              {modoReal ? (
                <RotateCcw className="size-3.5" strokeWidth={1.8} aria-hidden />
              ) : (
                <CheckCircle2 className="size-3.5" strokeWidth={1.8} aria-hidden />
              )}
              <span>
                {modoReal
                  ? pt
                    ? "Ver versão exagerada"
                    : "Show hyped version"
                  : pt
                    ? "Voltar para a versão real"
                    : "Back to honest version"}
              </span>
            </button>
          </div>
        )}

        {aba === "bench" && (
          <div className="flex flex-1 flex-col justify-between pt-3">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(
                [
                  ["tempo", pt ? "Tempo" : "Time"],
                  ["custo", pt ? "Custo" : "Cost"],
                  ["testes", pt ? "Testes" : "Tests"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    tocarClique("suave");
                    setMetricaBench(id);
                  }}
                  className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    metricaBench === id
                      ? "border-screen-sig bg-screen-sig/15 text-screen-sig"
                      : "border-screen-line text-screen-muted hover:text-screen-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="my-3 space-y-2.5 text-xs tabular">
              {DADOS_BENCH.map((d) => {
                const raw = d[metricaBench];
                const pct = maxBench > 0 ? Math.max(raw > 0 ? 5 : 0, (raw / maxBench) * 100) : 0;
                const texto =
                  metricaBench === "tempo"
                    ? `${Math.round(d.tempo / 60)} min`
                    : metricaBench === "custo"
                      ? d.custo === 0
                        ? pt
                          ? "grátis"
                          : "free"
                        : `US$ ${d.custo.toFixed(2)}`
                      : `${d.testes}`;
                return (
                  <div key={d.nome}>
                    <div className="flex items-center justify-between">
                      <span className="text-screen-ink">
                        <strong className="font-medium">{d.nome}</strong>
                        <span className="text-screen-muted"> · {d.lang}</span>
                        {d.obsPt && (
                          <span className="ml-1.5 text-2xs text-screen-amber">
                            ({pt ? d.obsPt : d.obsEn})
                          </span>
                        )}
                      </span>
                      <span className={d.ok ? "text-screen-sig" : "text-screen-hot"}>
                        {texto}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-screen-2">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: d.ok
                            ? d.nome === "Opus"
                              ? "#6cf0a0"
                              : "#f4b84c"
                            : "#ff6b4a",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-screen-line pt-2 text-xs text-screen-muted">
              <span>{pt ? "Mesma tarefa para todos" : "Same task for all"}</span>
              <button
                type="button"
                onClick={() => {
                  tocarClique("forte");
                  onIrProjeto("llm-bench");
                }}
                className="inline-flex cursor-pointer items-center gap-1 font-medium text-screen-sig hover:text-screen-ink"
              >
                <span>{pt ? "Ver projeto" : "See project"}</span>
                <ArrowDown className="size-3.5" strokeWidth={1.8} aria-hidden />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4 botões com ícones finos abaixo do visor */}
      <div
        role="tablist"
        aria-label={pt ? "Modos do visor" : "Display modes"}
        className="grid grid-cols-4 gap-2"
      >
        {abas.map((item) => {
          const ativa = aba === item.id;
          const Icone = item.icone;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={ativa}
              onClick={() => {
                if (ativa) return;
                tocarClique("forte");
                setAba(item.id);
              }}
              className={`key-cap flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-2xs font-medium leading-tight sm:flex-row sm:gap-1.5 sm:px-2 sm:text-xs ${
                ativa ? "border-accent! text-ink" : "text-ink-2 hover:text-ink"
              }`}
            >
              <Icone
                className={`size-3.5 shrink-0 ${ativa ? "text-accent" : "text-ink-3"}`}
                strokeWidth={1.8}
                aria-hidden
              />
              <span className="max-w-full truncate">{item.rotulo}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
