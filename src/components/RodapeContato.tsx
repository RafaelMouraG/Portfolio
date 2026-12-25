import Link from "next/link";
import { caminhoAgora, caminhoColophon, conteudo, type Idioma } from "@/lib/i18n";
import { BotaoBusca } from "./case/BotaoBusca";

const LINK = "underline decoration-1 underline-offset-4";

/* Contatos e navegação final, sobre o preto: fecha a home e cada case. */
export function RodapeContato({ idioma, destinoIdioma }: { idioma: Idioma; destinoIdioma: string }) {
  const pt = idioma === "pt";
  const { perfil } = conteudo[idioma];
  const cv = perfil.curriculos.find((c) => c.principal) ?? perfil.curriculos[0];

  return (
    <>
      <div id="contato" className="mt-16 flex flex-wrap items-baseline gap-x-6 gap-y-3 text-lg">
        <a href={`mailto:${perfil.links.email}`} className={`font-semibold ${LINK}`}>
          {perfil.links.email}
        </a>
        <a href={perfil.links.linkedin} className={LINK}>
          LinkedIn
        </a>
        <a href={perfil.links.github} className={LINK}>
          GitHub
        </a>
        <a href={cv.href} className={LINK}>
          {pt ? "Currículo (PDF)" : "Résumé (PDF)"}
        </a>
      </div>

      <nav
        aria-label={pt ? "Rodapé" : "Footer"}
        className="mt-16 flex flex-wrap items-baseline gap-x-5 gap-y-2 border-t border-paper-hi/20 pt-5 text-sm text-paper-hi/80"
      >
        <span className="font-semibold text-paper-hi">{perfil.nome}</span>
        <Link href={caminhoAgora(idioma)} className={LINK}>
          {pt ? "Agora" : "Now"}
        </Link>
        <Link href={caminhoColophon(idioma)} className={LINK}>
          {pt ? "Sobre o site" : "Colophon"}
        </Link>
        <BotaoBusca rotulo={pt ? "Buscar (⌘K)" : "Search (⌘K)"} className={`cursor-pointer ${LINK}`} />
        <Link href={destinoIdioma} hrefLang={pt ? "en" : "pt-BR"} className={LINK}>
          {pt ? "English" : "Português"}
        </Link>
        <a href="#conteudo" className={LINK}>
          {pt ? "Voltar ao topo" : "Back to top"}
        </a>
      </nav>
    </>
  );
}
