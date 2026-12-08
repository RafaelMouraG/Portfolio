"use client";

import Link from "next/link";
import { FileText, Mail } from "lucide-react";
import { altitude, LOCAIS } from "@/lib/carta";
import {
  caminhoAgora,
  caminhoColophon,
  caminhoDaHome,
  conteudo,
  type Idioma,
} from "@/lib/i18n";
import { CopiarEmail } from "./CopiarEmail";
import { abrirPaletaComandos } from "./PaletaComandos";

/* Perfil topográfico A–B ao longo da reta entre o oeste da Bahia e BH,
 * amostrado do mesmo relevo esquemático da carta do topo. */
const W = 1000;
const H = 150;
const PASSOS = 160;
const H_MAX = 1500;

const AMOSTRAS = Array.from({ length: PASSOS + 1 }, (_, k) => {
  const t = k / PASSOS;
  const lon = LOCAIS.ba.lon + (LOCAIS.bh.lon - LOCAIS.ba.lon) * t;
  const lat = LOCAIS.ba.lat + (LOCAIS.bh.lat - LOCAIS.ba.lat) * t;
  return altitude(lon, lat);
});

const H_MIN = Math.min(...AMOSTRAS) - 80;
const yDe = (h: number) => H - ((h - H_MIN) / (H_MAX - H_MIN)) * H;
const LINHA = AMOSTRAS.map((h, k) => `${k === 0 ? "M" : "L"}${((k / PASSOS) * W).toFixed(1)} ${yDe(h).toFixed(1)}`).join(
  " ",
);
const AREA = `${LINHA} L${W} ${H} L0 ${H} Z`;
// O vale do São Francisco é o ponto mais baixo do perfil.
const IDX_VALE = AMOSTRAS.indexOf(Math.min(...AMOSTRAS.slice(10, PASSOS - 10)));

