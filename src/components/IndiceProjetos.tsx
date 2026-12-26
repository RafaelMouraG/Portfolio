import Link from "next/link";
import type { Projeto } from "@/content/projetos";
import { rotuloEscala } from "@/lib/escala";
import { caminhoDoCase, conteudo, type Idioma } from "@/lib/i18n";

/* Todos os projetos, sobre o preto: fecha a home e cada case.
 * A ordem é a de src/content/projetos.ts, por importância: o cliente real
 * abre a lista, em corpo maior, e o arquivo fica por último, à parte. */
export function IndiceProjetos({
  idioma,
  atual,
}: {
  idioma: Idioma;
  /** Slug do case aberto, para marcar "esta página". */
  atual?: string;
}) {
  const pt = idioma === "pt";
  const { projetos } = conteudo[idioma];
  const principais = projetos.filter((p) => p.destaque);
  const arquivo = projetos.filter((p) => !p.destaque);

  return (
    <>
      <h2
        id="indice-titulo"
        className="max-w-[18ch] text-[clamp(2rem,4.6vw,4rem)] leading-[1.02] font-semibold tracking-[-0.025em] text-balance"
      >
        {pt ? "Todos os projetos, a começar pelo cliente real." : "Every project, starting with the real client."}
      </h2>
      <ol className="mt-12 border-t border-paper-hi/40">
        {principais.map((p, i) => (
          <Linha key={p.slug} projeto={p} idioma={idioma} atual={p.slug === atual} abre={i === 0} />
        ))}
      </ol>
      <h3 id="indice-arquivo" className="mt-16 text-lg leading-tight font-semibold">
        {pt ? "Arquivo" : "Archive"}
      </h3>
      <ul aria-labelledby="indice-arquivo" className="mt-4 border-t border-paper-hi/40">
        {arquivo.map((p) => (
          <Linha key={p.slug} projeto={p} idioma={idioma} atual={p.slug === atual} />
        ))}
      </ul>
    </>
  );
}

/* Se a legenda quebrar, o "·" fica no fim da linha, não no começo da seguinte. */
const comPontoNoFim = (texto: string) => texto.replaceAll(" · ", "\u00a0· ");

function Linha({
  projeto: p,
  idioma,
  atual,
  abre = false,
}: {
  projeto: Projeto;
  idioma: Idioma;
  atual: boolean;
  abre?: boolean;
}) {
  const metrica = p.simples ?? p.metrica;
  const corpo = abre ? "text-[clamp(1.35rem,2.4vw,2rem)] tracking-[-0.015em]" : "text-xl";
  return (
    <li className="border-b border-paper-hi/20">
      <Link
        href={caminhoDoCase(idioma, p.slug)}
        aria-current={atual ? "page" : undefined}
        className={`group grid gap-1 sm:grid-cols-[10rem_13rem_1fr] sm:items-baseline sm:gap-x-6 sm:gap-y-2 lg:grid-cols-[10rem_13rem_1fr_15rem] ${abre ? "py-7" : "py-5"}`}
      >
        <span className="text-sm font-medium text-paper-hi/65 tabular-nums max-sm:empty:hidden">{rotuloEscala(p)}</span>
        <span className={`leading-tight font-semibold ${corpo}`}>
          <span className="group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
            {p.nomeCurto ?? p.titulo}
          </span>
          {atual && (
            <span className="text-sm font-normal tracking-normal text-paper-hi/65 max-sm:ml-2 sm:mt-1 sm:block">
              {idioma === "pt" ? "(esta página)" : "(this page)"}
            </span>
          )}
        </span>
        <span className={`max-w-[62ch] leading-snug text-paper-hi/80 ${abre ? "text-lg" : "text-base"}`}>{p.linha}</span>
        {/* Resultado medido, como está nos dados do projeto. */}
        <span className="mt-2 flex flex-col sm:col-start-3 sm:mt-0 lg:col-start-auto lg:text-right">
          <span className={`leading-tight font-semibold tabular-nums ${corpo}`}>{metrica.valor}</span>
          <span className="text-sm leading-snug text-balance text-paper-hi/65">{comPontoNoFim(metrica.rotulo)}</span>
        </span>
      </Link>
    </li>
  );
}
