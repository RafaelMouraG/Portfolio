"use client";

import type { EscalaId } from "@/lib/estado";
import type { Idioma } from "@/lib/i18n";

export type MarcaEscala = {
  slug: string;
  nome: string;
  escala: EscalaId;
  metros: number;
  rotulo: string;
};

export type ForaDeEscala = {
  slug: string;
  nome: string;
  escala: EscalaId;
  rotulo: string;
};

const DECADAS = ["10 cm", "1 m", "10 m", "100 m", "1 km", "10 km", "100 km", "1.000 km"];
const DECADAS_EN = ["10 cm", "1 m", "10 m", "100 m", "1 km", "10 km", "100 km", "1,000 km"];
const MIN_LOG = -1; // 10 cm
const SEGMENTOS = 7; // até 1.000 km

/** Posição (0–1) de uma medida em metros na régua logarítmica. */
function posicao(metros: number) {
  return Math.min(1, Math.max(0, (Math.log10(metros) - MIN_LOG) / SEGMENTOS));
}

/** Escalas físicas, em metros; o que não está aqui fica fora da régua. */
export const METROS: Partial<Record<EscalaId, number>> = {
  "10cm": 0.1,
  "1m": 1,
  "12km": 12000,
  "786km": 786000,
};

/**
 * Localizador de folha: a posição do projeto na régua logarítmica e a região
 * da carta onde ele acontece. Repete a régua do topo em miniatura.
 */
export function Localizador({
  escala,
  local,
  idioma,
  className = "",
}: {
  escala: EscalaId;
  local: "ba" | "bh";
  idioma: Idioma;
  className?: string;
}) {
  const pt = idioma === "pt";
  const m = METROS[escala];
  const regiao = local === "ba" ? (pt ? "Oeste da Bahia" : "Western Bahia") : "Belo Horizonte";
  return (
    <span className={`block w-full max-w-[8.5rem] ${className}`}>
      <svg viewBox="0 0 140 14" className="block h-3.5 w-full" aria-hidden>
        {Array.from({ length: SEGMENTOS }, (_, k) => (
          <rect
            key={k}
            x={k * 20 + 0.5}
            y={7.5}
            width={20}
            height={5}
            fill={m === undefined ? "var(--paper-hi)" : k % 2 ? "var(--paper-hi)" : "var(--ink)"}
            stroke={m === undefined ? "var(--line-strong)" : "var(--ink)"}
            strokeWidth={1}
            strokeDasharray={m === undefined ? "3 2" : undefined}
          />
        ))}
        {m !== undefined && (
          <path
            d={`M${posicao(m) * 131 + 5} 6.5l-4.5 -6h9z`}
            fill="var(--road)"
          />
        )}
      </svg>
      <span className="mt-1.5 block text-xs leading-tight text-ink-2">
        <span className="text-xs font-medium tracking-[0.12em] whitespace-nowrap text-sepia uppercase [font-stretch:108%]">{regiao}</span>
        {m === undefined && (
          <span className="block text-ink-3">{pt ? "fora da régua física" : "off the physical ruler"}</span>
        )}
      </span>
    </span>
  );
}

/**
 * Barra de escala de carta, só que logarítmica: cada segmento é uma potência
 * de dez, da folha de soja (10 cm) à órbita do Sentinel-2 (786 km).
 */
