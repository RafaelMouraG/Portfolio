"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { caminhoDoCase, textos, type Idioma } from "@/lib/i18n";
import { tocarClique } from "@/lib/som";

const CICLO_SEGUNDOS = 25 * 60;

function formatarHoraBH(): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "--:--";
  }
}

function formatarTimer(segundos: number): string {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function RelogioPomodoro({ idioma }: { idioma: Idioma }) {
  const t = textos[idioma].relogio;
  const pt = idioma === "pt";
  const [hora, setHora] = useState<string>("");
  const [aberto, setAberto] = useState(false);
  const [restante, setRestante] = useState(CICLO_SEGUNDOS);
  const [rodando, setRodando] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const atualizar = () => setHora(formatarHoraBH());
    atualizar();
    const id = window.setInterval(atualizar, 15_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!rodando) return;
    const id = window.setInterval(() => {
      setRestante((prev) => {
        if (prev <= 1) {
          setRodando(false);
          tocarClique("ok");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [rodando]);

  useEffect(() => {
    if (!aberto) return;
    const onPointer = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setAberto(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false);
    };
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [aberto]);

  const progresso = 1 - restante / CICLO_SEGUNDOS;
  const circunferencia = 2 * Math.PI * 22;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          tocarClique("suave");
          setAberto((v) => !v);
        }}
        aria-expanded={aberto}
        aria-label={t.abrirAria}
        className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium tabular transition-colors ${
          rodando
            ? "border-accent bg-accent-soft text-accent"
            : "border-transparent text-ink-2 hover:border-line hover:bg-surface hover:text-ink"
        }`}
      >
        {rodando ? (
          <Timer className="size-3.5" strokeWidth={1.8} aria-hidden />
        ) : (
          <Clock className="size-3.5 text-ink-3" strokeWidth={1.7} aria-hidden />
        )}
        <span>{rodando ? formatarTimer(restante) : hora || "--:--"}</span>
      </button>

      {aberto && (
        <div
          role="dialog"
          aria-label={t.titulo}
          className="plate absolute right-0 top-full z-40 mt-2 w-72 rounded-xl p-4 shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-line pb-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <Timer className="size-3.5 text-accent" strokeWidth={1.8} aria-hidden />
              {pt ? "Timer de foco" : "Focus timer"}
            </span>
            <span className="text-ink-3 tabular">
              {t.cidade} · {hora || "--:--"}
            </span>
          </div>

          <div className="my-4 flex items-center gap-4">
            <svg viewBox="0 0 56 56" className="size-14 shrink-0" aria-hidden>
              <circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                stroke="var(--line)"
                strokeWidth="2.5"
              />
              <circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={circunferencia}
                strokeDashoffset={circunferencia * (1 - progresso)}
                transform="rotate(-90 28 28)"
              />
            </svg>
            <div>
              <div className="font-display text-3xl font-light tracking-tight text-ink tabular">
                {formatarTimer(restante)}
              </div>
              <div className="text-xs text-ink-3">
                {restante === 0
                  ? t.concluido
                  : rodando
                    ? pt
                      ? "Em andamento"
                      : "Running"
                    : pt
                      ? "Silencioso · 25 min"
                      : "Silent · 25 min"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                tocarClique("forte");
                if (restante === 0) setRestante(CICLO_SEGUNDOS);
                setRodando((r) => !r);
              }}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-xs font-medium text-surface-hi transition-opacity hover:opacity-90"
            >
              {rodando ? (
                <Pause className="size-3.5" strokeWidth={1.8} aria-hidden />
              ) : (
                <Play className="size-3.5" strokeWidth={1.8} aria-hidden />
              )}
              {rodando ? t.pausar : t.iniciar}
            </button>
            <button
              type="button"
              onClick={() => {
                tocarClique("suave");
                setRodando(false);
                setRestante(CICLO_SEGUNDOS);
              }}
              aria-label={t.reiniciar}
              className="key-cap inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-2 hover:text-ink"
            >
              <RotateCcw className="size-3.5" strokeWidth={1.7} aria-hidden />
            </button>
          </div>

          <div className="mt-3 border-t border-line pt-2.5">
            <Link
              href={caminhoDoCase(idioma, "enki")}
              onClick={() => setAberto(false)}
              className="inline-flex items-center gap-1 text-xs font-medium text-ink-2 transition-colors hover:text-accent"
            >
              <span>{pt ? "Inspirado no Enki" : "Inspired by Enki"}</span>
              <ArrowRight className="size-3" strokeWidth={1.8} aria-hidden />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
