import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { CAPAS, type Capa } from "@/content/capas";
import type { Projeto } from "@/content/projetos";
import { porEscala, rotuloEscala } from "@/lib/escala";
import { COORDENADAS } from "@/lib/estado";
import {
  caminhoAgora,
  caminhoColophon,
  caminhoDaHome,
  caminhoDoCase,
  conteudo,
  textos,
  type Idioma,
} from "@/lib/i18n";
import { BotaoBusca } from "./case/BotaoBusca";
import { DiagramaVivo } from "./DiagramaVivo";
import { ExperimentoArgosNdvi } from "./ExperimentoArgosNdvi";
import { ExperimentoAtlasLeaf } from "./ExperimentoAtlasLeaf";
import { ExperimentoBiblioo } from "./ExperimentoBiblioo";
import { LabCompacto } from "./LabsCompactos";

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

const RESERVA_PADRAO: Capa = {
  tipo: "reservado",
  texto: {
    pt: "Espaço reservado: a imagem real deste projeto entra aqui.",
    en: "Reserved slot: this project's real picture goes here.",
  },
};

/* Escala tipográfica da descida (DESIGN.md). */
const H1 =
  "text-[clamp(2rem,4.6vw,4rem)] leading-[1.02] font-semibold tracking-[-0.025em] text-balance";
const H2 =
  "text-[clamp(1.35rem,2.4vw,2rem)] leading-[1.15] font-semibold tracking-[-0.015em] text-balance";
const COLUNA = "mx-auto w-full max-w-[66ch]";
const LARGO = "mx-auto w-full max-w-6xl";

// O que cada demo mostra: dado real, simulação ou mistura (cada lab detalha na própria nota).
const NOTA_LAB: Partial<Record<string, Record<Idioma, string>>> = {
  atlasleaf: {
    pt: "O limiar calibrado (0,565) e a tabela por classe são números reais do holdout; os pontos intermediários do controle e as 5 fotos são ilustrativos.",
    en: "The calibrated threshold (0.565) and the per-class table are real holdout numbers; the in-between slider points and the 5 photos are illustrative.",
  },
  "argos-ndvi": {
    pt: "Simulação no navegador com as regras reais do pipeline, aplicadas a um talhão fictício.",
    en: "In-browser simulation running the pipeline's real rules on a fictitious plot.",
  },
  biblioo: {
    pt: "Simulação do fluxo de notificações no navegador; nenhum serviço real é chamado.",
    en: "In-browser simulation of the notification flow; no real service is called.",
  },
  "llm-bench": {
    pt: "Números reais do piloto de 24/09/2026, arredondados.",
    en: "Real numbers from the 2026-09-24 pilot, rounded.",
  },
};
const NOTA_LAB_PADRAO: Record<Idioma, string> = {
  pt: "Demonstração interativa no navegador.",
  en: "Interactive in-browser demo.",
};

