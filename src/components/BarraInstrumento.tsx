"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Compass, Globe, MapPin, Moon, Search, Sun, Volume2, VolumeX } from "lucide-react";
import { COORDENADAS, type LocalOrigem } from "@/lib/estado";
import {
  caminhoAgora,
  caminhoColophon,
  caminhoDaHome,
  conteudo,
  textos,
  type Idioma,
} from "@/lib/i18n";
import { assinarEstadoSom, definirSomAtivo, somAtivo, tocarClique } from "@/lib/som";
import { assinarTema, definirTema, lerTemaAtual, type Tema } from "@/lib/tema";
import { RelogioPomodoro } from "./RelogioPomodoro";
import { abrirPaletaComandos } from "./PaletaComandos";

const assinarSom = (onChange: () => void) => assinarEstadoSom(() => onChange());
const somServidor = () => false;
const temaServidor = (): Tema => "day";

export function BarraInstrumento({
  idioma,
  destinoIdioma,
  localAtivo = "bh",
}: {
  idioma: Idioma;
  destinoIdioma: string;
  localAtivo?: LocalOrigem;
}) {
  const { perfil } = conteudo[idioma];
  const t = textos[idioma].nav;
  const pt = idioma === "pt";
  const coord = COORDENADAS[localAtivo];
  const som = useSyncExternalStore(assinarSom, somAtivo, somServidor);
  const tema = useSyncExternalStore(assinarTema, lerTemaAtual, temaServidor);

  function alternarTema() {
    const proximo: Tema = tema === "day" ? "night" : "day";
    tocarClique("forte");
    definirTema(proximo);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3.5">
          <Link
            href={caminhoDaHome(idioma)}
            className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-ink transition-colors hover:text-accent"
          >
            <span className="inline-flex size-7 items-center justify-center rounded-lg bg-ink text-surface-hi">
              <Compass className="size-4" strokeWidth={1.7} aria-hidden />
            </span>
            <span className="truncate">{perfil.nomeCurto}</span>
          </Link>

          <span className="hidden items-center gap-1.5 border-l border-line pl-3.5 text-xs text-ink-3 md:inline-flex">
            <MapPin className="size-3.5 text-accent" strokeWidth={1.75} aria-hidden />
            <span>{pt ? coord.nomePt : coord.nomeEn}</span>
          </span>
        </div>

        <nav
          aria-label={pt ? "Navegação principal" : "Main navigation"}
          className="flex items-center gap-1 sm:gap-1.5"
        >
          <Link
            href={caminhoAgora(idioma)}
            className="rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-ink-2 transition-colors hover:bg-surface hover:text-ink"
          >
            {pt ? "Agora" : "Now"}
          </Link>
          <Link
            href={caminhoColophon(idioma)}
            className="hidden rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-ink-2 transition-colors hover:bg-surface hover:text-ink sm:inline-block"
          >
            {pt ? "Setup" : "Setup"}
          </Link>

          <span className="hidden h-4 w-px bg-line sm:inline-block" aria-hidden />

          <RelogioPomodoro idioma={idioma} />

          <button
            type="button"
            onClick={alternarTema}
            aria-label={
              tema === "day"
                ? pt
                  ? "Ativar tema escuro"
                  : "Switch to dark theme"
                : pt
                  ? "Ativar tema claro"
                  : "Switch to light theme"
            }
            title={tema === "day" ? (pt ? "Tema escuro" : "Dark mode") : pt ? "Tema claro" : "Light mode"}
            className="key-cap inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-2 hover:text-ink"
          >
            {tema === "day" ? (
              <Moon className="size-3.5" strokeWidth={1.75} aria-hidden />
            ) : (
              <Sun className="size-3.5" strokeWidth={1.75} aria-hidden />
            )}
          </button>

          <button
            type="button"
            onClick={() => definirSomAtivo(!som)}
            aria-label={som ? t.somOn : t.somOff}
            title={som ? t.somOn : t.somOff}
            aria-pressed={som}
            className={`inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
              som
                ? "border-accent bg-accent-soft text-accent"
                : "border-line-strong bg-surface-hi text-ink-3 hover:text-ink"
            }`}
          >
            {som ? (
              <Volume2 className="size-3.5" strokeWidth={1.75} aria-hidden />
            ) : (
              <VolumeX className="size-3.5" strokeWidth={1.75} aria-hidden />
            )}
          </button>

          <button
            type="button"
            onClick={abrirPaletaComandos}
            aria-label={pt ? "Buscar projetos e ações" : "Search projects and actions"}
            title="Ctrl+K / ⌘K"
            className="key-cap inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-ink-2 hover:text-ink"
          >
            <Search className="size-3.5" strokeWidth={1.75} aria-hidden />
            <span className="hidden lg:inline">{pt ? "Buscar" : "Search"}</span>
          </button>

          <Link
            href={destinoIdioma}
            aria-label={t.idiomaAria}
            className="key-cap inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-ink hover:text-accent"
          >
            <Globe className="size-3.5 text-ink-3" strokeWidth={1.7} aria-hidden />
            <span>{t.idiomaAlvo}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