export function EscalaObservacao({
  idioma,
  marcas,
  fora,
  onAtivar,
}: {
  idioma: Idioma;
  marcas: MarcaEscala[];
  fora: ForaDeEscala[];
  onAtivar: (escala: EscalaId | null) => void;
}) {
  const pt = idioma === "pt";
  const rotulos = pt ? DECADAS : DECADAS_EN;
  const eventos = (escala: EscalaId) => ({
    onMouseEnter: () => onAtivar(escala),
    onMouseLeave: () => onAtivar(null),
    onFocus: () => onAtivar(escala),
    onBlur: () => onAtivar(null),
  });

  return (
    <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[1fr_auto] lg:items-end">
      <figure className="min-w-0">
        <figcaption className="sr-only">
          {pt
            ? "Escala de observação: cada projeto na escala em que o problema acontece."
            : "Scale of observation: each project at the scale its problem lives in."}
        </figcaption>

        {/* marcas dos projetos */}
        <ol className="relative h-9 sm:h-14">
          {marcas.map((m) => {
            const x = posicao(m.metros) * 100;
            const alinhamento = x > 88 ? "right" : x < 20 ? "left" : "center";
            return (
              <li
                key={m.slug}
                className="absolute bottom-0"
                style={{ left: `${x}%` }}
              >
                <a
                  href={`#folha-${m.slug}`}
                  data-escala={m.escala}
                  className={`marca-escala group absolute bottom-0 flex flex-col whitespace-nowrap ${
                    alinhamento === "right"
                      ? "right-0 items-end"
                      : alinhamento === "left"
                        ? "left-0 items-start"
                        : "-translate-x-1/2 items-center"
                  }`}
                  {...eventos(m.escala)}
                >
                  <span className="text-sm leading-tight font-semibold text-ink group-hover:text-road group-hover:underline max-sm:sr-only">
                    {m.nome}
                  </span>
                  <span className="algarismo-escala text-sm leading-tight">{m.rotulo}</span>
                  <svg
                    width="12"
                    height="9"
                    viewBox="0 0 12 9"
                    aria-hidden
                    className={`mt-1 ${alinhamento === "right" ? "-mr-1.5" : alinhamento === "left" ? "-ml-1.5" : ""}`}
                  >
                    <path d="M0 0H12L6 9Z" fill="var(--road)" />
                  </svg>
                </a>
              </li>
            );
          })}
        </ol>

        {/* barra alternada, como numa carta impressa */}
        <div className="mt-1 flex h-2.5 border border-ink" aria-hidden>
          {Array.from({ length: SEGMENTOS }, (_, k) => (
            <span key={k} className={`h-full flex-1 ${k % 2 === 0 ? "bg-ink" : "bg-paper-hi"}`} />
          ))}
        </div>
        <div className="relative mt-1.5 h-5 text-xs text-ink-2 tabular" aria-hidden>
          {rotulos.map((r, k) => (
            <span
              key={r}
              className={`absolute top-0 whitespace-nowrap ${
                k === 0 ? "left-0" : k === SEGMENTOS ? "right-0" : "-translate-x-1/2"
              } ${k % 2 === 1 ? "max-sm:hidden" : ""}`}
              style={k === 0 || k === SEGMENTOS ? undefined : { left: `${(k / SEGMENTOS) * 100}%` }}
            >
              {r}
            </span>
          ))}
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm sm:hidden" aria-hidden>
          {marcas.map((m) => (
            <li key={m.slug}>
              <span className="font-semibold text-ink">{m.nome}</span>{" "}
              <span className="text-sepia">{m.rotulo}</span>
            </li>
          ))}
        </ul>
        <p className="mt-1 text-sm text-ink-2">
          {pt
            ? "Escala de observação: cada projeto aparece na escala em que o problema acontece."
            : "Scale of observation: each project sits at the scale its problem lives in."}
        </p>
      </figure>

      <div className="border-t border-line-strong pt-3 lg:max-w-72 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
        <p className="text-sm font-semibold text-ink">
          {pt ? "Fora da régua física" : "Off the physical ruler"}
        </p>
        <ul className="mt-1.5 space-y-1 text-sm">
          {fora.map((f) => (
            <li key={f.slug}>
              <a
                href={`#folha-${f.slug}`}
                data-escala={f.escala}
                className="marca-escala inline-flex gap-2 text-ink hover:text-road hover:underline"
                {...eventos(f.escala)}
              >
                <span className="font-semibold">{f.nome}</span>
                <span className="text-sepia">{f.rotulo}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
