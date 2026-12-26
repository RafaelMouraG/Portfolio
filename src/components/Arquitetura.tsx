import { ARQUITETURAS, alturaDoNo, type Desenho, type No, type Txt } from "@/content/arquiteturas";
import type { Idioma } from "@/lib/i18n";

/* Arquitetura de cada projeto: quem fala com quem.
 * Em telas largas, o desenho em SVG, em tamanho real (letra de 13px).
 * Em telas estreitas ele ficaria ilegível: a mesma informação vira lista, e o
 * desenho inteiro abre sob demanda, com rolagem lateral. A lista também é o que
 * o leitor de tela lê em qualquer largura. */

const LARGURA = 900;
const ler = (t: Txt, idioma: Idioma) => (typeof t === "string" ? t : t[idioma]);
const icone = (nome: string) => `/arquitetura/${nome}.svg`;

export function Arquitetura({ slug, idioma }: { slug: string; idioma: Idioma }) {
  const desenho = ARQUITETURAS[slug];
  if (!desenho) return null;
  const pt = idioma === "pt";
  return (
    <figure>
      <div className="hidden lg:block">
        <DesenhoSvg desenho={desenho} idioma={idioma} prefixo={`${slug}-g`} />
      </div>
      <Lista desenho={desenho} idioma={idioma} />
      <details className="mt-6 lg:hidden">
        <summary className="cursor-pointer py-2 text-base font-medium text-hydro underline decoration-1 underline-offset-4">
          {pt ? "Ver o desenho completo" : "See the full drawing"}
        </summary>
        <div
          className="mt-3 overflow-x-auto border-y border-line py-4"
          role="region"
          tabIndex={0}
          aria-label={pt ? "Desenho da arquitetura, com rolagem lateral" : "Architecture drawing, scrolls sideways"}
        >
          <DesenhoSvg desenho={desenho} idioma={idioma} prefixo={`${slug}-p`} />
        </div>
      </details>
      <figcaption className="mx-auto mt-6 max-w-[66ch] border-t border-line pt-3 text-sm leading-snug text-ink-2">
        {ler(desenho.legenda, idioma)}
      </figcaption>
    </figure>
  );
}

/* ── Desenho ─────────────────────────────────────────────────────────── */

function DesenhoSvg({ desenho, idioma, prefixo }: { desenho: Desenho; idioma: Idioma; prefixo: string }) {
  const seta = `seta-${prefixo}`;
  return (
    <svg
      viewBox={`-2 -2 ${LARGURA + 4} ${desenho.altura + 4}`}
      width={LARGURA + 4}
      height={desenho.altura + 4}
      className="mx-auto block max-w-none"
      aria-hidden="true"
      data-arquitetura={prefixo}
    >
      <defs>
        <marker
          id={seta}
          viewBox="0 0 8 8"
          refX="6.5"
          refY="4"
          markerWidth="8"
          markerHeight="8"
          orient="auto-start-reverse"
          markerUnits="userSpaceOnUse"
        >
          <path d="M0 .5L7.5 4 0 7.5z" fill="var(--ink-2)" />
        </marker>
      </defs>
      {desenho.grupos?.map((g) => {
        const icones = g.icones ?? [];
        return (
          <g key={`${g.x}-${g.y}`}>
            <rect
              data-grupo=""
              x={g.x}
              y={g.y}
              width={g.w}
              height={g.h}
              fill={g.interno ? "var(--paper)" : "var(--paper-sunk)"}
              stroke="var(--line-strong)"
              strokeWidth={0.75}
            />
            {icones.map((nome, i) => (
              <image key={nome} href={icone(nome)} x={g.x + 16 + i * 26} y={g.y + 10} width={20} height={20} />
            ))}
            <text
              x={g.x + 16 + (icones.length ? icones.length * 26 + 2 : 0)}
              y={g.y + 25}
              fontSize={13}
              fontWeight={600}
              fill="var(--ink-2)"
            >
              {ler(g.titulo, idioma)}
            </text>
          </g>
        );
      })}
      {desenho.nos.map((n) => (
        <Caixa key={n.id} no={n} idioma={idioma} />
      ))}
      {desenho.setas.map((s) => (
        <g key={s.d}>
          <path
            data-seta=""
            d={s.d}
            fill="none"
            stroke="var(--ink-2)"
            strokeWidth={1.5}
            markerEnd={`url(#${seta})`}
            markerStart={s.dupla ? `url(#${seta})` : undefined}
          />
          {s.rotulo?.map((r, i) => (
            <text key={i} data-rotulo="" x={s.rx} y={(s.ry ?? 0) + i * (s.passo ?? 16)} fontSize={13} textAnchor={s.ancora} fill="var(--ink)">
              {ler(r, idioma)}
            </text>
          ))}
        </g>
      ))}
    </svg>
  );
}

