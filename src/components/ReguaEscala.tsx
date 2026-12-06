"use client";

import { useRef, useState } from "react";
import { Layers, Leaf, Satellite, Server, Store, Truck, type LucideIcon } from "lucide-react";
import type { EscalaId } from "@/lib/estado";
import type { Idioma } from "@/lib/i18n";
import { tocarClique } from "@/lib/som";

const ICONES_ESCALA: Record<EscalaId, LucideIcon> = {
  "1m": Store,
  "12km": Truck,
  "10ms": Server,
  "10cm": Leaf,
  "786km": Satellite,
  "0": Layers,
};

const NOMES_ESCALA: Record<Idioma, Record<EscalaId, { rotulo: string; dica: string }>> = {
  pt: {
    "1m": { rotulo: "Clientes", dica: "Escala local · atendimento e sistemas em uso" },
    "12km": { rotulo: "Estrada", dica: "Frota e operação sem internet" },
    "10ms": { rotulo: "Sistemas", dica: "Backend, notificações e carga" },
    "10cm": { rotulo: "Lavoura", dica: "Visão computacional em folhas de soja" },
    "786km": { rotulo: "Satélite", dica: "Monitoramento agrícola por satélite" },
    "0": { rotulo: "Autorais", dica: "Benchmarks de IA e app desktop" },
  },
  en: {
    "1m": { rotulo: "Clients", dica: "Live business & legacy systems" },
    "12km": { rotulo: "Road", dica: "Fleet & offline operations" },
    "10ms": { rotulo: "Systems", dica: "Backend, messaging & scale" },
    "10cm": { rotulo: "Field", dica: "Soybean leaf computer vision" },
    "786km": { rotulo: "Satellite", dica: "Satellite crop monitoring" },
    "0": { rotulo: "Tools", dica: "AI evals & native desktop app" },
  },
};

export function ReguaEscala({
  escalas,
  ativa,
  onSelecionar,
  idioma,
}: {
  escalas: readonly EscalaId[];
  ativa: EscalaId;
  onSelecionar: (escala: EscalaId) => void;
  idioma: Idioma;
}) {
  const nomes = NOMES_ESCALA[idioma];
  const trackRef = useRef<HTMLDivElement>(null);
  const [arrastando, setArrastando] = useState(false);
  const [ratioLive, setRatioLive] = useState<number | null>(null);
  const ultimoIdxRef = useRef<number>(-1);

  const total = escalas.length;
  const indiceAtivo = Math.max(0, escalas.indexOf(ativa));
  const posAgulhaPct =
    ratioLive !== null
      ? ratioLive * 100
      : ((indiceAtivo + 0.5) / total) * 100;

  function calcularEAtualizar(clientX: number, saltar: boolean) {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = (clientX - rect.left) / Math.max(1, rect.width);
    const clamped = Math.max(0.02, Math.min(0.98, raw));
    setRatioLive(clamped);
    const idx = Math.min(total - 1, Math.max(0, Math.floor(clamped * total)));
    if (idx !== ultimoIdxRef.current) {
      ultimoIdxRef.current = idx;
      tocarClique("tick");
      if (saltar) onSelecionar(escalas[idx]);
    }
  }

  return (
    <div className="min-w-0 flex-1">
      <div className="recess-well select-none overflow-hidden rounded-xl p-1">
        <div className="grid grid-cols-6 gap-0.5">
          {escalas.map((escala) => {
            const ehAtiva = escala === ativa;
            const Icone = ICONES_ESCALA[escala];
            const info = nomes[escala];
            return (
              <button
                key={escala}
                type="button"
                title={info.dica}
                onClick={() => {
                  tocarClique("suave");
                  onSelecionar(escala);
                }}
                aria-current={ehAtiva ? "true" : undefined}
                className={`group flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-1.5 py-1.5 text-xs font-medium transition-all ${
                  ehAtiva ? "detent-ativo text-ink" : "text-ink-2 hover:text-ink"
                }`}
              >
                <Icone
                  className={`size-3.5 shrink-0 transition-colors ${
                    ehAtiva ? "text-accent" : "text-ink-3 group-hover:text-ink"
                  }`}
                  strokeWidth={1.75}
                  aria-hidden
                />
                <span className="hidden truncate sm:inline">{info.rotulo}</span>
              </button>
            );
          })}
        </div>

        {/* Faixa inferior arrastável com marcas e agulha deslizante */}
        <div
          ref={trackRef}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setArrastando(true);
            ultimoIdxRef.current = indiceAtivo;
            calcularEAtualizar(e.clientX, true);
          }}
          onPointerMove={(e) => {
            if (!arrastando) return;
            calcularEAtualizar(e.clientX, true);
          }}
          onPointerUp={(e) => {
            if (!arrastando) return;
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            setArrastando(false);
            setRatioLive(null);
          }}
          onPointerCancel={() => {
            setArrastando(false);
            setRatioLive(null);
          }}
          title={
            idioma === "pt"
              ? "Arraste para navegar pelas áreas"
              : "Drag across the track to browse areas"
          }
          className={`relative mt-1 h-3 touch-none rounded-md bg-screen px-2.5 ${
            arrastando ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          <div
            aria-hidden
            className="pointer-events-none flex h-full items-end justify-between pb-0.5"
          >
            {Array.from({ length: 31 }).map((_, i) => (
              <span
                key={i}
                className={`w-px ${
                  i % 5 === 0
                    ? "h-2 bg-screen-muted/75"
                    : "h-1 bg-screen-muted/30"
                }`}
              />
            ))}
          </div>

          <div
            aria-hidden
            className={`pointer-events-none absolute top-0 bottom-0 w-[3px] -translate-x-1/2 rounded-full bg-screen-hot shadow-[0_0_8px_#ff6b4a] ${
              arrastando ? "" : "transition-[left] duration-300 ease-out"
            }`}
            style={{ left: `${posAgulhaPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
