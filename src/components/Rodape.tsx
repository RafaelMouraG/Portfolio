"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  FileText,
  Globe,
  Headphones,
  Leaf,
  Mail,
  MapPin,
  Moon,
  Play,
  Search,
  Sun,
  Sunset,
  Truck,
} from "lucide-react";
import {
  caminhoAgora,
  caminhoColophon,
  caminhoDaHome,
  conteudo,
  type Idioma,
} from "@/lib/i18n";
import { tocarClique } from "@/lib/som";
import { CopiarEmail } from "./CopiarEmail";
import { abrirPaletaComandos } from "./PaletaComandos";

const ROTACAO = [
  { banda: "Porcupine Tree", faixa: "Trains", estiloPt: "Rock progressivo", estiloEn: "Progressive rock" },
  { banda: "Alice in Chains", faixa: "Nutshell", estiloPt: "Grunge", estiloEn: "Grunge" },
  { banda: "Pearl Jam", faixa: "Black", estiloPt: "Grunge", estiloEn: "Grunge" },
  { banda: "Dream Theater", faixa: "Pull Me Under", estiloPt: "Prog metal", estiloEn: "Prog metal" },
  { banda: "Led Zeppelin", faixa: "No Quarter", estiloPt: "Rock clássico", estiloEn: "Classic rock" },
];

type PeriodoDia = "manha" | "tarde" | "noite" | "madrugada";

function lerHorarioBH(): { horaTexto: string; periodo: PeriodoDia } {
  try {
    const agora = new Date();
    const horaTexto = new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(agora);
    const h = Number(horaTexto.split(":")[0] ?? 12);
    const periodo: PeriodoDia =
      h >= 6 && h < 12
        ? "manha"
        : h >= 12 && h < 18
          ? "tarde"
          : h >= 18 && h < 23
            ? "noite"
            : "madrugada";
    return { horaTexto, periodo };
  } catch {
    return { horaTexto: "", periodo: "tarde" };
  }
}

// Elevação normalizada [0..1]: chapadão plano do oeste baiano à esquerda (x=0)
// subindo gradualmente para as serras de Belo Horizonte à direita (x=1).
function elevacaoPrincipal(t: number): number {
  const chapadao = 0.24 + Math.sin(t * 7) * 0.014;
  const transicao = Math.max(0, Math.min(1, (t - 0.34) / 0.36));
  const suave = transicao * transicao * (3 - 2 * transicao);
  const serras =
    Math.sin((t - 0.35) * 14.5) * 0.16 +
    Math.sin((t - 0.5) * 26) * 0.075 +
    Math.exp(-Math.pow((t - 0.84) / 0.095, 2)) * 0.38 +
    Math.exp(-Math.pow((t - 0.67) / 0.075, 2)) * 0.22;
  return Math.max(0.12, Math.min(0.88, chapadao + suave * (0.2 + Math.max(-0.08, serras))));
}

function montarCaminho(
  w: number,
  h: number,
  offsetY: number,
  escala: number,
  cursor: number | null,
  forcaCursor: number,
  fecharArea = false,
): string {
  const passos = 84;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= passos; i++) {
    const t = i / passos;
    let e = elevacaoPrincipal(t) * escala + offsetY;
    if (cursor !== null) {
      const dist = Math.abs(t - cursor);
      const bump = Math.exp(-Math.pow(dist / 0.11, 2)) * forcaCursor;
      e += bump;
    }
    const x = t * w;
    const y = h - e * (h - 14) - 6;
    pts.push([x, y]);
  }
  const linha = pts
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  if (!fecharArea) return linha;
  return `${linha} L${w} ${h} L0 ${h} Z`;
}