export function PaginaCase({
  projeto,
  idioma,
}: {
  projeto: Projeto;
  idioma: Idioma;
}) {
  const pt = idioma === "pt";
  const t = textos[idioma];
  const capa = CAPAS[projeto.slug] ?? RESERVA_PADRAO;
  const pendentes = PENDENTES[projeto.slug];
  const capturas = (projeto.capturas ?? []).filter(
    (c) => capa.tipo === "reservado" || c.src !== capa.src,
  );
  const lugar = pt
    ? COORDENADAS[projeto.local].nomePt
    : COORDENADAS[projeto.local].nomeEn;

  const ficha: Array<[string, ReactNode]> = [
    [pt ? "Meu papel" : "My role", projeto.papel],
    [pt ? "Integrações" : "Integrations", projeto.fronteiras.join(" · ")],
    [pt ? "Contexto" : "Context", `${projeto.contexto} · ${lugar}`],
    [pt ? "Situação" : "Status", projeto.status],
    ["Stack", projeto.stack.join(" · ")],
  ];
  const links = linksDoProjeto(projeto, idioma);
  if (links.length > 0 || projeto.links.privado) {
    ficha.push([
      pt ? "Links" : "Links",
      <span key="links" className="flex flex-wrap gap-x-5 gap-y-1">
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-hydro underline decoration-1 underline-offset-4"
          >
            {l.rotulo}
            <ArrowUpRight className="size-4" strokeWidth={1.8} aria-hidden />
          </a>
        ))}
        {projeto.links.privado && <span>{t.caso.links.privado}</span>}
      </span>,
    ]);
  }

  return (
    <>
      <main id="conteudo">
        <Abertura projeto={projeto} idioma={idioma} capa={capa} />

        <div
          id="texto"
          className="bg-paper px-4 pt-20 pb-28 text-ink sm:px-8 sm:pt-28"
        >
          <div className={`${COLUNA} text-lg leading-[1.65]`}>
            {!projeto.destaque && (
              <p className="mb-8 text-base text-ink-3">{t.caso.arquivoAviso}</p>
            )}

            <p className="text-[clamp(1.25rem,2vw,1.5rem)] leading-[1.45] tracking-[-0.01em] text-ink">
              {projeto.resumo}
            </p>

            <div className="mt-12 border-t border-ink pt-6">
              <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[clamp(1.35rem,2.4vw,2rem)] leading-tight font-semibold tracking-[-0.015em] tabular-nums">
                {projeto.metrica.antes && (
                  <s className="text-[0.6em] font-medium text-ink-3 decoration-2">
                    {projeto.metrica.antes}
                  </s>
                )}
                <span>{projeto.metrica.valor}</span>
              </p>
              <p className="mt-3 text-base text-ink-2">
                {projeto.metrica.rotulo}
              </p>
              {projeto.metrica.etapas && (
                <ol className="mt-5 divide-y divide-line border-y border-line text-base tabular-nums">
                  {projeto.metrica.etapas.map((et) => (
                    <li
                      key={et.rotulo}
                      className="flex items-baseline justify-between gap-4 py-2"
                    >
                      <span
                        className={et.destaque ? "font-semibold" : "text-ink-2"}
                      >
                        {et.rotulo}
                      </span>
                      <span
                        className={
                          et.riscado
                            ? "text-ink-3 line-through"
                            : et.destaque
                              ? "font-semibold"
                              : "text-ink-2"
                        }
                      >
                        {et.valor}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <dl className="mt-12 border-t border-line-strong text-base">
              {ficha.map(([rotulo, valor]) => (
                <div
                  key={rotulo}
                  className="grid gap-1 border-b border-line py-3.5 sm:grid-cols-[9rem_1fr] sm:gap-6"
                >
                  <dt className="font-semibold">{rotulo}</dt>
                  <dd className="leading-normal text-ink-2">{valor}</dd>
                </div>
              ))}
            </dl>

            <Secao titulo={pt ? "O problema" : "The problem"}>
              <p>{projeto.case.realidade}</p>
            </Secao>
            <Secao titulo={pt ? "A parte difícil" : "The hard part"}>
              <p>{projeto.case.fronteiraFeia}</p>
            </Secao>
            <Secao titulo={pt ? "O que construí" : "What I built"}>
              <p>{projeto.case.arquitetura}</p>
              <figure className="mt-10">
                <div className="relative mx-auto aspect-[2/1] w-full max-w-[600px]">
                  <DiagramaVivo slug={projeto.slug} idioma={idioma} />
                </div>
                <figcaption className="mt-5 border-t border-line pt-3 text-sm leading-snug text-ink-2 first-letter:uppercase">
                  {projeto.legenda}
                </figcaption>
              </figure>
            </Secao>
            <Secao titulo={pt ? "Resultado" : "Result"}>
              <p>{projeto.case.resultado}</p>
            </Secao>

            {projeto.aprofundamento?.map((s) => (
              <Secao key={s.titulo} titulo={s.titulo}>
                {s.paragrafos.map((p) => (
                  <p key={p.slice(0, 32)}>{p}</p>
                ))}
              </Secao>
            ))}
          </div>

          {/* ---------- tabela do piloto (llm-bench) ---------- */}
          {projeto.tabelaPiloto && (
            <section
              aria-labelledby="titulo-piloto"
              className={`${LARGO} mt-20`}
            >
              <div className={`${COLUNA} text-lg`}>
                <h2
                  id="titulo-piloto"
                  className={`${H2} border-t border-line-strong pt-8`}
                >
                  {t.caso.pilotoTitulo}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ink-2">
                  {projeto.tabelaPiloto.aviso}
                </p>
              </div>
              <div className="mt-8 overflow-x-auto border-y border-ink">
                <table className="w-full min-w-[56rem] text-left text-sm tabular-nums">
                  <thead className="border-b border-ink text-sm">
                    <tr>
                      {t.caso.pilotoColunas.map((col) => (
                        <th
                          key={col}
                          scope="col"
                          className="px-3 py-3 font-semibold whitespace-nowrap"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {projeto.tabelaPiloto.linhas.map((l) => (
                      <tr key={l.participante}>
                        <th
                          scope="row"
                          className="px-3 py-3 font-semibold whitespace-nowrap"
                        >
                          {l.participante}
                        </th>
                        <td className="px-3 py-3 whitespace-nowrap text-ink-2">
                          {l.harness}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-ink-2">
                          {l.stack}
                        </td>
                        <td
                          className={`px-3 py-3 font-semibold whitespace-nowrap ${l.aceito ? "text-veg-ink" : "text-ink underline decoration-dashed underline-offset-4"}`}
                        >
                          {l.requisitos}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-ink-2">
                          {l.tempo}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-ink-2">
                          {l.custoEst}
                        </td>
                        <td className="min-w-[16rem] px-3 py-3 text-sm leading-snug text-ink-2">
                          {l.nota}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ---------- experimento interativo ---------- */}
          {(projeto.experimento || projeto.destaque) && (
            <section
              aria-labelledby="titulo-experimento"
              className={`${LARGO} mt-20`}
            >
              <div className={`${COLUNA} text-lg`}>
                <h2
                  id="titulo-experimento"
                  className={`${H2} border-t border-line-strong pt-8`}
                >
                  {pt ? "Teste você mesmo" : "Try it yourself"}
                </h2>
                <p className="mt-4 text-lg leading-[1.65] text-ink-2">
                  {(NOTA_LAB[projeto.slug] ?? NOTA_LAB_PADRAO)[idioma]}
                </p>
              </div>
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
                {!projeto.experimento && (
                  <div className={`${COLUNA} text-lg`}>
                    <div className="border-y border-ink bg-paper-hi px-4 py-5 text-base sm:px-6">
                      <LabCompacto slug={projeto.slug} idioma={idioma} />
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* ---------- imagens do projeto e evidências pendentes ---------- */}
          {(capturas.length > 0 || pendentes) && (
            <section
              aria-labelledby="titulo-capturas"
              className={`${LARGO} mt-20`}
            >
              <div className={`${COLUNA} text-lg`}>
                <h2
                  id="titulo-capturas"
                  className={`${H2} border-t border-line-strong pt-8`}
                >
                  {pt ? "Imagens do projeto" : "Project images"}
                </h2>
              </div>
              <div className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-2">
                {capturas.map((cap) => {
                  const retrato = cap.altura > cap.largura;
                  // Paisagem muito larga, ou a única imagem da galeria, ocupa a largura toda.
                  const sozinha = capturas.length === 1 && !pendentes?.length;
                  const larga =
                    !retrato && (sozinha || cap.largura / cap.altura > 2.2);
                  return (
                    <figure
                      key={cap.src}
                      className={larga ? "md:col-span-2" : ""}
                    >
                      <Image
                        src={cap.src}
                        alt={cap.alt}
                        width={cap.largura}
                        height={cap.altura}
                        sizes={
                          larga
                            ? "(min-width: 1152px) 1152px, 100vw"
                            : "(min-width: 768px) 50vw, 100vw"
                        }
                        className={
                          retrato
                            ? "mx-auto h-auto max-h-[34rem] w-auto border border-line"
                            : "h-auto w-full border border-line"
                        }
                      />
                      <figcaption className="mt-3 max-w-[62ch] text-sm leading-snug text-ink-2">
                        {cap.legenda ?? cap.alt}
                      </figcaption>
                    </figure>
                  );
                })}
                {pendentes?.map((p) => (
                  <div
                    key={p.pt}
                    className="flex min-h-48 items-center border border-dashed border-ink-3 px-6 py-8 text-base leading-snug text-ink-2"
                  >
                    <p>
                      {pt ? "Espaço reservado: " : "Reserved slot: "}
                      {pt ? p.pt : p.en}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ---------- o que eu faria diferente ---------- */}
          <div className={`${COLUNA} text-lg leading-[1.65]`}>
            <Secao
              titulo={
                pt
                  ? "O que deu errado na primeira versão"
                  : "What went wrong the first time"
              }
            >
              <p>{projeto.notas.primeiraTomada}</p>
            </Secao>
            <Secao
              titulo={
                pt
                  ? "O que eu faria diferente hoje"
                  : "What I'd do differently today"
              }
            >
              <p>{projeto.notas.regravariaHoje}</p>
            </Secao>
          </div>
        </div>
      </main>

      <Indice projeto={projeto} idioma={idioma} />
    </>
  );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="mt-16 border-t border-line-strong pt-8">
      <h2 className={H2}>{titulo}</h2>
      <div className="mt-5 space-y-5 text-ink-2">{children}</div>
    </section>
  );
}

function linksDoProjeto(projeto: Projeto, idioma: Idioma) {
  const pt = idioma === "pt";
  const l: Array<{ href: string; rotulo: string }> = [];
  if (projeto.links.demo)
    l.push({
      href: projeto.links.demo,
      rotulo: pt ? "Ver no ar" : "See it live",
    });
  if (projeto.links.repo)
    l.push({
      href: projeto.links.repo,
      rotulo: pt ? "Código no GitHub" : "Code on GitHub",
    });
  if (projeto.links.video)
    l.push({
      href: projeto.links.video,
      rotulo: pt ? "Vídeo da demo" : "Demo video",
    });
  return l;
}

/* ── Abertura: a imagem do projeto em tela cheia ─────────────────────── */

function Abertura({
  projeto,
  idioma,
  capa,
}: {
  projeto: Projeto;
  idioma: Idioma;
  capa: Capa;
}) {
  const pt = idioma === "pt";
  const t = textos[idioma];
  const { perfil } = conteudo[idioma];
  const cv = perfil.curriculos.find((c) => c.principal) ?? perfil.curriculos[0];
  const outro: Idioma = pt ? "en" : "pt";
  const clara = capa.tipo === "foto" && capa.clara;
  const escala = rotuloEscala(projeto);
  const credito = capa.tipo === "reservado" ? null : capa.credito[idioma];
  const links = linksDoProjeto(projeto, idioma);

  const primario = clara
    ? "bg-ink text-paper-hi hover:bg-ink-2"
    : "bg-paper-hi text-ink hover:bg-white";
  const secundario = clara
    ? "border border-ink text-ink hover:bg-ink/10"
    : "border border-paper-hi/80 text-paper-hi hover:bg-paper-hi/10";

  return (
    <header
      className="case-capa relative isolate flex min-h-svh flex-col overflow-hidden bg-black text-paper-hi"
      data-clara={clara ? "" : undefined}
    >
      {capa.tipo === "foto" && (
        <>
          <div
            className={`absolute inset-0 -z-10 ${capa.retrato ? "lg:left-1/2" : ""}`}
          >
            <Image
              src={capa.src}
              alt={capa.alt[idioma]}
              fill
              preload
              sizes={capa.retrato ? "(min-width: 1024px) 50vw, 100vw" : "100vw"}
              className="object-cover [object-position:var(--foco-estreito)] lg:[object-position:var(--foco)]"
              style={
                {
                  "--foco": capa.foco ?? "50% 50%",
                  "--foco-estreito":
                    capa.focoEstreito ?? capa.foco ?? "50% 50%",
                } as CSSProperties
              }
            />
          </div>
          {!clara && (
            <div
              className={`pointer-events-none absolute inset-0 -z-10 ${capa.retrato ? "bg-[linear-gradient(180deg,rgba(2,3,4,0.72)_0%,rgba(2,3,4,0.5)_36%,transparent_62%)] lg:hidden" : "bg-[linear-gradient(180deg,rgba(2,3,4,0.55)_0%,rgba(2,3,4,0.2)_45%,transparent_65%)]"}`}
              aria-hidden="true"
            />
          )}
          {/* Base escura para a régua e o crédito sobre a imagem. */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 bg-[linear-gradient(0deg,rgba(2,3,4,0.45),transparent)]"
            aria-hidden="true"
          />
        </>
      )}

      {/* Margem superior */}
      <div className="margem margem-topo absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-6 px-4 pt-4 text-paper-hi sm:px-8 sm:pt-6">
        <Link
          href={caminhoDaHome(idioma)}
          className="text-sm font-semibold tracking-[0.14em] uppercase [font-stretch:112%]"
        >
          {perfil.nomeCurto}
        </Link>
        <nav
          aria-label={pt ? "Atalhos" : "Shortcuts"}
          className="flex gap-5 text-sm font-medium"
        >
          <a
            href="#indice"
            className="underline decoration-1 underline-offset-4"
          >
            {pt ? "Projetos" : "Projects"}
          </a>
          <a
            href={cv.href}
            className="underline decoration-1 underline-offset-4"
          >
            {pt ? "Currículo" : "Résumé"}
          </a>
          <Link
            href={caminhoDoCase(outro, projeto.slug)}
            hrefLang={outro === "pt" ? "pt-BR" : "en"}
            aria-label={t.nav.idiomaAria}
            className="underline decoration-1 underline-offset-4"
          >
            {t.nav.idiomaAlvo}
          </Link>
        </nav>
      </div>

      {/* Título e uma frase, no canto calmo da imagem */}
      <div className="texto-sobre relative z-10 max-w-[38rem] px-4 pt-[15svh] sm:px-8 sm:pt-[17svh] lg:max-w-[min(38rem,42vw)]">
        <h1 className={H1}>{projeto.titulo}</h1>
        <p className="mt-4 max-w-[36ch] text-base leading-snug sm:text-lg">
          {projeto.abertura ?? projeto.linha}
        </p>
        {(links.length > 0 || projeto.links.privado) && (
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {links.map((l, i) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1.5 px-5 py-3 text-sm font-semibold [text-shadow:none] ${i === 0 ? primario : secundario}`}
              >
                {l.rotulo}
                <ArrowUpRight
                  className="size-4"
                  strokeWidth={1.8}
                  aria-hidden
                />
              </a>
            ))}
            {projeto.links.privado && (
              <span className="text-sm font-medium">
                {t.caso.links.privado}
              </span>
            )}
          </div>
        )}
      </div>

      {capa.tipo === "tela" && <Tela capa={capa} idioma={idioma} />}
      {capa.tipo === "reservado" && (
        <div className="relative z-10 mx-4 mt-12 mb-24 flex aspect-square w-[min(80vw,22rem)] items-center justify-center border border-dashed border-paper-hi/80 p-6 sm:mx-8 lg:absolute lg:top-[24svh] lg:left-[58vw] lg:m-0 lg:w-[min(30vw,26rem)]">
          <p className="text-sm leading-snug text-paper-hi">
            {capa.texto[idioma]}
          </p>
        </div>
      )}

      {/* Margem inferior: escala do problema e crédito da imagem */}
      <div className="margem absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-1 px-4 pb-4 text-3xs leading-snug text-paper-hi sm:px-8 sm:pb-5">
        <span className="font-medium tabular-nums">{escala}</span>
        {credito && (
          <span className="max-w-[34rem] text-right text-balance opacity-85">
            {credito}
          </span>
        )}
      </div>
    </header>
  );
}

/* Captura de tela ou gráfico real: grande, sobre o preto, cortada pela borda. */
function Tela({
  capa,
  idioma,
}: {
  capa: Extract<Capa, { tipo: "tela" }>;
  idioma: Idioma;
}) {
  const retrato = capa.altura > capa.largura;
  const img = (
    <Image
      src={capa.src}
      alt={capa.alt[idioma]}
      width={capa.largura}
      height={capa.altura}
      preload
      sizes={
        retrato
          ? "(min-width: 1024px) 24rem, 66vw"
          : "(min-width: 1024px) 66vw, 140vw"
      }
      className="block h-auto w-full"
    />
  );
  if (retrato) {
    /* Celular em pé: entra pelo alto e a borda de baixo da tela o corta. */
    return (
      <div className="relative z-0 mt-12 mr-4 mb-16 ml-auto h-[46svh] w-[min(60vw,18rem)] overflow-hidden border border-paper-hi/20 sm:mr-8 lg:absolute lg:top-[16svh] lg:left-[54vw] lg:m-0 lg:h-auto lg:w-[min(24rem,26vw)] lg:border-b-0">
        {img}
      </div>
    );
  }
  return (
    <div
      className="relative z-0 mt-12 mb-20 ml-4 w-[140vw] max-w-none border border-paper-hi/20 sm:ml-8 sm:w-[110vw] lg:absolute lg:top-[26svh] lg:left-[calc(min(38rem,42vw)+6rem)] lg:m-0 lg:w-(--largura-tela)"
      style={
        {
          "--largura-tela": `min(66vw, calc((74svh - 4.5rem) * ${(capa.largura / capa.altura).toFixed(3)}))`,
        } as CSSProperties
      }
    >
      {img}
    </div>
  );
}

/* ── Fim: no preto, todos os projetos ────────────────────────────────── */

function Indice({ projeto, idioma }: { projeto: Projeto; idioma: Idioma }) {
  const pt = idioma === "pt";
  const { perfil, projetos } = conteudo[idioma];
  const cv = perfil.curriculos.find((c) => c.principal) ?? perfil.curriculos[0];
  const lista = [...projetos].sort(porEscala);
  const idx = lista.findIndex((p) => p.slug === projeto.slug);
  const anterior = lista[(idx - 1 + lista.length) % lista.length];
  const proximo = lista[(idx + 1) % lista.length];
  const outro: Idioma = pt ? "en" : "pt";
  const link = "underline decoration-1 underline-offset-4";

  return (
    <footer id="indice" className="case-indice bg-black text-paper-hi">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-16 sm:px-8 sm:pt-24">
        <nav
          aria-label={
            pt ? "Projeto anterior e próximo" : "Previous and next project"
          }
          className="grid border-y border-paper-hi/40 sm:grid-cols-2"
        >
          <Link
            href={caminhoDoCase(idioma, anterior.slug)}
            className="group py-6 sm:pr-6"
          >
            <span className="block text-sm text-paper-hi/65">
              {pt ? "Anterior" : "Previous"}
            </span>
            <span className="mt-1 block text-2xl leading-tight font-semibold group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
              {anterior.nomeCurto ?? anterior.titulo}
            </span>
          </Link>
          <Link
            href={caminhoDoCase(idioma, proximo.slug)}
            className="group border-t border-paper-hi/20 py-6 sm:border-t-0 sm:border-l sm:pl-6 sm:text-right"
          >
            <span className="block text-sm text-paper-hi/65">
              {pt ? "Próximo" : "Next"}
            </span>
            <span className="mt-1 block text-2xl leading-tight font-semibold group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
              {proximo.nomeCurto ?? proximo.titulo}
            </span>
          </Link>
        </nav>

        <h2 id="indice-titulo" className={`${H1} mt-20`}>
          {pt
            ? "Todos os projetos, da órbita ao código."
            : "Every project, from orbit to code."}
        </h2>
        <ol className="mt-12 border-t border-paper-hi/40">
          {lista.map((p) => {
            const atual = p.slug === projeto.slug;
            return (
              <li key={p.slug} className="border-b border-paper-hi/20">
                <Link
                  href={caminhoDoCase(idioma, p.slug)}
                  aria-current={atual ? "page" : undefined}
                  className="group grid gap-1 py-5 sm:grid-cols-[10rem_13rem_1fr] sm:items-baseline sm:gap-x-6 sm:gap-y-2 lg:grid-cols-[10rem_13rem_1fr_15rem]"
                >
                  <span className="text-sm font-medium text-paper-hi/65 tabular-nums max-sm:empty:hidden">
                    {rotuloEscala(p)}
                  </span>
                  <span className="text-xl leading-tight font-semibold">
                    <span className="group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                      {p.nomeCurto ?? p.titulo}
                    </span>
                    {atual && (
                      <span className="ml-2 text-sm font-normal text-paper-hi/65">
                        {pt ? "(esta página)" : "(this page)"}
                      </span>
                    )}
                  </span>
                  <span className="max-w-[62ch] text-base leading-snug text-paper-hi/80">
                    {p.linha}
                  </span>
                  <span className="mt-2 flex flex-col sm:col-start-3 sm:mt-0 lg:col-start-auto lg:text-right">
                    <span className="text-xl leading-tight font-semibold tabular-nums">
                      {p.metrica.valor}
                    </span>
                    <span className="text-sm leading-snug text-paper-hi/65">
                      {p.metrica.rotulo}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>

        <div
          id="contato"
          className="mt-16 flex flex-wrap items-baseline gap-x-6 gap-y-3 text-lg"
        >
          <a
            href={`mailto:${perfil.links.email}`}
            className={`font-semibold ${link}`}
          >
            {perfil.links.email}
          </a>
          <a href={perfil.links.linkedin} className={link}>
            LinkedIn
          </a>
          <a href={perfil.links.github} className={link}>
            GitHub
          </a>
          <a href={cv.href} className={link}>
            {pt ? "Currículo (PDF)" : "Résumé (PDF)"}
          </a>
        </div>

        <nav
          aria-label={pt ? "Rodapé" : "Footer"}
          className="mt-16 flex flex-wrap items-baseline gap-x-5 gap-y-2 border-t border-paper-hi/20 pt-5 text-sm text-paper-hi/80"
        >
          <span className="font-semibold text-paper-hi">{perfil.nome}</span>
          <Link href={caminhoAgora(idioma)} className={link}>
            {pt ? "Agora" : "Now"}
          </Link>
          <Link href={caminhoColophon(idioma)} className={link}>
            {pt ? "Sobre o site" : "Colophon"}
          </Link>
          <BotaoBusca
            rotulo={pt ? "Buscar (⌘K)" : "Search (⌘K)"}
            className={`cursor-pointer ${link}`}
          />
          <Link
            href={caminhoDoCase(outro, projeto.slug)}
            hrefLang={outro === "pt" ? "pt-BR" : "en"}
            className={link}
          >
            {pt ? "English" : "Português"}
          </Link>
          <a href="#conteudo" className={link}>
            {pt ? "Voltar ao topo" : "Back to top"}
          </a>
        </nav>
      </div>
    </footer>
  );
}
