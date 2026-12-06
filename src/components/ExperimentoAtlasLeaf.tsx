"use client";

import { useMemo, useState } from "react";
import { Target } from "lucide-react";
import type { Idioma } from "@/lib/i18n";
import { tocarClique } from "@/lib/som";

const LIMIAR_CALIBRADO = 0.565;

// Métricas reais do holdout em câmera não vista (2.477 fotos Motorola — field7 v2.0).
const CLASSES_REAIS = [
  { pt: "Deficiência de potássio", en: "Potassium deficiency", recall: 99.5, prec: 100.0, f1: "0,998", f1En: "0.998", n: 413 },
  { pt: "Mancha alvo", en: "Target spot", recall: 99.1, prec: 99.4, f1: "0,992", f1En: "0.992", n: 326 },
  { pt: "Crestamento de cercospora", en: "Cercospora blight", recall: 96.7, prec: 99.7, f1: "0,981", f1En: "0.981", n: 301 },
  { pt: "Ferrugem asiática", en: "Asian soybean rust", recall: 92.0, prec: 98.8, f1: "0,953", f1En: "0.953", n: 275 },
  { pt: "Míldio", en: "Downy mildew", recall: 90.1, prec: 98.3, f1: "0,940", f1En: "0.940", n: 191 },
  { pt: "Mancha olho-de-rã", en: "Frogeye leaf spot", recall: 90.5, prec: 96.1, f1: "0,932", f1En: "0.932", n: 570 },
  { pt: "Folha sadia", en: "Healthy leaf", recall: 99.5, prec: 83.0, f1: "0,905", f1En: "0.905", n: 401, alerta: true },
];

// Pontos-âncora para a curva de rejeição (ancorada em 0.40 ≈ sem rejeição 95.5%/100%
// e no ponto real calibrado na validação: 0.565 → 96.7% acerto / 97.9% cobertura).
const CURVA: Array<{ t: number; acc: number; cov: number }> = [
  { t: 0.4, acc: 95.5, cov: 100.0 },
  { t: 0.5, acc: 96.1, cov: 99.1 },
  { t: 0.565, acc: 96.7, cov: 97.9 },
  { t: 0.65, acc: 97.4, cov: 95.2 },
  { t: 0.75, acc: 98.2, cov: 90.4 },
  { t: 0.85, acc: 98.9, cov: 82.8 },
  { t: 0.95, acc: 99.4, cov: 68.5 },
];

const AMOSTRAS = [
  {
    id: "M-01",
    conf: 0.94,
    classePt: "Ferrugem asiática",
    classeEn: "Asian rust",
    notaPt: "Câmera Motorola · lesões nítidas",
    notaEn: "Motorola camera · sharp lesions",
    correto: true,
    cuidado: false,
  },
  {
    id: "M-02",
    conf: 0.83,
    classePt: "Mancha alvo",
    classeEn: "Target spot",
    notaPt: "Luz dura de meio-dia",
    notaEn: "Harsh midday light",
    correto: true,
    cuidado: false,
  },
  {
    id: "M-03",
    conf: 0.61,
    classePt: "Folha sadia",
    classeEn: "Healthy leaf",
    notaPt: "Lesão inicial sutil · precisão da classe: 83%",
    notaEn: "Subtle early lesion · class precision: 83%",
    correto: false,
    cuidado: true,
  },
  {
    id: "M-04",
    conf: 0.52,
    classePt: "C. kikuchii vs. C. sojina",
    classeEn: "C. kikuchii vs. C. sojina",
    notaPt: "Fronteira taxonômica ambígua",
    notaEn: "Ambiguous taxonomic overlap",
    correto: false,
    cuidado: false,
  },
  {
    id: "M-05",
    conf: 0.37,
    classePt: "Fora de domínio / desfocada",
    classeEn: "Out-of-domain / blurred",
    notaPt: "Fundo de solo + movimento",
    notaEn: "Soil background + motion blur",
    correto: false,
    cuidado: false,
  },
];

function interpolar(limiar: number): { acc: number; cov: number } {
  for (let i = 0; i < CURVA.length - 1; i++) {
    const a = CURVA[i];
    const b = CURVA[i + 1];
    if (limiar >= a.t && limiar <= b.t) {
      const f = (limiar - a.t) / (b.t - a.t);
      return {
        acc: a.acc + (b.acc - a.acc) * f,
        cov: a.cov + (b.cov - a.cov) * f,
      };
    }
  }
  return CURVA[CURVA.length - 1];
}