function Caixa({ no, idioma }: { no: No; idioma: Idioma }) {
  const h = alturaDoNo(no);
  const partes = [{ dx: 0, icone: no.icone, titulo: no.titulo, linhas: no.linhas }, ...(no.par ? [no.par] : [])];
  return (
    <g data-no={no.id}>
      <rect x={no.x} y={no.y} width={no.w} height={h} fill="var(--paper-hi)" stroke="var(--line-strong)" strokeWidth={0.75} />
      {no.par && <path d={`M${no.x + no.par.dx} ${no.y + 14}V${no.y + h - 14}`} stroke="var(--line)" />}
      {partes.map((p) => {
        const x = no.x + p.dx + 12;
        return (
          <g key={p.dx}>
            <image href={icone(p.icone)} x={x} y={no.y + 11} width={26} height={26} />
            <text x={x + 35} y={no.y + 29} fontSize={15} fontWeight={600} fill="var(--ink)">
              {ler(p.titulo, idioma)}
            </text>
            {p.linhas.map((l, i) => (
              <text key={i} x={x} y={no.y + 56 + i * 18} fontSize={13} fill="var(--ink-2)">
                {ler(l, idioma)}
              </text>
            ))}
          </g>
        );
      })}
    </g>
  );
}

/* ── A mesma coisa, em texto ─────────────────────────────────────────── */

function Lista({ desenho, idioma }: { desenho: Desenho; idioma: Idioma }) {
  const pt = idioma === "pt";
  /* Uma linha por fato, como no desenho: coladas, elas viram uma frase sem sentido. */
  const fatos = (linhas: Txt[]) =>
    linhas.map((l) => (
      <span key={ler(l, idioma)} className="block">
        {ler(l, idioma)}
      </span>
    ));
  /* No rótulo da seta, linha sem tradução é nome de protocolo: entra depois de vírgula. */
  const rotulo = (linhas: Txt[]) =>
    linhas.reduce<string>((s, l) => (s ? s + (typeof l === "string" ? ", " : " ") : "") + ler(l, idioma), "");
  const nome = new Map(desenho.nos.map((n) => [n.id, ler(n.titulo, idioma)]));
  return (
    <ul className="grid gap-x-8 border-t border-line-strong sm:grid-cols-2 lg:sr-only">
      {desenho.nos.map((n) => (
        <li key={n.id} className="flex gap-3 border-b border-line py-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG pequeno e local, nada a otimizar */}
          <img src={icone(n.icone)} alt="" width={24} height={24} loading="lazy" className="size-6 shrink-0 object-contain" />
          <div className="min-w-0 text-sm leading-snug text-ink-2">
            <p className="text-base leading-tight font-semibold text-ink">{nome.get(n.id)}</p>
            <p className="mt-1">{fatos(n.linhas)}</p>
            {n.par && (
              <p className="mt-1">
                <span className="font-semibold text-ink">{ler(n.par.titulo, idioma)}</span>
                {fatos(n.par.linhas)}
              </p>
            )}
            {desenho.setas
              .filter((s) => [s.de].flat().includes(n.id))
              .map((s) => (
                <p key={s.d} className="mt-1 text-ink">
                  <span aria-hidden="true">{s.dupla ? "↔" : "→"} </span>
                  <span className="sr-only">
                    {s.dupla ? (pt ? "troca dados com " : "exchanges data with ") : pt ? "vai para " : "goes to "}
                  </span>
                  <span className="font-medium">{(typeof s.para === "string" && nome.get(s.para)) || ler(s.para, idioma)}</span>
                  {s.rotulo ? `: ${rotulo(s.rotulo)}` : ""}
                </p>
              ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
