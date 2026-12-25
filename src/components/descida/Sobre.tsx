import Link from "next/link";
import { caminhoAgora, conteudo, type Idioma } from "@/lib/i18n";

/* Quem é o autor, em texto, sobre o preto: depois dos projetos e antes do contato. */
export function Sobre({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const { perfil } = conteudo[idioma];

  return (
    <section id="sobre" aria-labelledby="sobre-titulo" className="mt-28 border-t border-paper-hi/40 pt-16">
      <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[1fr_24rem]">
        <div>
          <h2
            id="sobre-titulo"
            className="max-w-[20ch] text-[clamp(2rem,4.6vw,4rem)] leading-[1.02] font-semibold tracking-[-0.025em] text-balance"
          >
            {perfil.sobreTitulo}
          </h2>
          <div className="mt-8 max-w-[62ch] space-y-5 text-lg leading-[1.65] text-paper-hi/80">
            {perfil.sobre.map((p) => (
              <p key={p.slice(0, 32)}>{p}</p>
            ))}
            {perfil.reconhecimentos.map((r) => (
              <p key={r.titulo}>
                <strong className="font-semibold text-paper-hi">
                  {r.destaque} {r.titulo}
                </strong>{" "}
                {r.descricao}
              </p>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-lg leading-tight font-semibold">{pt ? "Trajetória" : "Timeline"}</h3>
          <ol className="mt-4 border-t border-paper-hi/40">
            {perfil.experiencia.map((e) => (
              <li key={e.local} className="border-b border-paper-hi/20 py-3.5">
                <p className="flex items-baseline justify-between gap-4">
                  <span className="font-semibold">{e.local}</span>
                  <span className="shrink-0 text-sm text-paper-hi/65 tabular-nums">{e.periodo}</span>
                </p>
                <p className="mt-0.5 text-sm leading-snug text-paper-hi/80 first-letter:uppercase">{e.papel}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-base">
            <Link href={caminhoAgora(idioma)} className="underline decoration-1 underline-offset-4">
              {pt ? "O que estou fazendo agora" : "What I'm doing now"}
            </Link>
          </p>
        </div>
      </div>

      <h3 className="mt-16 text-lg leading-tight font-semibold">{pt ? "Com o que trabalho" : "What I work with"}</h3>
      <dl className="mt-4 grid gap-x-10 gap-y-6 border-t border-paper-hi/40 pt-5 sm:grid-cols-2 lg:grid-cols-4">
        {perfil.techsPrincipais.map((g) => (
          <div key={g.grupo}>
            <dt className="text-sm font-semibold">{g.grupo}</dt>
            <dd className="mt-1 text-base leading-normal text-paper-hi/80">{g.itens.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