function assinarMovimentoReduzido(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const lerMovimentoReduzido = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const movimentoServidor = () => false;

function HorizonteInterativo({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const [cursor, setCursor] = useState<number | null>(null);
  const reduzido = useSyncExternalStore(
    assinarMovimentoReduzido,
    lerMovimentoReduzido,
    movimentoServidor,
  );
  const svgRef = useRef<SVGSVGElement>(null);

  const w = 1000;
  const h = 116;
  const pos = cursor ?? 0.84;
  const forca = reduzido ? 0 : 0.075;

  const { areaFrente, linhaFrente, linhaMeio, linhaFundo, markerX, markerY } = useMemo(() => {
    const areaFrente = montarCaminho(w, h, 0, 0.92, cursor, forca, true);
    const linhaFrente = montarCaminho(w, h, 0, 0.92, cursor, forca, false);
    const linhaMeio = montarCaminho(w, h, 0.06, 0.72, cursor, forca * 0.45, false);
    const linhaFundo = montarCaminho(w, h, 0.11, 0.54, cursor, forca * 0.2, false);
    const eAtivo =
      elevacaoPrincipal(pos) * 0.92 +
      (cursor !== null ? forca : 0);
    return {
      areaFrente,
      linhaFrente,
      linhaMeio,
      linhaFundo,
      markerX: pos * w,
      markerY: h - eAtivo * (h - 14) - 6,
    };
  }, [cursor, forca, pos]);

  const trecho =
    pos < 0.34
      ? {
          icone: Leaf,
          titulo: pt ? "Oeste da Bahia" : "Western Bahia",
          sub: pt ? "Onde cresci · Fazenda Moura" : "Where I grew up · Fazenda Moura",
        }
      : pos < 0.66
        ? {
            icone: Truck,
            titulo: pt ? "No caminho" : "On the road",
            sub: pt ? "Entre o cerrado da Bahia e Minas" : "Between western Bahia and Minas Gerais",
          }
        : {
            icone: MapPin,
            titulo: "Belo Horizonte, MG",
            sub: pt ? "Onde estudo e trabalho hoje" : "Where I study and work today",
          };
  const IconeTrecho = trecho.icone;

  function atualizarPos(clientX: number) {
    const el = svgRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const t = Math.max(0.03, Math.min(0.97, (clientX - rect.left) / Math.max(1, rect.width)));
    setCursor(t);
  }

  return (
    <div className="mt-10 border-t border-screen-line pt-6">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-2 font-medium text-screen-ink">
          <IconeTrecho className="size-3.5 text-screen-sig" strokeWidth={1.8} aria-hidden />
          <span>{trecho.titulo}</span>
          <span className="font-normal text-screen-muted">· {trecho.sub}</span>
        </span>
        <span className="text-screen-muted">
          {cursor === null
            ? pt
              ? "Passe o mouse pelo relevo"
              : "Move across the terrain"
            : pt
              ? "Oeste da Bahia → Belo Horizonte"
              : "Western Bahia → Belo Horizonte"}
        </span>
      </div>

      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="none"
          onPointerMove={(e) => atualizarPos(e.clientX)}
          onPointerDown={(e) => atualizarPos(e.clientX)}
          onPointerLeave={() => setCursor(null)}
          role="img"
          aria-label={
            pt
              ? "Silhueta interativa do relevo entre o oeste da Bahia e as serras de Belo Horizonte"
              : "Interactive terrain profile from western Bahia to Belo Horizonte"
          }
          className="h-24 w-full cursor-ew-resize select-none touch-none sm:h-28"
        >
          <defs>
            <linearGradient id="fu-horizonte-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6cf0a0" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#6cf0a0" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path d={linhaFundo} fill="none" stroke="rgba(151,178,164,0.2)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d={linhaMeio} fill="none" stroke="rgba(151,178,164,0.34)" strokeWidth="1.15" vectorEffect="non-scaling-stroke" />
          <path d={areaFrente} fill="url(#fu-horizonte-fill)" />
          <path d={linhaFrente} fill="none" stroke="#6cf0a0" strokeWidth="1.75" vectorEffect="non-scaling-stroke" />

          <line
            x1={markerX}
            y1={markerY}
            x2={markerX}
            y2={h}
            stroke={cursor !== null ? "#ff6b4a" : "#f4b84c"}
            strokeWidth="1.2"
            strokeDasharray="3 4"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Marcador 8×8 em HTML para nunca distorcer com preserveAspectRatio="none" */}
        <span
          aria-hidden
          className={`pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-[3px] shadow-sm ${
            cursor !== null ? "bg-screen-hot" : "bg-screen-amber"
          }`}
          style={{
            left: `${pos * 100}%`,
            top: `${(markerY / h) * 100}%`,
          }}
        />
      </div>

      <div className="mt-1.5 flex items-center justify-between text-xs text-screen-muted">
        <span>{pt ? "Chapadão · Oeste da Bahia" : "Plains · Western Bahia"}</span>
        <span>{pt ? "Serras · Belo Horizonte" : "Mountains · Belo Horizonte"}</span>
      </div>
    </div>
  );
}

function NoFoneCard({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const [idx, setIdx] = useState(0);
  const [animando, setAnimando] = useState(true);
  const [pulos, setPulos] = useState(0);

  const atual = ROTACAO[idx];
  const mostrarPiada = pulos >= 6 && pulos % 5 === 1;
  const alturas = [10, 18, 13, 20, 11];

  function trocar(delta: number) {
    tocarClique("tick");
    setIdx((i) => (i + delta + ROTACAO.length) % ROTACAO.length);
    setPulos((p) => p + 1);
  }

  return (
    <div className="rounded-2xl border border-screen-line bg-screen-2/85 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 text-xs text-screen-muted">
        <span className="inline-flex items-center gap-1.5 font-medium text-screen-ink">
          <Headphones className="size-4 text-screen-sig" strokeWidth={1.75} aria-hidden />
          <span>{pt ? "No fone enquanto programo" : "On headphones while coding"}</span>
        </span>
        <span className="text-[11px] text-screen-muted">
          TRN Black Pearl · FiiO FT1
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          {/* Barras sutis de equalizador (pausáveis) */}
          <button
            type="button"
            onClick={() => {
              tocarClique("suave");
              setAnimando((v) => !v);
            }}
            aria-label={
              animando
                ? pt
                  ? "Pausar animação do equalizador"
                  : "Pause equalizer animation"
                : pt
                  ? "Retomar animação do equalizador"
                  : "Resume equalizer animation"
            }
            className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-screen-line bg-screen text-screen-sig transition-colors hover:border-screen-sig"
          >
            {animando ? (
              <svg viewBox="0 0 24 22" className="h-4 w-4" aria-hidden>
                {alturas.map((h, i) => (
                  <rect
                    key={i}
                    x={i * 5}
                    y={22 - h}
                    width="2.8"
                    height={h}
                    rx="1.2"
                    fill={i === 3 ? "#f4b84c" : "#6cf0a0"}
                  >
                    <animate
                      attributeName="height"
                      values={`${h};${Math.max(4, (h + 9) % 21)};${h}`}
                      dur={`${1.1 + (i % 3) * 0.35}s`}
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="y"
                      values={`${22 - h};${22 - Math.max(4, (h + 9) % 21)};${22 - h}`}
                      dur={`${1.1 + (i % 3) * 0.35}s`}
                      repeatCount="indefinite"
                    />
                  </rect>
                ))}
              </svg>
            ) : (
              <Play className="size-4" strokeWidth={1.8} aria-hidden />
            )}
          </button>

          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-screen-ink">
              {atual.banda} — {atual.faixa}
            </div>
            <div className="mt-0.5 text-xs text-screen-muted">
              {mostrarPiada
                ? pt
                  ? "Pode continuar pulando: sem chance de cair em Legião Urbana."
                  : "Keep skipping — still zero chance of Legião Urbana."
                : pt
                  ? atual.estiloPt
                  : atual.estiloEn}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => trocar(-1)}
            aria-label={pt ? "Banda anterior" : "Previous track"}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-screen-line bg-screen text-screen-muted transition-colors hover:border-screen-sig hover:text-screen-ink"
          >
            <ChevronLeft className="size-4" strokeWidth={1.8} aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => trocar(1)}
            aria-label={pt ? "Próxima banda" : "Next track"}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border border-screen-line bg-screen text-screen-muted transition-colors hover:border-screen-sig hover:text-screen-ink"
          >
            <ChevronRight className="size-4" strokeWidth={1.8} aria-hidden />
          </button>
        </div>
      </div>
    </div>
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
  const pt = idioma === "pt";
  const { perfil } = conteudo[idioma];
  const [relogio, setRelogio] = useState<{ horaTexto: string; periodo: PeriodoDia }>({
    horaTexto: "",
    periodo: "tarde",
  });

  useEffect(() => {
    const atualizar = () => setRelogio(lerHorarioBH());
    atualizar();
    const id = window.setInterval(atualizar, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const saudacao = useMemo(() => {
    const h = relogio.horaTexto ? `${relogio.horaTexto} · ` : "";
    switch (relogio.periodo) {
      case "manha":
        return {
          icone: Sun,
          texto: pt
            ? `${h}Bom dia de BH — online por aqui`
            : `${h}Morning in Belo Horizonte — around today`,
        };
      case "tarde":
        return {
          icone: Sun,
          texto: pt
            ? `${h}Boa tarde de BH — respondo por e-mail ou LinkedIn`
            : `${h}Afternoon in Belo Horizonte — quick to reply`,
        };
      case "noite":
        return {
          icone: Sunset,
          texto: pt
            ? `${h}Boa noite de BH — respondo em breve`
            : `${h}Evening in Belo Horizonte — will reply soon`,
        };
      default:
        return {
          icone: Moon,
          texto: pt
            ? `${h}Agora é madrugada em BH — respondo amanhã cedo`
            : `${h}Late night in Belo Horizonte — I’ll reply in the morning`,
        };
    }
  }, [pt, relogio]);
  const IconeSaudacao = saudacao.icone;

  function voltarAoTopo() {
    tocarClique("suave");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer
      id={compacto ? undefined : "contato"}
      className="mt-20 border-t border-line-strong bg-screen text-screen-ink"
    >
      <div className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pt-16 lg:px-8">
        {compacto ? (
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-xs text-screen-muted">
                <IconeSaudacao className="size-3.5 text-screen-amber" strokeWidth={1.8} aria-hidden />
                <span className="tabular">{saudacao.texto}</span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-light tracking-tight text-screen-ink">
                {pt ? "Quer conversar sobre algum projeto?" : "Want to chat about a project?"}
              </h2>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <a
                  href={`mailto:${perfil.links.email}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-screen-ink px-4 py-2 text-sm font-medium text-screen transition-opacity hover:opacity-90"
                >
                  <Mail className="size-4" strokeWidth={1.8} aria-hidden />
                  <span>{pt ? "Enviar e-mail" : "Send email"}</span>
                </a>
                <CopiarEmail
                  email={perfil.links.email}
                  rotulo={pt ? "Copiar e-mail" : "Copy email"}
                  rotuloCopiado={pt ? "Copiado!" : "Copied!"}
                  className="rounded-xl border border-screen-line bg-screen-2 px-3.5 py-2 text-sm font-medium text-screen-ink hover:border-screen-sig"
                />
              </div>
            </div>
            <div className="lg:col-span-6">
              <NoFoneCard idioma={idioma} />
            </div>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-sm text-screen-muted">
                <IconeSaudacao className="size-4 text-screen-amber" strokeWidth={1.75} aria-hidden />
                <span className="tabular">{saudacao.texto}</span>
              </div>

              <h2 className="mt-4 font-display text-4xl font-light leading-[1.05] tracking-[-0.03em] text-screen-ink sm:text-5xl lg:text-[56px]">
                {pt ? "Vamos conversar?" : "Let’s talk?"}
              </h2>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-screen-muted">
                {pt
                  ? "Estou aberto a oportunidades de desenvolvimento e engenharia próxima ao cliente (FDE), além de boas conversas sobre backend, agro e IA."
                  : "Open to Software Engineering and Forward Deployed Engineer roles, plus good conversations about backend systems, ag-tech, and practical AI."}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${perfil.links.email}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-screen-ink px-4 py-2.5 text-sm font-medium text-screen transition-opacity hover:opacity-90"
                >
                  <Mail className="size-4" strokeWidth={1.8} aria-hidden />
                  <span>{perfil.links.email}</span>
                </a>
                <CopiarEmail
                  email={perfil.links.email}
                  rotulo={pt ? "Copiar e-mail" : "Copy email"}
                  rotuloCopiado={pt ? "Copiado!" : "Copied!"}
                  className="rounded-xl border border-screen-line bg-screen-2 px-4 py-2.5 text-sm font-medium text-screen-ink hover:border-screen-sig"
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-screen-muted">
                <a
                  href={perfil.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-screen-sig"
                >
                  <span>GitHub</span>
                  <ExternalLink className="size-3.5" strokeWidth={1.75} aria-hidden />
                </a>
                <a
                  href={perfil.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-screen-sig"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="size-3.5" strokeWidth={1.75} aria-hidden />
                </a>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-screen-line bg-screen-2/60 p-4 sm:p-5">
                <div className="text-xs font-medium text-screen-muted">
                  {pt ? "Currículos em PDF" : "PDF résumés"}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {perfil.curriculos.map((cv) => (
                    <a
                      key={cv.href}
                      href={cv.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-screen-line bg-screen px-3 py-2 text-xs font-medium text-screen-ink transition-colors hover:border-screen-sig hover:text-screen-sig"
                    >
                      <FileText className="size-3.5 text-screen-muted" strokeWidth={1.7} aria-hidden />
                      <span>{cv.rotulo}</span>
                    </a>
                  ))}
                </div>
              </div>

              <NoFoneCard idioma={idioma} />
            </div>
          </div>
        )}

        {/* Horizonte interativo: Oeste da Bahia → Belo Horizonte */}
        <HorizonteInterativo idioma={idioma} />

        {/* Barra final limpa */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-screen-line pt-6 text-sm text-screen-muted">
          <div className="inline-flex items-center gap-2 text-screen-ink">
            <Compass className="size-4 text-screen-sig" strokeWidth={1.75} aria-hidden />
            <span className="font-medium">{perfil.nome}</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <Link
              href={`${caminhoDaHome(idioma)}#projetos`}
              className="transition-colors hover:text-screen-ink"
            >
              {pt ? "Projetos" : "Projects"}
            </Link>
            <Link
              href={caminhoAgora(idioma)}
              className="transition-colors hover:text-screen-ink"
            >
              {pt ? "Agora" : "Now"}
            </Link>
            <Link
              href={caminhoColophon(idioma)}
              className="transition-colors hover:text-screen-ink"
            >
              {pt ? "Setup" : "Setup"}
            </Link>
            <button
              type="button"
              onClick={abrirPaletaComandos}
              className="inline-flex cursor-pointer items-center gap-1.5 transition-colors hover:text-screen-ink"
            >
              <Search className="size-3.5" strokeWidth={1.75} aria-hidden />
              <span>{pt ? "Buscar" : "Search"}</span>
            </button>
            <Link
              href={destinoIdioma}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-screen-ink"
            >
              <Globe className="size-3.5" strokeWidth={1.75} aria-hidden />
              <span>{pt ? "EN" : "PT"}</span>
            </Link>
            <button
              type="button"
              onClick={voltarAoTopo}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-screen-line bg-screen-2 px-3 py-1.5 text-xs font-medium text-screen-ink transition-colors hover:border-screen-sig hover:text-screen-sig"
            >
              <ArrowUp className="size-3.5" strokeWidth={1.8} aria-hidden />
              <span>{pt ? "Topo" : "Top"}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
