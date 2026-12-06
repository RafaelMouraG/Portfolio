"use client";

import { useMemo, useState } from "react";
import { Satellite } from "lucide-react";
import type { Idioma } from "@/lib/i18n";
import { tocarClique } from "@/lib/som";

const COLS = 16;
const ROWS = 10;
const HA_POR_PIXEL = 0.329; // 143 pixels ativos ≈ 47,0 ha (polígono fictício LEM-BA)

type Cena = "limpa" | "nublada";
type Zoneamento = "absoluto" | "relativo";

// Máscara poligonal irregular simulando o talhão de ~47 ha perto de Luís Eduardo Magalhães (BA).
function dentroDoTalhao(r: number, c: number): boolean {
  if (r === 0 && (c < 2 || c > 13)) return false;
  if (r === 1 && (c < 1 || c > 14)) return false;
  if (r === 8 && (c < 1 || c > 13)) return false;
  if (r === 9 && (c < 3 || c > 12)) return false;
  if (c === 15 && (r < 3 || r > 6)) return false;
  return true;
}

// NDVI determinístico com gradiente de vigor + manchas isoladas ("sal e pimenta").
function ndviBase(r: number, c: number, estadioInicial: boolean): number {
  const gradiente = 0.24 + (c / (COLS - 1)) * 0.42 + Math.sin(r * 0.65 + c * 0.3) * 0.14;
  // Mancha de baixo vigor no canto sudoeste
  const baixaSW = r >= 6 && c <= 5 ? -0.22 : 0;
  // Micro-manchas isoladas ("sal e pimenta") para demonstrar --area-minima
  const ruido =
    (r === 2 && c === 9) ||
    (r === 4 && c === 12) ||
    (r === 6 && c === 10) ||
    (r === 3 && c === 5) ||
    (r === 7 && c === 8)
      ? -0.34
      : (r === 7 && c === 2) || (r === 5 && c === 3)
        ? 0.31
        : 0;
  const deslocamentoEstadio = estadioInicial ? -0.28 : 0;
  return Math.max(0.02, Math.min(0.89, gradiente + baixaSW + ruido + deslocamentoEstadio));
}

function ehNuvem(r: number, c: number, cena: Cena): boolean {
  const manchaPequena =
    (r === 2 && (c === 11 || c === 12)) ||
    (r === 3 && (c === 10 || c === 11 || c === 12)) ||
    (r === 4 && (c === 11 || c === 12)) ||
    (r === 1 && c === 3) ||
    (r === 2 && c === 3) ||
    (r === 2 && c === 4);
  if (cena === "limpa") return manchaPequena;
  const manchaGrande =
    (r >= 1 && r <= 4 && c >= 4 && c <= 9) ||
    (r === 5 && c >= 5 && c <= 7);
  return manchaPequena || manchaGrande;
}

// 0 = solo/crítico, 1 = baixo, 2 = médio, 3 = alto vigor
function classificar(ndvi: number, cortes: [number, number, number]): 0 | 1 | 2 | 3 {
  if (ndvi < cortes[0]) return 0;
  if (ndvi < cortes[1]) return 1;
  if (ndvi < cortes[2]) return 2;
  return 3;
}

function mediana(vals: number[]): number {
  if (!vals.length) return 0;
  const s = [...vals].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function quantil(sorted: number[], p: number): number {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor(p * (sorted.length - 1))));
  return sorted[idx];
}

const COR_CLASSE: Record<0 | 1 | 2 | 3, string> = {
  0: "#ff5d38",
  1: "#f4b84c",
  2: "rgba(108, 240, 160, 0.56)",
  3: "#6cf0a0",
};

