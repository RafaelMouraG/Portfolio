import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink, Lock, Video } from "lucide-react";
import type { Projeto } from "@/content/projetos";
import { COORDENADAS } from "@/lib/estado";
import { caminhoDaHome, caminhoDoCase, conteudo, textos, type Idioma } from "@/lib/i18n";
import { BarraInstrumento } from "./BarraInstrumento";
import { DiagramaVivo } from "./DiagramaVivo";
import { ExperimentoAtlasLeaf } from "./ExperimentoAtlasLeaf";
import { ExperimentoArgosNdvi } from "./ExperimentoArgosNdvi";
import { ExperimentoBiblioo } from "./ExperimentoBiblioo";
import { Localizador, METROS } from "./EscalaObservacao";
import { LabCompacto } from "./LabsCompactos";
import { Rodape } from "./Rodape";

/* Evidências reais que ainda faltam: ficam marcadas, nunca inventadas. */
const PENDENTES: Record<string, Array<{ pt: string; en: string }>> = {
  "hortifruti-santa-luzia": [
    {
      pt: "Captura de tela do sistema em uso, com dados do cliente anonimizados.",
      en: "Screenshot of the system in use, with the client's data anonymised.",
    },
    {
      pt: "Depoimento curto de um gestor do hortifruti sobre a rotina antes e depois.",
      en: "A short quote from one of the managers about the routine before and after.",
    },
  ],
};

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-12 gap-y-3 border-t border-ink pt-5 lg:grid-cols-[14rem_1fr]">
      <h2 className="text-xl font-semibold tracking-[-0.01em] text-ink">{titulo}</h2>
      <div className="max-w-[60ch] text-lg leading-[1.7] text-ink-2">{children}</div>
    </section>
  );
}