export function ExperimentoAtlasLeaf({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const [limiar, setLimiar] = useState<number>(LIMIAR_CALIBRADO);
  const [verTabela, setVerTabela] = useState(false);

  const ehCalibrado = Math.abs(limiar - LIMIAR_CALIBRADO) < 0.004;
  const { acc, cov } = useMemo(() => interpolar(limiar), [limiar]);
  const revisao = Math.max(0, 100 - cov);
  const nRevisao = Math.round((revisao / 100) * 2477);

  const fmt = (n: number, d = 1) =>
    pt ? n.toFixed(d).replace(".", ",") : n.toFixed(d);

  return (
    <section
      id="experimento"
      className="scroll-mt-24 overflow-hidden rounded-xl border border-line-strong bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-recess/70 px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <Target className="size-4 text-accent" strokeWidth={1.8} aria-hidden />
          <span className="text-ink">
            {pt ? "Calibrador de limiar de confiança" : "Confidence threshold calibrator"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            tocarClique("forte");
            setLimiar(LIMIAR_CALIBRADO);
          }}
          className={`cursor-pointer rounded border px-2 py-0.5 font-mono text-[10px] transition-colors ${
            ehCalibrado
              ? "border-accent/50 bg-accent-soft text-accent"
              : "border-line-strong bg-surface text-ink-2 hover:text-ink"
          }`}
        >
          {pt ? "Ir para limiar real (0,565)" : "Snap to real threshold (0.565)"}
        </button>
      </div>

      <div className="p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-ink-2">
          {pt
            ? "Arraste o limiar de confiança: em diagnóstico agronômico, dizer “não sei” e enviar para revisão humana custa menos do que errar com confiança alta."
            : "Drag the confidence threshold: in agronomic diagnosis, saying “not sure” and deferring to human review is cheaper than a high-confidence mistake."}
        </p>

        {/* Controle de limiar */}
        <div className="mt-5 rounded-lg border border-line bg-recess/55 p-4">
          <div className="flex items-baseline justify-between gap-4">
            <label
              htmlFor="atlas-slider"
              className="font-mono text-[11px] uppercase tracking-wider text-ink-2"
            >
              {pt ? "Limiar mínimo (softmax)" : "Minimum threshold (softmax)"}
            </label>
            <div className="flex items-center gap-2">
              {ehCalibrado && (
                <span className="rounded bg-accent-soft px-1.5 py-0.5 font-mono text-[9.5px] text-accent">
                  {pt ? "calibrado (val.)" : "calibrated (val.)"}
                </span>
              )}
              <span className="font-display text-2xl font-normal text-ink tabular">
                {fmt(limiar, 3)}
              </span>
            </div>
          </div>

          <div className="relative mt-2">
            <input
              id="atlas-slider"
              type="range"
              min={0.4}
              max={0.95}
              step={0.005}
              value={limiar}
              onChange={(e) => setLimiar(Number(e.target.value))}
              className="field-range-light"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-ink-3 tabular">
              <span>{pt ? "0,40 (aceita tudo)" : "0.40 (accept all)"}</span>
              <span className="text-accent">{pt ? "0,565 ★" : "0.565 ★"}</span>
              <span>{pt ? "0,95 (conservador)" : "0.95 (strict)"}</span>
            </div>
          </div>
        </div>

        {/* 3 visores de leitura */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-line bg-recess/40 px-4 py-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-ink-3">
              {pt ? "Acerto nos aceitos" : "Accuracy on accepted"}
            </div>
            <div className="mt-1 font-display text-3xl font-light text-ink tabular">
              {fmt(acc)}%
            </div>
          </div>
          <div className="rounded-lg border border-line bg-recess/40 px-4 py-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-ink-3">
              {pt ? "Cobertura automática" : "Auto-coverage"}
            </div>
            <div className="mt-1 font-display text-3xl font-light text-ink tabular">
              {fmt(cov)}%
            </div>
          </div>
          <div className="rounded-lg border border-line bg-recess/40 px-4 py-3">
            <div className="font-mono text-[10px] uppercase tracking-wider text-ink-3">
              {pt ? "Abstenção → revisão" : "Abstained → review"}
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-3xl font-light text-accent tabular">
                {fmt(revisao)}%
              </span>
              <span className="font-mono text-[10.5px] text-ink-3 tabular">
                (~{nRevisao} / 2.477)
              </span>
            </div>
          </div>
        </div>

        {/* 5 amostras reagindo ao limiar */}
        <div className="mt-5">
          <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-ink-3">
            {pt ? "Simulação em 5 fotos de campo" : "Behavior across 5 sample field photos"}
          </div>
          <div className="divide-y divide-line overflow-hidden rounded-lg border border-line">
            {AMOSTRAS.map((a) => {
              const aceito = a.conf >= limiar;
              const falsoOk = aceito && !a.correto;
              return (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-3 bg-surface px-4 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10.5px] text-ink-3">{a.id}</span>
                      <span className="font-medium text-ink">
                        {pt ? a.classePt : a.classeEn}
                      </span>
                      {a.cuidado && (
                        <span className="rounded bg-warn-soft px-1.5 py-0.5 font-mono text-[9.5px] text-warn">
                          {pt ? "erro caro" : "costly error"}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-ink-3">
                      {pt ? a.notaPt : a.notaEn}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-ink-2 tabular">
                      p = {fmt(a.conf, 2)}
                    </span>
                    <span
                      className={`w-28 rounded border px-2 py-0.5 text-center font-mono text-[10px] uppercase tracking-wide ${
                        !aceito
                          ? "border-accent/40 bg-accent-soft text-accent"
                          : falsoOk
                            ? "border-warn/50 bg-warn-soft text-warn"
                            : "border-ok/40 bg-ok-soft text-ok"
                      }`}
                    >
                      {!aceito
                        ? pt
                          ? "revisão"
                          : "defer"
                        : falsoOk
                          ? pt
                            ? "erro aceito"
                            : "missed err"
                          : pt
                            ? "aceito"
                            : "accepted"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Toggle para tabela real das 7 classes */}
        <div className="mt-4">
          <button
            type="button"
            onClick={() => {
              tocarClique("suave");
              setVerTabela((v) => !v);
            }}
            aria-expanded={verTabela}
            className="cursor-pointer font-mono text-[11px] text-ink-2 underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
          >
            {verTabela
              ? pt
                ? "− Ocultar tabela real por classe (2.477 fotos Motorola)"
                : "− Hide real per-class holdout table (2,477 Motorola images)"
              : pt
                ? "+ Ver tabela real por classe (2.477 fotos Motorola nunca vistas)"
                : "+ Inspect real per-class holdout table (2,477 unseen Motorola images)"}
          </button>

          {verTabela && (
            <div className="mt-3 overflow-x-auto rounded-lg border border-line">
              <table className="w-full text-left font-mono text-[11px] tabular">
                <thead className="border-b border-line bg-recess/80 text-[10px] uppercase tracking-wider text-ink-3">
                  <tr>
                    <th className="px-3.5 py-2">{pt ? "Classe" : "Class"}</th>
                    <th className="px-3 py-2 text-right">Recall</th>
                    <th className="px-3 py-2 text-right">{pt ? "Precisão" : "Precision"}</th>
                    <th className="px-3 py-2 text-right">F1</th>
                    <th className="px-3.5 py-2 text-right">N</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {CLASSES_REAIS.map((c) => (
                    <tr key={c.en} className={c.alerta ? "bg-warn-soft/50" : ""}>
                      <td className="px-3.5 py-2 font-sans text-xs text-ink">
                        <span>{pt ? c.pt : c.en}</span>
                        {c.alerta && (
                          <span className="ml-2 font-mono text-[9.5px] text-warn">
                            {" · "}
                            {pt ? "menor precisão" : "lowest precision"}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right text-ink-2">{fmt(c.recall)}%</td>
                      <td
                        className={`px-3 py-2 text-right ${
                          c.alerta ? "font-medium text-warn" : "text-ink-2"
                        }`}
                      >
                        {fmt(c.prec)}%
                      </td>
                      <td className="px-3 py-2 text-right text-ink-2">
                        {pt ? c.f1 : c.f1En}
                      </td>
                      <td className="px-3.5 py-2 text-right text-ink-3">{c.n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="mt-4 border-t border-line pt-3 font-mono text-[10px] leading-relaxed text-ink-3">
          {pt
            ? "Transparência: o ponto 0,565 (96,7% de acerto / 97,9% de cobertura), o baseline 95,5% e a tabela de 7 classes são reais do holdout Motorola (field7 v2.0). Valores intermediários do slider e as 5 fotos ilustram a curva de rejeição no navegador porque os pesos ONNX não são hospedados online."
            : "Transparency: the 0.565 anchor (96.7% accuracy / 97.9% coverage), the 95.5% baseline, and the 7-class table are real Motorola holdout numbers (field7 v2.0). Intermediate slider points and the 5 sample cards illustrate the rejection curve client-side since ONNX weights are kept offline."}
        </p>
      </div>
    </section>
  );
}