export function ExperimentoArgosNdvi({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const [cena, setCena] = useState<Cena>("limpa");
  const [usarScl, setUsarScl] = useState(true);
  const [usarAreaMin, setUsarAreaMin] = useState(true);
  const [zoneamento, setZoneamento] = useState<Zoneamento>("absoluto");
  const [estadioInicial, setEstadioInicial] = useState(false);

  const analise = useMemo(() => {
    const ativos: Array<{ r: number; c: number; nuvem: boolean; valor: number }> = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!dentroDoTalhao(r, c)) continue;
        const nuvem = ehNuvem(r, c, cena);
        // Sem máscara SCL, nuvem/sombra poluem o NDVI perto de 0.04–0.09
        const valor = nuvem ? 0.06 : ndviBase(r, c, estadioInicial);
        ativos.push({ r, c, nuvem, valor });
      }
    }

    const totalPixels = ativos.length;
    const mascarados = usarScl ? ativos.filter((p) => p.nuvem).length : 0;
    const pctMascarado = (mascarados / totalPixels) * 100;
    const cenaDescartada = usarScl && pctMascarado > 10;

    const validos = usarScl ? ativos.filter((p) => !p.nuvem) : ativos;
    const valores = validos.map((p) => p.valor);
    const ordenados = [...valores].sort((a, b) => a - b);
    const media = valores.reduce((acc, v) => acc + v, 0) / Math.max(1, valores.length);
    const med = mediana(valores);

    const cortes: [number, number, number] =
      zoneamento === "absoluto"
        ? [0.1, 0.3, 0.6]
        : [
            quantil(ordenados, 0.2),
            quantil(ordenados, 0.45),
            quantil(ordenados, 0.75),
          ];

    // Mapa inicial de classes
    const grid: Array<Array<0 | 1 | 2 | 3 | "out" | "scl">> = Array.from(
      { length: ROWS },
      () => Array.from({ length: COLS }, () => "out"),
    );

    for (const p of ativos) {
      if (usarScl && p.nuvem) {
        grid[p.r][p.c] = "scl";
      } else {
        grid[p.r][p.c] = classificar(p.valor, cortes);
      }
    }

    // Filtro --area-minima: absorve pixels isolados (<= 1 vizinho igual) pela classe dominante ao redor.
    let absorvidos = 0;
    const gridFinal = grid.map((row) => [...row]);
    if (usarAreaMin) {
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const atual = grid[r][c];
          if (atual === "out" || atual === "scl") continue;
          const contagem = new Map<0 | 1 | 2 | 3, number>();
          let iguais = 0;
          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
            const viz = grid[nr][nc];
            if (viz === "out" || viz === "scl") continue;
            if (viz === atual) iguais++;
            contagem.set(viz, (contagem.get(viz) ?? 0) + 1);
          }
          if (iguais === 0 && contagem.size > 0) {
            let dom: 0 | 1 | 2 | 3 = atual;
            let max = -1;
            for (const [cls, qtd] of contagem) {
              if (qtd > max) {
                max = qtd;
                dom = cls;
              }
            }
            if (dom !== atual) {
              gridFinal[r][c] = dom;
              absorvidos++;
            }
          }
        }
      }
    }

    const zonas: [number, number, number, number] = [0, 0, 0, 0];
    let nValidos = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = gridFinal[r][c];
        if (typeof cell === "number") {
          zonas[cell]++;
          nValidos++;
        }
      }
    }

    const pctBaixo = ((zonas[0] + zonas[1]) / Math.max(1, nValidos)) * 100;
    const suprimidoEstadio = zoneamento === "absoluto" && med < 0.3 && pctBaixo >= 25;
    const alertaBaixoVigor = !cenaDescartada && pctBaixo >= 25 && !suprimidoEstadio;

    return {
      grid: gridFinal,
      areaTotalHa: totalPixels * HA_POR_PIXEL,
      areaValidaHa: nValidos * HA_POR_PIXEL,
      pctMascarado,
      cenaDescartada,
      media,
      med,
      zonasHa: zonas.map((z) => z * HA_POR_PIXEL),
      zonasPct: zonas.map((z) => (z / Math.max(1, nValidos)) * 100),
      absorvidos,
      suprimidoEstadio,
      alertaBaixoVigor,
    };
  }, [cena, usarScl, usarAreaMin, zoneamento, estadioInicial]);

  const fmt = (n: number, d = 1) =>
    pt ? n.toFixed(d).replace(".", ",") : n.toFixed(d);

  const nomesZona = pt
    ? ["Solo / crítico", "Baixo vigor", "Médio vigor", "Alto vigor"]
    : ["Bare / critical", "Low vigor", "Medium vigor", "High vigor"];

  return (
    <section
      id="experimento"
      className="scroll-mt-24 overflow-hidden rounded-xl border border-line-strong bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-recess/70 px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <Satellite className="size-4 text-accent" strokeWidth={1.8} aria-hidden />
          <span className="text-ink">
            {pt ? "Inspetor de talhão Sentinel-2" : "Sentinel-2 plot inspector"}
          </span>
        </div>
        <span className="font-mono text-[10px] text-ink-3 tabular">
          LEM-BA · ~{fmt(analise.areaTotalHa)} ha · SIRGAS 2000
        </span>
      </div>

      <div className="p-5 sm:p-6">
        {/* Controles do pipeline */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border border-line-strong bg-recess p-0.5 font-mono text-[10.5px]">
            {(["limpa", "nublada"] as const).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => {
                  tocarClique("forte");
                  setCena(op);
                }}
                className={`cursor-pointer rounded px-2.5 py-1 transition-colors ${
                  cena === op ? "detent-ativo font-medium text-ink" : "text-ink-2 hover:text-ink"
                }`}
              >
                {op === "limpa"
                  ? pt
                    ? "Cena 20/11 (limpa)"
                    : "Scene Nov 20 (clear)"
                  : pt
                    ? "Cena 25/11 (nuvem)"
                    : "Scene Nov 25 (cloudy)"}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-pressed={usarScl}
            onClick={() => {
              tocarClique("suave");
              setUsarScl((v) => !v);
            }}
            className={`cursor-pointer rounded-md border px-2.5 py-1.5 font-mono text-[10.5px] transition-colors ${
              usarScl
                ? "border-accent/50 bg-accent-soft text-accent"
                : "border-line-strong bg-recess text-ink-2"
            }`}
          >
            SCL mask: {usarScl ? "ON" : "OFF"}
          </button>

          <button
            type="button"
            aria-pressed={usarAreaMin}
            onClick={() => {
              tocarClique("suave");
              setUsarAreaMin((v) => !v);
            }}
            className={`cursor-pointer rounded-md border px-2.5 py-1.5 font-mono text-[10.5px] transition-colors ${
              usarAreaMin
                ? "border-accent/50 bg-accent-soft text-accent"
                : "border-line-strong bg-recess text-ink-2"
            }`}
          >
            --area-minima: {usarAreaMin ? "ON" : "OFF"}
          </button>

          <button
            type="button"
            onClick={() => {
              tocarClique("suave");
              setZoneamento((z) => (z === "absoluto" ? "relativo" : "absoluto"));
            }}
            className="cursor-pointer rounded-md border border-line-strong bg-recess px-2.5 py-1.5 font-mono text-[10.5px] text-ink-2 transition-colors hover:text-ink"
          >
            {pt ? "zoneamento" : "zoning"}: <span className="text-ink">{zoneamento}</span>
          </button>

          <button
            type="button"
            aria-pressed={estadioInicial}
            onClick={() => {
              tocarClique("suave");
              setEstadioInicial((v) => !v);
            }}
            className={`cursor-pointer rounded-md border px-2.5 py-1.5 font-mono text-[10.5px] transition-colors ${
              estadioInicial
                ? "border-warn/50 bg-warn-soft text-warn"
                : "border-line-strong bg-recess text-ink-2"
            }`}
          >
            {pt ? "estádio inicial" : "early stage"}: {estadioInicial ? "ON" : "OFF"}
          </button>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Grade espacial do talhão */}
          <div className="oled-screen rounded-xl p-4 lg:col-span-7">
            <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-screen-muted">
              <span>-12.1024, -45.7995</span>
              <span>
                {analise.cenaDescartada
                  ? pt
                    ? "HTTP Range: só SCL lida (B04/B08 ignoradas)"
                    : "HTTP Range: SCL only (B04/B08 skipped)"
                  : "HTTP Range: SCL + B04 + B08"}
              </span>
            </div>

            <div
              className="grid gap-1"
              style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
              role="img"
              aria-label={
                pt
                  ? "Grade simulada de zonas de NDVI do talhão"
                  : "Simulated NDVI zoning grid of the agricultural plot"
              }
            >
              {analise.grid.flatMap((row, r) =>
                row.map((cell, c) => {
                  if (cell === "out") {
                    return <div key={`${r}-${c}`} className="aspect-square" />;
                  }
                  if (cell === "scl") {
                    return (
                      <div
                        key={`${r}-${c}`}
                        title={pt ? "Mascarado pela SCL (nuvem/sombra)" : "Masked by SCL (cloud/shadow)"}
                        className="aspect-square rounded-[2px] border border-screen-hot/75 bg-screen-2"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(255,93,56,0.5) 2px, rgba(255,93,56,0.5) 3px)",
                        }}
                      />
                    );
                  }
                  return (
                    <div
                      key={`${r}-${c}`}
                      className={`aspect-square rounded-[2px] transition-opacity ${
                        analise.cenaDescartada ? "opacity-30" : "opacity-90"
                      }`}
                      style={{ backgroundColor: COR_CLASSE[cell] }}
                    />
                  );
                }),
              )}
            </div>

            {analise.cenaDescartada && (
              <div className="mt-3 rounded border border-screen-hot/60 bg-screen-hot/15 px-3 py-2 font-mono text-[10.5px] text-screen-hot">
                {pt
                  ? `Cena descartada: ${fmt(analise.pctMascarado)}% mascarado (> limite de 10%). O pipeline recua para a cena anterior sem baixar as bandas B04/B08.`
                  : `Scene rejected: ${fmt(analise.pctMascarado)}% masked (> 10% cap). The pipeline steps back to an older scene without downloading B04/B08.`}
              </div>
            )}
          </div>

          {/* Telemetria lateral */}
          <div className="space-y-3 lg:col-span-5">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-line bg-recess/45 px-3.5 py-2.5">
                <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-3">
                  {pt ? "Área válida" : "Valid area"}
                </div>
                <div className="mt-0.5 font-display text-2xl font-light text-ink tabular">
                  {fmt(analise.areaValidaHa)} ha
                </div>
              </div>
              <div className="rounded-lg border border-line bg-recess/45 px-3.5 py-2.5">
                <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-3">
                  {pt ? "Mascarado (SCL)" : "Masked (SCL)"}
                </div>
                <div
                  className={`mt-0.5 font-display text-2xl font-light tabular ${
                    analise.pctMascarado > 10 ? "text-accent" : "text-ink"
                  }`}
                >
                  {fmt(analise.pctMascarado)}%
                </div>
              </div>
              <div className="rounded-lg border border-line bg-recess/45 px-3.5 py-2.5">
                <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-3">
                  {pt ? "NDVI médio" : "Mean NDVI"}
                </div>
                <div className="mt-0.5 font-display text-2xl font-light text-ink tabular">
                  {fmt(analise.media, 2)}
                </div>
              </div>
              <div className="rounded-lg border border-line bg-recess/45 px-3.5 py-2.5">
                <div className="font-mono text-[9.5px] uppercase tracking-wider text-ink-3">
                  {pt ? "NDVI mediano" : "Median NDVI"}
                </div>
                <div className="mt-0.5 font-display text-2xl font-light text-ink tabular">
                  {fmt(analise.med, 2)}
                </div>
              </div>
            </div>

            {/* Barras de zoneamento */}
            <div className="rounded-lg border border-line bg-surface p-3.5">
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-3">
                <span>{pt ? "Zonas (hectares)" : "Zones (hectares)"}</span>
                {usarAreaMin && (
                  <span>
                    {analise.absorvidos}{" "}
                    {pt ? "manchas absorvidas" : "speckles merged"}
                  </span>
                )}
              </div>
              <div className="space-y-2">
                {([3, 2, 1, 0] as const).map((cls) => (
                  <div key={cls}>
                    <div className="flex justify-between font-mono text-[10.5px] text-ink-2 tabular">
                      <span>{nomesZona[cls]}</span>
                      <span>
                        {fmt(analise.zonasHa[cls])} ha ({fmt(analise.zonasPct[cls], 0)}%)
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-recess">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, analise.zonasPct[cls])}%`,
                          backgroundColor: COR_CLASSE[cls],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Status de alerta / aviso */}
            <div
              className={`rounded-lg border px-3.5 py-2.5 font-mono text-[10.5px] leading-relaxed ${
                analise.cenaDescartada
                  ? "border-accent/40 bg-accent-soft text-accent"
                  : analise.suprimidoEstadio
                    ? "border-warn/45 bg-warn-soft text-warn"
                    : analise.alertaBaixoVigor
                      ? "border-accent/40 bg-accent-soft text-accent"
                      : "border-ok/40 bg-ok-soft text-ok"
              }`}
            >
              {analise.cenaDescartada
                ? pt
                  ? "STATUS: max_mascarado_talhao=10% excedido → buscar cena anterior."
                  : "STATUS: max_masked=10% exceeded → fetch previous scene."
                : analise.suprimidoEstadio
                  ? pt
                    ? "AVISO (estádio inicial): mediana já está em baixo vigor — alerta suprimido para evitar falso alarme."
                    : "NOTICE (early stage): plot median is already low vigor — alert suppressed to prevent false alarms."
                  : analise.alertaBaixoVigor
                    ? pt
                      ? "ALERTA: classe de baixo vigor ultrapassou 25% do talhão válido."
                      : "ALERT: low-vigor zone exceeded 25% of valid plot area."
                    : pt
                      ? "OK: vigor dentro do esperado para os limiares atuais."
                      : "OK: vigor within expected range for current thresholds."}
            </div>
          </div>
        </div>

        <p className="mt-4 border-t border-line pt-3 font-mono text-[10px] leading-relaxed text-ink-3">
          {pt
            ? "Simulação determinística no navegador reproduzindo as regras reais do argos-ndvi sobre o polígono fictício de ~47 ha (coordenadas de propriedades reais nunca são versionadas)."
            : "Deterministic browser simulation mirroring argos-ndvi’s real pipeline rules on the fictitious ~47 ha test polygon (real farm coordinates are never committed)."}
        </p>
      </div>
    </section>
  );
}