export function PaginaCase({ projeto, idioma }: { projeto: Projeto; idioma: Idioma }) {
  const { projetos } = conteudo[idioma];
  const t = textos[idioma];
  const pt = idioma === "pt";
  const outroIdioma: Idioma = pt ? "en" : "pt";
  const coord = COORDENADAS[projeto.local];
  const [escalaCurta] = projeto.escalaRotulo.split(" · ");

  const listaNav = projeto.destaque ? projetos.filter((p) => p.destaque) : projetos;
  const idx = listaNav.findIndex((p) => p.slug === projeto.slug);
  const anterior = idx > 0 ? listaNav[idx - 1] : listaNav[listaNav.length - 1];
  const proximo = idx < listaNav.length - 1 ? listaNav[idx + 1] : listaNav[0];
  const pendentes = PENDENTES[projeto.slug];

  const ficha: Array<[string, React.ReactNode]> = [
    [pt ? "Meu papel" : "My role", projeto.papel],
    [pt ? "Integrações" : "Integrations", projeto.fronteiras.join(" · ")],
    [pt ? "Contexto" : "Context", `${projeto.contexto} · ${pt ? coord.nomePt : coord.nomeEn}`],
    [pt ? "Situação" : "Status", projeto.status],
    ["Stack", projeto.stack.join(" · ")],
  ];

  let figura = 1;

  return (
    <div className="min-h-screen">
      <BarraInstrumento idioma={idioma} destinoIdioma={caminhoDoCase(outroIdioma, projeto.slug)} atual="case" />

      <main id="conteudo" className="mx-auto max-w-6xl px-4 pt-8 pb-6 sm:px-6">
        <Link
          href={`${caminhoDaHome(idioma)}#folha-${projeto.slug}`}
          className="inline-flex items-center gap-1.5 text-[0.95rem] font-medium text-hydro underline"
        >
          <ArrowLeft className="size-4" strokeWidth={1.8} aria-hidden />
          <span>{pt ? "Todos os projetos" : "All projects"}</span>
        </Link>

        {!projeto.destaque && (
          <p className="mt-4 border border-dashed border-ink-3 px-4 py-2.5 text-md text-ink-2">{t.caso.arquivoAviso}</p>
        )}

        {/* ---------- título da folha ---------- */}
        <header className="neatline mt-6 bg-paper-hi">
          <div className="grid gap-x-10 gap-y-6 p-6 sm:p-10 lg:grid-cols-[1fr_auto]">
            <div className="min-w-0">
              <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] leading-[0.95] font-bold tracking-[-0.03em] text-ink" style={{ fontStretch: "110%" }}>
                {projeto.titulo}
              </h1>
              <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-ink-2 sm:text-xl">{projeto.resumo}</p>
            </div>
            <div className="flex flex-col gap-3 lg:items-end lg:text-right">
              <span
                className={`algarismo-escala block leading-none ${
                  METROS[projeto.escala] === undefined && projeto.escala !== "10ms"
                    ? "text-3xl sm:text-4xl"
                    : "text-6xl sm:text-7xl"
                }`}
              >
                {escalaCurta}
              </span>
              <span className="block text-sm text-ink-2">{pt ? "escala do problema" : "scale of the problem"}</span>
              <Localizador escala={projeto.escala} local={projeto.local} idioma={idioma} className="lg:text-left" />
            </div>
          </div>

          <div className="grid border-t border-ink lg:grid-cols-[1fr_1.4fr]">
            <div className="border-b border-ink p-6 sm:p-10 lg:border-r lg:border-b-0">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                {projeto.metrica.antes && (
                  <span className="text-3xl font-medium text-ink-3 line-through decoration-2 tabular">
                    {projeto.metrica.antes}
                  </span>
                )}
                <span className="text-4xl font-bold tracking-[-0.02em] text-road tabular sm:text-5xl">
                  {projeto.metrica.valor}
                </span>
              </div>
              <p className="mt-2 text-md text-ink-2">{projeto.metrica.rotulo}</p>

              {projeto.metrica.etapas && (
                <ol className="mt-5 space-y-1.5 text-md tabular">
                  {projeto.metrica.etapas.map((et) => (
                    <li
                      key={et.rotulo}
                      className={
                        et.destaque
                          ? "font-semibold text-ink"
                          : et.riscado
                            ? "text-ink-3 line-through"
                            : "text-ink-2"
                      }
                    >
                      {et.valor} · {et.rotulo}
                    </li>
                  ))}
                </ol>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {projeto.links.demo && (
                  <a
                    href={projeto.links.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 border border-road bg-road px-4 py-2.5 text-[0.95rem] font-semibold text-white hover:border-ink hover:bg-ink"
                  >
                    <span>{pt ? "Ver no ar" : "See it live"}</span>
                    <ExternalLink className="size-4" strokeWidth={1.8} aria-hidden />
                  </a>
                )}
                {projeto.links.repo && (
                  <a
                    href={projeto.links.repo}
                    target="_blank"
                    rel="noreferrer"
                    className="key-cap inline-flex items-center gap-2 px-4 py-2.5 text-[0.95rem] font-semibold"
                  >
                    <span>{pt ? "Código no GitHub" : "Code on GitHub"}</span>
                    <ExternalLink className="size-4" strokeWidth={1.8} aria-hidden />
                  </a>
                )}
                {projeto.links.video && (
                  <a
                    href={projeto.links.video}
                    target="_blank"
                    rel="noreferrer"
                    className="key-cap inline-flex items-center gap-2 px-4 py-2.5 text-[0.95rem] font-semibold"
                  >
                    <Video className="size-4" strokeWidth={1.8} aria-hidden />
                    <span>{pt ? "Vídeo da demo" : "Demo video"}</span>
                  </a>
                )}
                {projeto.links.privado && (
                  <span className="inline-flex items-center gap-1.5 text-md text-ink-2">
                    <Lock className="size-4" strokeWidth={1.75} aria-hidden />
                    {t.caso.links.privado}
                  </span>
                )}
              </div>
            </div>

            <dl className="divide-y divide-line-strong px-6 py-2 sm:px-10">
              {ficha.map(([rotulo, valor]) => (
                <div key={rotulo} className="grid gap-1 py-3 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
                  <dt className="text-sm font-semibold text-ink">{rotulo}</dt>
                  <dd className="text-md leading-relaxed text-ink-2">{valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        {/* ---------- o caso ---------- */}
        <div className="mt-16 space-y-14">
          <Secao titulo={pt ? "O problema" : "The problem"}>
            <p>{projeto.case.realidade}</p>
          </Secao>
          <Secao titulo={pt ? "A parte difícil" : "The hard part"}>
            <p>{projeto.case.fronteiraFeia}</p>
          </Secao>
          <Secao titulo={pt ? "O que construí" : "What I built"}>
            <p>{projeto.case.arquitetura}</p>
            <figure className="mt-8 border border-ink bg-paper-hi">
              <div className="px-4 py-6 sm:py-8">
                <div className="relative mx-auto aspect-[2/1] w-full max-w-[600px]">
                  <DiagramaVivo slug={projeto.slug} idioma={idioma} />
                </div>
              </div>
              <figcaption className="border-t border-line-strong px-5 py-3 text-sm text-ink-2">
                <span className="font-semibold text-ink">{pt ? `Figura ${figura++}. ` : `Figure ${figura++}. `}</span>
                {projeto.legenda}
              </figcaption>
            </figure>
          </Secao>
          <Secao titulo={pt ? "Resultado" : "Result"}>
            <p>{projeto.case.resultado}</p>
          </Secao>
        </div>

        {/* ---------- experimento interativo ---------- */}
        {(projeto.experimento || projeto.destaque) && (
          <section aria-labelledby="titulo-experimento" className="mt-16">
            <h2 id="titulo-experimento" className="text-2xl font-semibold tracking-[-0.01em] text-ink">
              {pt ? `Figura ${figura}. Teste você mesmo` : `Figure ${figura}. Try it yourself`}
            </h2>
            <p className="mt-1 text-md text-ink-2">
              {pt ? "Simulação interativa com dados fictícios." : "Interactive simulation with made-up data."}
            </p>
            <div className="mt-5">
              {projeto.experimento === "atlasleaf" && <ExperimentoAtlasLeaf idioma={idioma} />}
              {projeto.experimento === "argos-ndvi" && <ExperimentoArgosNdvi idioma={idioma} />}
              {projeto.experimento === "biblioo" && <ExperimentoBiblioo idioma={idioma} />}
              {!projeto.experimento && (
                <div className="oled-screen min-h-[260px] border-ink">
                  <LabCompacto slug={projeto.slug} idioma={idioma} />
                </div>
              )}
            </div>
          </section>
        )}

        {/* ---------- tabela do piloto (llm-bench) ---------- */}
        {projeto.tabelaPiloto && (
          <section aria-labelledby="titulo-piloto" className="mt-16">
            <h2 id="titulo-piloto" className="text-2xl font-semibold tracking-[-0.01em] text-ink">
              {t.caso.pilotoTitulo}
            </h2>
            <div className="mt-4 overflow-x-auto border-y border-ink">
              <table className="w-full text-left text-md tabular">
                <thead className="border-b border-ink text-sm text-ink">
                  <tr>
                    {t.caso.pilotoColunas.map((col) => (
                      <th key={col} scope="col" className="px-3 py-2.5 font-semibold whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-strong">
                  {projeto.tabelaPiloto.linhas.map((l) => (
                    <tr key={l.participante} className={l.aceito ? "" : "bg-road-tint/60"}>
                      <th scope="row" className="px-3 py-2.5 font-semibold whitespace-nowrap text-ink">
                        {l.participante}
                      </th>
                      <td className="px-3 py-2.5 whitespace-nowrap text-ink-2">{l.harness}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-ink-2">{l.stack}</td>
                      <td className={`px-3 py-2.5 font-semibold whitespace-nowrap ${l.aceito ? "text-veg-ink" : "text-road"}`}>
                        {l.requisitos}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-ink-2">{l.tempo}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-ink-2">{l.custoEst}</td>
                      <td className="min-w-[220px] px-3 py-2.5 text-sm text-ink-2">{l.nota}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-ink-2">{projeto.tabelaPiloto.aviso}</p>
          </section>
        )}

        {/* ---------- capturas e evidências pendentes ---------- */}
        {((projeto.capturas && projeto.capturas.length > 0) || pendentes) && (
          <section aria-labelledby="titulo-capturas" className="mt-16">
            <h2 id="titulo-capturas" className="text-2xl font-semibold tracking-[-0.01em] text-ink">
              {pt ? "Imagens do projeto" : "Project images"}
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {projeto.capturas?.map((cap) => (
                <figure key={cap.src} className="border border-ink bg-paper-hi">
                  <Image
                    src={cap.src}
                    alt={cap.alt}
                    width={cap.largura}
                    height={cap.altura}
                    loading="lazy"
                    className={`h-auto w-full object-cover ${cap.altura > cap.largura ? "mx-auto max-h-[520px] w-auto" : ""}`}
                  />
                  <figcaption className="border-t border-line-strong px-4 py-2.5 text-sm text-ink-2">{cap.alt}</figcaption>
                </figure>
              ))}
              {pendentes?.map((p) => (
                <div
                  key={p.pt}
                  className="flex min-h-40 flex-col justify-center border-2 border-dashed border-ink-3 bg-paper px-5 py-6"
                >
                  <p className="text-md font-semibold text-ink">{pt ? "Espaço reservado" : "Reserved slot"}</p>
                  <p className="mt-1 text-md text-ink-2">{pt ? p.pt : p.en}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ---------- o que eu faria diferente ---------- */}
        <div className="mt-16 space-y-14">
          <Secao titulo={pt ? "O que deu errado na primeira versão" : "What went wrong the first time"}>
            <p>{projeto.notas.primeiraTomada}</p>
          </Secao>
          <Secao titulo={pt ? "O que eu faria diferente hoje" : "What I'd do differently today"}>
            <p>{projeto.notas.regravariaHoje}</p>
          </Secao>
        </div>

        {/* ---------- índice de folhas: todos os projetos, este em destaque ---------- */}
        <nav aria-label={pt ? "Índice de folhas" : "Sheet index"} className="mt-20">
          <h2 className="text-sm font-semibold text-ink">{pt ? "Índice de folhas" : "Sheet index"}</h2>
          <ol className="mt-3 grid grid-cols-2 border-t border-l border-ink sm:grid-cols-4 lg:grid-cols-7">
            {listaNav.map((p) => {
              const atual = p.slug === projeto.slug;
              const [escala] = p.escalaRotulo.split(" · ");
              return (
                <li key={p.slug} className="border-r border-b border-ink">
                  <Link
                    href={caminhoDoCase(idioma, p.slug)}
                    aria-current={atual ? "page" : undefined}
                    className={`block h-full px-3 py-2.5 transition-colors ${
                      atual ? "bg-ink text-paper-hi" : "hover:bg-veg/55"
                    }`}
                  >
                    <span className={`block text-xs tabular ${atual ? "text-paper-hi" : "text-sepia"}`}>{escala}</span>
                    <span className="mt-0.5 block text-sm leading-tight font-semibold">{p.nomeCurto ?? p.titulo}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* ---------- navegação entre projetos ---------- */}
        <nav aria-label={pt ? "Folhas vizinhas" : "Adjoining sheets"} className="mt-8 grid border-y border-ink sm:grid-cols-2">
          <Link
            href={caminhoDoCase(idioma, anterior.slug)}
            className="group px-1 py-5 hover:bg-veg/55 sm:border-r sm:border-ink sm:px-5"
          >
            <span className="inline-flex items-center gap-1.5 text-sm text-ink-2">
              <ArrowLeft className="size-4" strokeWidth={1.8} aria-hidden />
              {pt ? "Anterior" : "Previous"}
            </span>
            <span className="mt-1 block text-2xl font-semibold text-ink group-hover:underline">
              {anterior.nomeCurto ?? anterior.titulo}
            </span>
          </Link>
          <Link
            href={caminhoDoCase(idioma, proximo.slug)}
            className="group border-t border-ink px-1 py-5 hover:bg-veg/55 sm:border-t-0 sm:px-5 sm:text-right"
          >
            <span className="inline-flex items-center gap-1.5 text-sm text-ink-2">
              {pt ? "Próximo" : "Next"}
              <ArrowRight className="size-4" strokeWidth={1.8} aria-hidden />
            </span>
            <span className="mt-1 block text-2xl font-semibold text-ink group-hover:underline">
              {proximo.nomeCurto ?? proximo.titulo}
            </span>
          </Link>
        </nav>
      </main>

      <Rodape idioma={idioma} destinoIdioma={caminhoDoCase(outroIdioma, projeto.slug)} compacto />
    </div>
  );
}
