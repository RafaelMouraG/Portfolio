import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink, Lock, Play, Video } from "lucide-react";
import type { Projeto } from "@/content/projetos";
import { COORDENADAS } from "@/lib/estado";
import {
  caminhoDaHome,
  caminhoDoCase,
  conteudo,
  textos,
  type Idioma,
} from "@/lib/i18n";
import { BarraInstrumento } from "./BarraInstrumento";
import { DiagramaVivo } from "./DiagramaVivo";
import { ExperimentoAtlasLeaf } from "./ExperimentoAtlasLeaf";
import { ExperimentoArgosNdvi } from "./ExperimentoArgosNdvi";
import { ExperimentoBiblioo } from "./ExperimentoBiblioo";
import { LabCompacto } from "./LabsCompactos";
import { Rodape } from "./Rodape";

export function PaginaCase({
  projeto,
  idioma,
}: {
  projeto: Projeto;
  idioma: Idioma;
}) {
  const { projetos } = conteudo[idioma];
  const t = textos[idioma];
  const outroIdioma: Idioma = idioma === "pt" ? "en" : "pt";
  const coord = COORDENADAS[projeto.local];

  const listaNav = projeto.destaque
    ? projetos.filter((p) => p.destaque)
    : projetos;
  const idx = listaNav.findIndex((p) => p.slug === projeto.slug);
  const anterior = idx > 0 ? listaNav[idx - 1] : listaNav[listaNav.length - 1];
  const proximo = idx < listaNav.length - 1 ? listaNav[idx + 1] : listaNav[0];

  return (
    <div id="topo" className="min-h-screen">
      <BarraInstrumento
        idioma={idioma}
        destinoIdioma={caminhoDoCase(outroIdioma, projeto.slug)}
        localAtivo={projeto.local}
      />

      <main id="conteudo" className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href={caminhoDaHome(idioma)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 transition-colors hover:text-accent"
          >
            <ArrowLeft className="size-4" strokeWidth={1.8} aria-hidden />
            <span>{idioma === "pt" ? "Voltar" : "Back"}</span>
          </Link>
          <span className="text-xs text-ink-3">
            {idioma === "pt" ? coord.nomePt : coord.nomeEn}
          </span>
        </div>

        {!projeto.destaque && (
          <div className="mt-4 rounded-lg border border-line bg-recess px-4 py-2.5 font-mono text-[11px] text-ink-2">
            {t.caso.arquivoAviso}
          </div>
        )}

        {/* ---------- CAPA + FICHA TÉCNICA (LINER NOTES) ---------- */}
        <header className="plate mt-6 overflow-hidden rounded-2xl">
          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="font-medium text-ink tabular">{projeto.codigo}</span>
              <span className="text-ink-3" aria-hidden>·</span>
              <span className="text-accent">{projeto.escalaRotulo}</span>
              <span className="text-ink-3" aria-hidden>·</span>
              <span className="text-ink-3">{projeto.status}</span>
            </div>

            <h1 className="mt-3 font-display text-4xl font-light leading-[1.06] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[54px]">
              {projeto.titulo}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-2 sm:text-[17px]">
              {projeto.resumo}
            </p>

            {/* Métrica principal */}
            <div className="mt-7 flex flex-wrap items-baseline gap-x-3.5 gap-y-1 border-l-2 border-accent pl-4">
              {projeto.metrica.antes && (
                <span className="font-display text-2xl font-light text-ink-3 line-through decoration-accent/80 tabular sm:text-3xl">
                  {projeto.metrica.antes}
                </span>
              )}
              <span className="font-display text-4xl font-normal tracking-tight text-ink tabular sm:text-[42px]">
                {projeto.metrica.valor}
              </span>
              <span className="font-mono text-xs text-ink-2">
                {projeto.metrica.rotulo}
              </span>
            </div>

            {projeto.metrica.etapas && (
              <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px]">
                {projeto.metrica.etapas.map((et, i) => (
                  <span key={et.rotulo} className="inline-flex items-center gap-2">
                    <span
                      className={`rounded border px-2.5 py-1 tabular ${
                        et.destaque
                          ? "border-accent/50 bg-accent-soft font-medium text-accent"
                          : et.riscado
                            ? "border-line bg-recess text-ink-3 line-through decoration-accent/70"
                            : "border-line bg-recess text-ink-2"
                      }`}
                    >
                      {et.valor} · {et.rotulo}
                    </span>
                    {i < projeto.metrica.etapas!.length - 1 && (
                      <span className="text-ink-3" aria-hidden>→</span>
                    )}
                  </span>
                ))}
              </div>
            )}

            {/* Links externos */}
            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              {projeto.links.demo && (
                <a
                  href={projeto.links.demo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-sm font-medium text-surface-hi transition-opacity hover:opacity-90"
                >
                  <span>{idioma === "pt" ? "Abrir site" : "Open live"}</span>
                  <ExternalLink className="size-3.5" strokeWidth={1.8} aria-hidden />
                </a>
              )}
              {projeto.links.repo && (
                <a
                  href={projeto.links.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="key-cap inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-ink hover:border-accent! hover:text-accent"
                >
                  <span>{idioma === "pt" ? "Repositório" : "Repository"}</span>
                  <ExternalLink className="size-3.5" strokeWidth={1.8} aria-hidden />
                </a>
              )}
              {projeto.links.video && (
                <a
                  href={projeto.links.video}
                  target="_blank"
                  rel="noreferrer"
                  className="key-cap inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-ink hover:border-accent! hover:text-accent"
                >
                  <Video className="size-3.5" strokeWidth={1.8} aria-hidden />
                  <span>{idioma === "pt" ? "Demo em vídeo" : "Video demo"}</span>
                </a>
              )}
              {projeto.links.privado && (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-recess px-3.5 py-2 text-xs font-medium text-ink-3">
                  <Lock className="size-3.5" strokeWidth={1.75} aria-hidden />
                  {t.caso.links.privado}
                </span>
              )}
            </div>
          </div>

          {/* Ficha técnica estilo encarte */}
          <dl className="grid gap-px border-t border-line bg-line sm:grid-cols-2">
            <div className="bg-recess/55 px-6 py-4">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-ink-3">
                {t.caso.ficha.papel}
              </dt>
              <dd className="mt-1 text-[13.5px] leading-relaxed text-ink">
                {projeto.papel}
              </dd>
            </div>
            <div className="bg-recess/55 px-6 py-4">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-ink-3">
                {t.caso.ficha.fronteiras}
              </dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {projeto.fronteiras.map((f) => (
                  <span
                    key={f}
                    className="rounded border border-line bg-surface px-2 py-0.5 font-mono text-[10.5px] text-ink-2"
                  >
                    {f}
                  </span>
                ))}
              </dd>
            </div>
            <div className="bg-recess/55 px-6 py-4">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-ink-3">
                {t.caso.ficha.contexto} · {t.caso.ficha.origem}
              </dt>
              <dd className="mt-1 font-mono text-xs text-ink-2">
                {projeto.contexto} · {idioma === "pt" ? coord.nomePt : coord.nomeEn}
              </dd>
            </div>
            <div className="bg-recess/55 px-6 py-4">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-ink-3">
                {t.caso.ficha.stack}
              </dt>
              <dd className="mt-1.5 flex flex-wrap gap-1.5">
                {projeto.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-line bg-surface px-2 py-0.5 font-mono text-[10px] text-ink"
                  >
                    {tech}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </header>

        {/* ---------- DIAGRAMA VIVO ---------- */}
        <figure className="plate mt-6 overflow-hidden rounded-2xl">
          <div className="oled-screen relative aspect-[2/1] w-full border-0! shadow-none!">
            <DiagramaVivo slug={projeto.slug} idioma={idioma} />
          </div>
          <figcaption className="border-t border-line bg-recess/50 px-5 py-2.5 font-mono text-[11px] text-ink-2">
            fig. {projeto.codigo} — {projeto.legenda}
          </figcaption>
        </figure>

        {/* ---------- MICRO-EXPERIMENTO INTERATIVO ---------- */}
        {projeto.experimento ? (
          <div className="mt-8">
            {projeto.experimento === "atlasleaf" && (
              <ExperimentoAtlasLeaf idioma={idioma} />
            )}
            {projeto.experimento === "argos-ndvi" && (
              <ExperimentoArgosNdvi idioma={idioma} />
            )}
            {projeto.experimento === "biblioo" && (
              <ExperimentoBiblioo idioma={idioma} />
            )}
          </div>
        ) : projeto.destaque ? (
          <section id="experimento" className="plate mt-8 overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-line bg-recess/60 px-5 py-3 text-xs font-semibold text-ink">
              <span className="inline-flex items-center gap-2">
                <Play className="size-3.5 text-ok" strokeWidth={2} aria-hidden />
                {idioma === "pt" ? "Simulador interativo" : "Interactive simulator"}
              </span>
            </div>
            <div className="oled-screen min-h-[240px] border-0! p-2 shadow-none!">
              <LabCompacto slug={projeto.slug} idioma={idioma} />
            </div>
          </section>
        ) : null}

        {/* ---------- TABELA DO PILOTO (LLM-BENCH) ---------- */}
        {projeto.tabelaPiloto && (
          <section className="mt-8 overflow-hidden rounded-xl border border-line bg-surface">
            <div className="border-b border-line bg-recess/70 px-5 py-3 font-mono text-[10.5px] uppercase tracking-wider text-ink sm:px-6">
              {t.caso.pilotoTitulo}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-[11px] tabular">
                <thead className="border-b border-line bg-recess/40 text-[10px] uppercase tracking-wider text-ink-3">
                  <tr>
                    {t.caso.pilotoColunas.map((col) => (
                      <th key={col} className="whitespace-nowrap px-4 py-2.5">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {projeto.tabelaPiloto.linhas.map((l) => (
                    <tr
                      key={l.participante}
                      className={l.aceito ? "" : "bg-accent-soft/45"}
                    >
                      <td className="whitespace-nowrap px-4 py-2.5 font-medium text-ink">
                        {l.participante}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-ink-2">
                        {l.harness}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-ink-2">
                        {l.stack}
                      </td>
                      <td
                        className={`whitespace-nowrap px-4 py-2.5 font-medium ${
                          l.aceito ? "text-ok" : "text-accent"
                        }`}
                      >
                        {l.requisitos}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-ink-2">
                        {l.tempo}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-ink-2">
                        {l.custoEst}
                      </td>
                      <td className="min-w-[200px] px-4 py-2.5 font-sans text-xs text-ink-2">
                        {l.nota}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-line bg-recess/35 px-5 py-2.5 font-mono text-[10px] leading-relaxed text-ink-3 sm:px-6">
              {projeto.tabelaPiloto.aviso}
            </p>
          </section>
        )}

        {/* ---------- 4 ATOS FDE ---------- */}
        <article className="mt-8 space-y-5">
          {(
            [
              ["realidade", t.caso.atos.realidade],
              ["fronteiraFeia", t.caso.atos.fronteiraFeia],
              ["arquitetura", t.caso.atos.arquitetura],
              ["resultado", t.caso.atos.resultado],
            ] as const
          ).map(([chave, titulo]) => (
            <section
              key={chave}
              className="rounded-xl border border-line bg-surface p-6 sm:p-8"
            >
              <h2 className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
                {titulo}
              </h2>
              <p className="mt-3 text-[15.5px] leading-[1.72] text-ink-2">
                {projeto.case[chave]}
              </p>
            </section>
          ))}
        </article>

        {/* ---------- CAPTURAS (QUANDO EXISTEM) ---------- */}
        {projeto.capturas && projeto.capturas.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-3">
              {t.caso.capturas}
            </h2>
            <div
              className={`grid gap-4 ${
                projeto.capturas.length > 1 ? "sm:grid-cols-2" : "grid-cols-1"
              }`}
            >
              {projeto.capturas.map((cap) => (
                <figure
                  key={cap.src}
                  className="overflow-hidden rounded-xl border border-line bg-surface p-2"
                >
                  <Image
                    src={cap.src}
                    alt={cap.alt}
                    width={cap.largura}
                    height={cap.altura}
                    className={`h-auto w-full rounded-lg border border-line object-cover ${
                      cap.altura > cap.largura ? "mx-auto max-h-[520px] w-auto" : ""
                    }`}
                  />
                  <figcaption className="px-2 pt-2 font-mono text-[10.5px] text-ink-3">
                    {cap.alt}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* ---------- NOTAS DE GRAVAÇÃO (TEMPERO B · LINER NOTES) ---------- */}
        <section className="mt-8 overflow-hidden rounded-xl border border-line-strong bg-recess/70">
          <div className="border-b border-line px-6 py-4">
            <h2 className="font-display text-2xl font-light tracking-tight text-ink">
              {t.caso.notasTitulo}
            </h2>
            <p className="mt-0.5 font-mono text-[10.5px] text-ink-3">
              {t.caso.notasSub}
            </p>
          </div>
          <div className="grid divide-y divide-line md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="p-6">
              <div className="font-mono text-[10px] uppercase tracking-wider text-accent">
                {t.caso.primeiraTomada}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                {projeto.notas.primeiraTomada}
              </p>
            </div>
            <div className="p-6">
              <div className="font-mono text-[10px] uppercase tracking-wider text-ink-2">
                {t.caso.regravariaHoje}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                {projeto.notas.regravariaHoje}
              </p>
            </div>
          </div>
        </section>

        {/* ---------- NAVEGAÇÃO ENTRE PROJETOS ---------- */}
        <nav
          aria-label="Case navigation"
          className="mt-10 grid gap-3 sm:grid-cols-2"
        >
          <Link
            href={caminhoDoCase(idioma, anterior.slug)}
            className="plate group rounded-2xl p-5 transition-colors hover:border-line-strong"
          >
            <div className="inline-flex items-center gap-1 text-xs text-ink-3">
              <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden />
              <span>{idioma === "pt" ? "Anterior" : "Previous"}</span>
            </div>
            <div className="mt-1 font-display text-xl font-normal text-ink transition-colors group-hover:text-accent">
              {anterior.nomeCurto ?? anterior.titulo}
            </div>
          </Link>
          <Link
            href={caminhoDoCase(idioma, proximo.slug)}
            className="plate group rounded-2xl p-5 text-left transition-colors hover:border-line-strong sm:text-right"
          >
            <div className="inline-flex items-center gap-1 text-xs text-ink-3 sm:justify-end">
              <span>{idioma === "pt" ? "Próximo" : "Next"}</span>
              <ArrowRight className="size-3.5" strokeWidth={1.75} aria-hidden />
            </div>
            <div className="mt-1 font-display text-xl font-normal text-ink transition-colors group-hover:text-accent">
              {proximo.nomeCurto ?? proximo.titulo}
            </div>
          </Link>
        </nav>
      </main>

      <Rodape
        idioma={idioma}
        destinoIdioma={caminhoDoCase(outroIdioma, projeto.slug)}
        compacto
      />
    </div>
  );
}