function PerfilTopografico({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  return (
    <figure className="mt-14">
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="block h-28 w-full sm:h-36"
          role="img"
          aria-label={
            pt
              ? "Perfil do relevo em linha reta do oeste da Bahia a Belo Horizonte, descendo ao vale do São Francisco e subindo à Serra do Espinhaço"
              : "Terrain profile in a straight line from western Bahia to Belo Horizonte, down to the São Francisco valley and up the Espinhaço range"
          }
        >
          {[400, 800, 1200].map((h) => (
            <line
              key={h}
              x1={0}
              x2={W}
              y1={yDe(h)}
              y2={yDe(h)}
              stroke="var(--line)"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <path d={AREA} fill="var(--veg)" />
          <path d={LINHA} fill="none" stroke="var(--sepia)" strokeWidth={1.75} vectorEffect="non-scaling-stroke" />
          <line
            x1={(IDX_VALE / PASSOS) * W}
            x2={(IDX_VALE / PASSOS) * W}
            y1={yDe(AMOSTRAS[IDX_VALE]) - 2}
            y2={yDe(AMOSTRAS[IDX_VALE]) - 22}
            stroke="var(--hydro)"
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span
          className="letreiro-agua absolute -translate-x-1/2 text-sm whitespace-nowrap"
          style={{ left: `${(IDX_VALE / PASSOS) * 100}%`, top: `${((yDe(AMOSTRAS[IDX_VALE]) - 44) / H) * 100}%` }}
        >
          {pt ? "Rio São Francisco" : "São Francisco river"}
        </span>
        <span
          className="absolute right-0 -translate-y-full pb-0.5 text-xs text-ink-2 tabular"
          style={{ top: `${(yDe(1200) / H) * 100}%` }}
        >
          {pt ? "1.200 m" : "1,200 m"}
        </span>
      </div>
      <figcaption className="mt-2 flex items-baseline justify-between gap-4 border-t border-ink pt-2 text-sm text-ink-2">
        <span>
          <strong className="font-semibold text-ink">A</strong> {pt ? "Oeste da Bahia, onde cresci" : "Western Bahia, where I grew up"}
        </span>
        <span className="max-sm:hidden">{pt ? "perfil esquemático, relevo exagerado" : "schematic profile, exaggerated relief"}</span>
        <span className="text-right">
          <strong className="font-semibold text-ink">B</strong> {pt ? "Belo Horizonte, onde estudo e trabalho" : "Belo Horizonte, where I study and work"}
        </span>
      </figcaption>
    </figure>
  );
}

export function Rodape({
  idioma,
  destinoIdioma,
  compacto = false,
}: {
  idioma: Idioma;
  destinoIdioma: string;
  compacto?: boolean;
}) {
  const { perfil } = conteudo[idioma];
  const pt = idioma === "pt";

  return (
    <footer id="contato" className="mt-28 border-t-2 border-ink bg-paper-hi">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-6">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_22rem]">
          <div className="min-w-0">
            <h2
              className={`font-bold tracking-[-0.03em] text-ink ${compacto ? "text-3xl sm:text-4xl" : "text-5xl sm:text-6xl"}`}
              style={{ fontStretch: "110%" }}
            >
              {compacto
                ? pt
                  ? "Quer conversar sobre este projeto?"
                  : "Want to talk about this project?"
                : pt
                  ? "Vamos conversar?"
                  : "Let's talk"}
            </h2>
            {!compacto && (
              <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-ink-2">
                {pt
                  ? "Procuro vagas de backend e de forward-deployed engineer. Também gosto de conversar sobre agro, dados de satélite e IA que funciona no dia a dia."
                  : "I'm looking for backend and forward-deployed engineer roles, and I'm always up for talking about agriculture, satellite data and AI that works day to day."}
              </p>
            )}
            <a
              href={`mailto:${perfil.links.email}`}
              className="mt-6 inline-flex max-w-full items-center gap-3 text-lg font-semibold break-all text-hydro underline decoration-1 sm:text-2xl"
            >
              <Mail className="size-6 shrink-0" strokeWidth={1.6} aria-hidden />
              <span className="min-w-0">{perfil.links.email}</span>
            </a>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <CopiarEmail
                email={perfil.links.email}
                rotulo={pt ? "Copiar e-mail" : "Copy email"}
                rotuloCopiado={pt ? "E-mail copiado" : "Email copied"}
                rotuloFalhou={pt ? "Abrir no app de e-mail" : "Open in mail app"}
                className="key-cap px-4 py-2.5 text-[0.95rem] font-semibold"
              />
              <a
                href={perfil.links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="px-2 py-2.5 text-[0.95rem] font-medium text-hydro underline"
              >
                LinkedIn
              </a>
              <a
                href={perfil.links.github}
                target="_blank"
                rel="noreferrer"
                className="px-2 py-2.5 text-[0.95rem] font-medium text-hydro underline"
              >
                GitHub
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-ink">{pt ? "Currículos em PDF" : "Résumés (PDF)"}</h3>
            <ul className="mt-3 border-t border-ink">
              {perfil.curriculos.map((cv) => (
                <li key={cv.href} className="border-b border-line-strong">
                  <a
                    href={cv.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 py-3 text-md font-medium text-ink hover:text-road hover:underline"
                  >
                    <FileText className="size-4 shrink-0 text-ink-2" strokeWidth={1.7} aria-hidden />
                    <span>{cv.rotulo}</span>
                    {cv.principal && <span className="ml-auto text-sm text-ink-2">{pt ? "principal" : "main"}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {!compacto && <PerfilTopografico idioma={idioma} />}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-ink pt-5 text-[0.95rem]">
          <span className="font-semibold text-ink">{perfil.nome}</span>
          <nav aria-label={pt ? "Rodapé" : "Footer"} className="flex flex-wrap items-center gap-x-5 gap-y-2 text-ink-2">
            <Link href={`${caminhoDaHome(idioma)}#folhas`} className="hover:text-road hover:underline">
              {pt ? "Projetos" : "Projects"}
            </Link>
            <Link href={caminhoAgora(idioma)} className="hover:text-road hover:underline">
              {pt ? "Agora" : "Now"}
            </Link>
            <Link href={caminhoColophon(idioma)} className="hover:text-road hover:underline">
              {pt ? "Sobre o site" : "Colophon"}
            </Link>
            <button type="button" onClick={abrirPaletaComandos} className="cursor-pointer hover:text-road hover:underline">
              {pt ? "Buscar (⌘K)" : "Search (⌘K)"}
            </button>
            <Link href={destinoIdioma} className="font-semibold text-ink hover:text-road">
              {pt ? "English" : "Português"}
            </Link>
            <a href="#conteudo" className="hover:text-road hover:underline">
              {pt ? "Voltar ao topo" : "Back to top"}
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
