import Link from "next/link";
import { ArrowLeft, Clock, Cpu, Headphones, Music } from "lucide-react";
import {
  caminhoColophon,
  caminhoDaHome,
  caminhoDoCase,
  conteudo,
  textos,
  type Idioma,
} from "@/lib/i18n";
import { BarraInstrumento } from "./BarraInstrumento";
import { Rodape } from "./Rodape";

export function PaginaColophon({ idioma }: { idioma: Idioma }) {
  const { perfil } = conteudo[idioma];
  const t = textos[idioma].colophon;
  const outroIdioma: Idioma = idioma === "pt" ? "en" : "pt";

  return (
    <div className="min-h-screen">
      <BarraInstrumento
        idioma={idioma}
        destinoIdioma={caminhoColophon(outroIdioma)}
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
          <div className="font-mono text-[10.5px] uppercase tracking-wider text-accent">
            {t.etiqueta}
          </div>
          <h1 className="mt-3 font-display text-4xl font-light tracking-[-0.03em] text-ink sm:text-5xl">
            {t.titulo}
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-2">
            {perfil.colophon.abertura}
          </p>
        </header>

        {/* Arquitetura do site */}
        <section className="plate mt-6 overflow-hidden rounded-2xl">
          <div className="border-b border-line px-6 py-3 font-mono text-[10.5px] uppercase tracking-wider text-ink-3">
            {t.arquitetura}
          </div>
          <dl className="divide-y divide-line">
            {perfil.colophon.arquitetura.map((row) => (
              <div
                key={row.item}
                className="grid gap-1.5 px-6 py-4 sm:grid-cols-12 sm:gap-4"
              >
                <dt className="font-mono text-xs font-medium text-ink sm:col-span-3">
                  {row.item}
                </dt>
                <dd className="text-sm leading-relaxed text-ink-2 sm:col-span-9">
                  {row.detalhe}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Transparência de agentes */}
        <section className="plate mt-6 rounded-2xl p-6 sm:p-7">
          <div className="font-mono text-[10.5px] uppercase tracking-wider text-accent">
            {perfil.colophon.agentesTitulo}
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-2 sm:text-[15px]">
            {perfil.colophon.agentesTexto}
          </p>
        </section>

        {/* Slot honesto do snapshot do Enki + bandas em rotação */}
        <section className="mt-6 grid gap-5 md:grid-cols-12">
          <div className="rounded-xl border border-line bg-surface p-6 md:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-ink-3">
                {t.enkiTitulo}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-recess px-2.5 py-1 text-xs font-medium text-ink-2">
                <Clock className="size-3.5 text-warn" strokeWidth={1.75} aria-hidden />
                {t.enkiStatus}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {t.enkiMetricas.map((rotulo) => (
                <div
                  key={rotulo}
                  className="rounded-lg border border-dashed border-line-strong bg-recess/50 px-3 py-3"
                >
                  <div className="font-display text-2xl font-light text-ink-3 tabular">—</div>
                  <div className="mt-0.5 font-mono text-[9.5px] uppercase tracking-wide text-ink-3">
                    {rotulo}
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs leading-relaxed text-ink-2">
              {perfil.colophon.enkiNota}
            </p>
            <div className="mt-3">
              <Link
                href={caminhoDoCase(idioma, "enki")}
                className="font-mono text-[11px] text-ink-2 underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
              >
                Enki (Rust + GPUI) →
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-6 md:col-span-5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
              <Music className="size-4 text-accent" strokeWidth={1.75} aria-hidden />
              <span>{t.bandasTitulo}</span>
            </div>
            <ul className="mt-4 space-y-2.5">
              {perfil.colophon.bandas.map((banda, i) => (
                <li
                  key={banda}
                  className="flex items-center justify-between border-b border-line pb-2 text-sm text-ink last:border-b-0 last:pb-0"
                >
                  <span>{banda}</span>
                  <span className="font-mono text-[10px] text-ink-3 tabular">
                    0{i + 1}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Hardware, áudio & fluxo */}
        <section id="setup" className="plate mt-6 overflow-hidden rounded-2xl">
          <div className="flex items-center gap-2 border-b border-line px-6 py-3.5 text-xs font-semibold text-ink">
            <Cpu className="size-4 text-accent" strokeWidth={1.75} aria-hidden />
            <Headphones className="size-4 text-ink-3" strokeWidth={1.75} aria-hidden />
            <span>{t.setupTitulo}</span>
          </div>
          <div className="grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            {perfil.colophon.setup.map((item, idx) => (
              <div
                key={item.nome}
                className={`p-5 sm:p-6 ${idx >= 2 ? "sm:border-t sm:border-line" : ""}`}
              >
                <div className="font-sans text-sm font-medium text-ink">{item.nome}</div>
                <div className="mt-0.5 text-xs text-ink-3">{item.papel}</div>
                <div className="mt-2 font-mono text-xs text-ink-2">{item.spec}</div>
              </div>
            ))}
          </div>
        </section>

      </main>

      <Rodape
        idioma={idioma}
        destinoIdioma={caminhoColophon(outroIdioma)}
        compacto
      />
    </div>
  );
}
