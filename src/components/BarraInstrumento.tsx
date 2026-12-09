"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import {
  caminhoAgora,
  caminhoColophon,
  caminhoDaHome,
  conteudo,
  textos,
  type Idioma,
} from "@/lib/i18n";
import { abrirPaletaComandos } from "./PaletaComandos";

export type PaginaAtual = "home" | "case" | "agora" | "colophon";

/** Colarinho superior da folha: nome, navegação e idioma. */
export function BarraInstrumento({
  idioma,
  destinoIdioma,
  atual = "home",
}: {
  idioma: Idioma;
  destinoIdioma: string;
  atual?: PaginaAtual;
}) {
  const { perfil } = conteudo[idioma];
  const t = textos[idioma].nav;
  const pt = idioma === "pt";
  const home = caminhoDaHome(idioma);

  const link = (ativo: boolean) =>
    `px-2 py-1.5 text-[0.95rem] font-medium transition-colors hover:text-road ${
      ativo ? "text-ink underline decoration-2 underline-offset-[0.45em]" : "text-ink-2"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-ink bg-paper">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href={home}
          className="text-[1.05rem] font-bold tracking-[-0.01em] text-ink hover:text-road"
          style={{ fontStretch: "112%" }}
          aria-current={atual === "home" ? "page" : undefined}
        >
          {perfil.nomeCurto}
        </Link>

        <nav aria-label={pt ? "Navegação principal" : "Main navigation"} className="flex items-center gap-0.5 sm:gap-2">
          <Link href={`${home}#folhas`} className={link(atual === "case")}>
            {pt ? "Projetos" : "Projects"}
          </Link>
          <Link
            href={caminhoAgora(idioma)}
            className={link(atual === "agora")}
            aria-current={atual === "agora" ? "page" : undefined}
          >
            {pt ? "Agora" : "Now"}
          </Link>
          <Link
            href={caminhoColophon(idioma)}
            className={`max-sm:hidden ${link(atual === "colophon")}`}
            aria-current={atual === "colophon" ? "page" : undefined}
          >
            {pt ? "Sobre o site" : "Colophon"}
          </Link>
          <a href="#contato" className={`max-md:hidden ${link(false)}`}>
            {pt ? "Contato" : "Contact"}
          </a>

          <button
            type="button"
            onClick={abrirPaletaComandos}
            aria-label={pt ? "Buscar projetos e ações (Ctrl+K)" : "Search projects and actions (Ctrl+K)"}
            className="ml-1 inline-flex h-8 cursor-pointer items-center gap-1.5 border border-ink px-2.5 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-paper-hi"
          >
            <Search className="size-4" strokeWidth={1.8} aria-hidden />
            <span className="max-lg:hidden">{pt ? "Buscar" : "Search"}</span>
            <kbd className="font-sans text-xs text-ink-3 max-lg:hidden">⌘K</kbd>
          </button>
          <Link
            href={destinoIdioma}
            aria-label={t.idiomaAria}
            className="inline-flex h-8 items-center border border-ink px-2.5 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper-hi"
          >
            {t.idiomaAlvo}
          </Link>
        </nav>
      </div>
    </header>
  );
}
