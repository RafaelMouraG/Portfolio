"use client";

import { MODOS, type ModoLeitura } from "@/lib/estado";
import type { Idioma } from "@/lib/i18n";
import { tocarClique } from "@/lib/som";

const ROTULOS: Record<Idioma, Record<ModoLeitura, { titulo: string; dica: string }>> = {
  pt: {
    "30s": { titulo: "Resumo", dica: "Leitura rápida de 30 segundos" },
    "3min": { titulo: "Detalhes", dica: "Contexto, desafios e ferramentas" },
    lossless: { titulo: "Completo", dica: "Inclui bastidores e aprendizados" },
  },
  en: {
    "30s": { titulo: "Brief", dica: "30-second overview" },
    "3min": { titulo: "Details", dica: "Context, challenges, and tools" },
    lossless: { titulo: "Full", dica: "Includes trade-offs and lessons" },
  },
};

export function ChaveProfundidade({
  modo,
  onChange,
  idioma,
}: {
  modo: ModoLeitura;
  onChange: (novo: ModoLeitura) => void;
  idioma: Idioma;
}) {
  const pt = idioma === "pt";
  const opcoes = ROTULOS[idioma];

  function selecionar(novo: ModoLeitura) {
    if (novo === modo) return;
    tocarClique("forte");
    onChange(novo);
  }

  return (
    <div
      role="radiogroup"
      aria-label={pt ? "Nível de detalhe dos projetos" : "Project detail level"}
      className="recess-well inline-flex rounded-lg p-1"
    >
      {MODOS.map((opcao, idx) => {
        const ativo = modo === opcao;
        const info = opcoes[opcao];
        return (
          <button
            key={opcao}
            type="button"
            role="radio"
            aria-checked={ativo}
            tabIndex={ativo ? 0 : -1}
            title={info.dica}
            onClick={() => selecionar(opcao)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                e.preventDefault();
                selecionar(MODOS[(idx + 1) % MODOS.length]);
              } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                selecionar(MODOS[(idx - 1 + MODOS.length) % MODOS.length]);
              }
            }}
            className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              ativo ? "detent-ativo text-ink" : "text-ink-2 hover:text-ink"
            }`}
          >
            {info.titulo}
          </button>
        );
      })}
    </div>
  );
}
