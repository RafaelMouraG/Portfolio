import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";
import {
  caminhoAgora,
  caminhoDaHome,
  conteudo,
  textos,
  type Idioma,
} from "@/lib/i18n";
import { BarraInstrumento } from "./BarraInstrumento";
import { Rodape } from "./Rodape";

export function PaginaAgora({ idioma }: { idioma: Idioma }) {
  const { perfil } = conteudo[idioma];
  const t = textos[idioma].agora;
  const outroIdioma: Idioma = idioma === "pt" ? "en" : "pt";

  return (
    <div className="min-h-screen">
      <BarraInstrumento
        idioma={idioma}
        destinoIdioma={caminhoAgora(outroIdioma)}
        localAtivo="bh"
      />

      <main id="conteudo" className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          href={caminhoDaHome(idioma)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 transition-colors hover:text-accent"
        >
          <ArrowLeft className="size-4" strokeWidth={1.8} aria-hidden />
          <span>{idioma === "pt" ? "Voltar" : "Back"}</span>
        </Link>

        <header className="plate mt-6 rounded-2xl p-6 sm:p-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-3">
            <Calendar className="size-3.5 text-accent" strokeWidth={1.75} aria-hidden />
            <span>
              {t.atualizado} {perfil.agora.atualizadoEm}
            </span>
          </div>
          <h1 className="mt-3 font-display text-4xl font-light tracking-[-0.03em] text-ink sm:text-5xl">
            {t.titulo}
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-2">
            {perfil.agora.abertura}
          </p>
        </header>

        <section className="mt-6 space-y-4">
          {perfil.agora.entradas.map((entrada, i) => (
            <article
              key={entrada.titulo}
              className="plate rounded-2xl p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-ink-3">
                <span className="inline-flex items-center gap-2">
                  <span className="font-medium text-ink tabular">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span aria-hidden>·</span>
                  <span className="uppercase tracking-wider">{entrada.frente}</span>
                </span>
                <span className="rounded border border-line bg-recess px-2 py-0.5 text-accent">
                  {entrada.escala}
                </span>
              </div>
              <h2 className="mt-2.5 font-display text-2xl font-light tracking-tight text-ink">
                {entrada.titulo}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-2 sm:text-[15px]">
                {entrada.detalhe}
              </p>
            </article>
          ))}
        </section>

        <section className="mt-6 rounded-xl border border-line bg-recess/70 p-6">
          <div className="font-mono text-[10.5px] uppercase tracking-wider text-ink-3">
            {t.fora}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            {perfil.agora.foraDoCodigo}
          </p>
        </section>

      </main>

      <Rodape
        idioma={idioma}
        destinoIdioma={caminhoAgora(outroIdioma)}
        compacto
      />
    </div>
  );
}
