"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Bot,
  Check,
  Leaf,
  Minus,
  Monitor,
  ShieldCheck,
  Store,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { caminhoDoCase, type Idioma } from "@/lib/i18n";
import { tocarClique } from "@/lib/som";

type CapId =
  | "cliente"
  | "offline"
  | "filas"
  | "ia"
  | "geo"
  | "contratos"
  | "nativo";

const CAPACIDADES: Array<{ id: CapId; pt: string; en: string; icone: LucideIcon }> = [
  { id: "cliente", pt: "Cliente real", en: "Real client", icone: Store },
  { id: "offline", pt: "Sem internet", en: "Offline", icone: WifiOff },
  { id: "filas", pt: "Mensageria", en: "Messaging", icone: Bell },
  { id: "ia", pt: "IA", en: "AI", icone: Bot },
  { id: "geo", pt: "Agro & mapa", en: "Ag & maps", icone: Leaf },
  { id: "contratos", pt: "Qualidade", en: "Quality", icone: ShieldCheck },
  { id: "nativo", pt: "Desktop", en: "Desktop", icone: Monitor },
];

type LinhaMatriz = {
  slug?: string;
  nome: string;
  provas: Partial<Record<CapId, { pt: string; en: string }>>;
};

const LINHAS: LinhaMatriz[] = [
  {
    nome: "Business Tec",
    provas: {
      cliente: {
        pt: "Atuação em portais Java em uso real e unificação de login e permissões entre sistemas.",
        en: "Working on live Java web portals and unifying login and permissions across systems.",
      },
      contratos: {
        pt: "Documentação completa do Portal Useligas antes de unificar o acesso.",
        en: "Wrote full documentation for Portal Useligas before unifying access.",
      },
    },
  },
  {
    slug: "hortifruti-santa-luzia",
    nome: "Hortifruti SL",
    provas: {
      cliente: {
        pt: "Da conversa inicial ao treinamento da equipe; conferência semanal caiu de 4h para 15 min.",
        en: "Kick-off to staff training; weekly bank reconciliation dropped from 4h to 15 min.",
      },
      contratos: {
        pt: "Leitura automática de extratos de dois bancos, emissão de boletos e notas fiscais.",
        en: "Automatic statement parsing across two banks, invoicing, and tax notes.",
      },
    },
  },
  {
    slug: "rodagem",
    nome: "Rodagem",
    provas: {
      cliente: {
        pt: "Separa lucro de fretes e custo interno da fazenda, escondendo valores financeiros do motorista.",
        en: "Separates freight margin from internal farm cost and hides financial totals from drivers.",
      },
      offline: {
        pt: "App Android que grava no celular e envia tudo depois quando o sinal volta na estrada.",
        en: "Android app that saves trips on-device and syncs later when signal returns.",
      },
      filas: {
        pt: "Sincronização em lote preparada para reconexões instáveis sem duplicar lançamentos.",
        en: "Batch sync built for flaky connections without duplicating entries.",
      },
      contratos: {
        pt: "Testes automatizados no servidor, na web e no app, além de backup diário automático.",
        en: "Automated tests across API, web, and mobile, plus automatic daily backups.",
      },
    },
  },
  {
    slug: "biblioo",
    nome: "Biblioo",
    provas: {
      filas: {
        pt: "Notificações salvas no banco antes de enviar para web e celular — nada se perde se a fila cair.",
        en: "Notifications saved to the database before dispatching to web and mobile.",
      },
      ia: {
        pt: "Assistente de leitura que executa ações reais da plataforma sem inventar livros.",
        en: "Reading assistant tied to real platform actions so it can’t invent books.",
      },
      contratos: {
        pt: "Testes de carga simulando picos de acesso para otimizar gargalos reais.",
        en: "Load tests simulating traffic spikes to fix real bottlenecks.",
      },
    },
  },
  {
    slug: "atlasleaf",
    nome: "AtlasLeaf",
    provas: {
      ia: {
        pt: "Avisa quando não tem certeza e pede revisão humana, evitando diagnóstico errado em campo.",
        en: "Flags uncertain predictions for human review instead of guessing in the field.",
      },
      geo: {
        pt: "Identifica 7 doenças em folhas de soja, chegando a 95% de acerto em câmera nunca vista.",
        en: "Identifies 7 soybean leaf diseases, reaching 95% accuracy on an unseen camera.",
      },
      contratos: {
        pt: "Avaliação separada por câmera e por região para garantir que o número é honesto.",
        en: "Separate evaluation by camera and region to guarantee honest metrics.",
      },
    },
  },
  {
    slug: "argos-ndvi",
    nome: "argos-ndvi",
    provas: {
      geo: {
        pt: "Analisa imagens de satélite só dentro da área da lavoura e gera mapas prontos para uso.",
        en: "Analyzes satellite imagery strictly inside the plot boundary and exports ready maps.",
      },
      contratos: {
        pt: "Ignora nuvens automaticamente, limpa ruídos isolados e evita falsos alarmes no início da safra.",
        en: "Skips cloudy scenes automatically, removes noise specks, and avoids early-stage false alarms.",
      },
    },
  },
  {
    slug: "llm-bench",
    nome: "llm-bench",
    provas: {
      ia: {
        pt: "Compara diferentes assistentes de IA construindo o mesmo sistema do zero.",
        en: "Compares different AI coding assistants building the same app from scratch.",
      },
      contratos: {
        pt: "Ambiente isolado com 35 verificações automáticas de qualidade, velocidade e custo.",
        en: "Isolated environment with 35 automated checks covering correctness, speed, and cost.",
      },
    },
  },
  {
    slug: "enki",
    nome: "Enki",
    provas: {
      offline: {
        pt: "Banco local no computador com histórico, estatísticas e exportação em planilha.",
        en: "Local database with history, statistics, and spreadsheet export.",
      },
      contratos: {
        pt: "Lógica do timer isolada e coberta por testes automatizados.",
        en: "Timer logic isolated and covered by automated unit tests.",
      },
      nativo: {
        pt: "App desktop nativo em Rust para Mac e Ubuntu, rápido e sem navegador embutido.",
        en: "Native Rust desktop app for Mac and Ubuntu — fast with no bundled browser.",
      },
    },
  },
  {
    slug: "fieldflow",
    nome: "FieldFlow",
    provas: {
      filas: {
        pt: "Contratações processadas por eventos sem risco de cobrar ou agendar duas vezes.",
        en: "Event-driven bookings protected against accidental double-processing.",
      },
      contratos: {
        pt: "Organização modular, testes automatizados e ambiente pronto em Docker.",
        en: "Modular architecture, automated tests, and Docker setup.",
      },
    },
  },
];

export function MatrizProjetos({ idioma }: { idioma: Idioma }) {
  const pt = idioma === "pt";
  const [hover, setHover] = useState<{ r: number; c: CapId } | null>(null);
  const [selecionado, setSelecionado] = useState<{ r: number; c: CapId }>({
    r: 2,
    c: "offline",
  });

  const ativo = hover && LINHAS[hover.r]?.provas[hover.c] ? hover : selecionado;
  const linhaAtiva = LINHAS[ativo.r];
  const capAtiva = CAPACIDADES.find((x) => x.id === ativo.c)!;
  const IconeAtivo = capAtiva.icone;
  const provaAtiva = linhaAtiva.provas[ativo.c];

  return (
    <div className="plate overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-recess/45 px-5 py-3.5 text-xs text-ink-2">
        <span>
          {pt
            ? "Passe o mouse ou clique em qualquer marcação para ver o que foi feito."
            : "Hover or click any check mark to see what was built."}
        </span>
      </div>

      <div className="overflow-x-auto p-4 sm:p-5">
        <table className="w-full min-w-[660px] border-separate border-spacing-1.5 text-xs">
          <thead>
            <tr>
              <th className="w-40 px-3 py-2 text-left font-medium text-ink-3">
                {pt ? "Projeto" : "Project"}
              </th>
              {CAPACIDADES.map((cap) => {
                const emFoco = hover?.c === cap.id || ativo.c === cap.id;
                const Icone = cap.icone;
                return (
                  <th
                    key={cap.id}
                    className={`rounded-lg px-2 py-2.5 text-center font-medium transition-colors ${
                      emFoco ? "bg-accent-soft text-accent" : "text-ink-2"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-1">
                      <Icone className="size-4" strokeWidth={1.7} aria-hidden />
                      <span>{pt ? cap.pt : cap.en}</span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {LINHAS.map((linha, r) => {
              const linhaFoco = hover?.r === r || ativo.r === r;
              return (
                <tr key={linha.nome}>
                  <th
                    className={`rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                      linhaFoco ? "bg-recess text-ink" : "text-ink-2"
                    }`}
                  >
                    {linha.nome}
                  </th>
                  {CAPACIDADES.map((cap) => {
                    const tem = Boolean(linha.provas[cap.id]);
                    const ehSel = ativo.r === r && ativo.c === cap.id;
                    const naCruz = hover?.r === r || hover?.c === cap.id;
                    return (
                      <td key={cap.id} className="text-center">
                        {tem ? (
                          <button
                            type="button"
                            onMouseEnter={() => setHover({ r, c: cap.id })}
                            onMouseLeave={() => setHover(null)}
                            onClick={() => {
                              tocarClique("forte");
                              setSelecionado({ r, c: cap.id });
                            }}
                            aria-label={`${linha.nome} — ${pt ? cap.pt : cap.en}`}
                            className={`flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border transition-all ${
                              ehSel
                                ? "border-accent bg-screen text-screen-sig shadow-sm"
                                : naCruz
                                  ? "border-accent/50 bg-accent-soft text-accent"
                                  : "border-line bg-surface-hi text-ok hover:border-accent"
                            }`}
                          >
                            <Check className="size-4" strokeWidth={2.2} aria-hidden />
                          </button>
                        ) : (
                          <div
                            onMouseEnter={() => setHover({ r, c: cap.id })}
                            onMouseLeave={() => setHover(null)}
                            className={`flex h-10 w-full items-center justify-center rounded-lg text-ink-3/30 transition-colors ${
                              naCruz ? "bg-recess/70" : "bg-recess/30"
                            }`}
                          >
                            <Minus className="size-3.5" strokeWidth={1.5} aria-hidden />
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="border-t border-line p-4">
        <div className="oled-screen flex flex-col justify-between gap-3 rounded-xl px-5 py-4 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <IconeAtivo className="size-4 text-screen-sig" strokeWidth={1.8} aria-hidden />
              <span className="text-screen-amber">{linhaAtiva.nome}</span>
              <span className="text-screen-muted">·</span>
              <span className="text-screen-sig">{pt ? capAtiva.pt : capAtiva.en}</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-screen-ink">
              {provaAtiva ? (pt ? provaAtiva.pt : provaAtiva.en) : ""}
            </p>
          </div>
          {linhaAtiva.slug && (
            <Link
              href={caminhoDoCase(idioma, linhaAtiva.slug)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-screen-sig/50 bg-screen-2 px-3.5 py-2 text-xs font-medium text-screen-sig transition-colors hover:border-screen-sig hover:text-screen-ink"
            >
              <span>{pt ? "Ver projeto" : "View project"}</span>
              <ArrowRight className="size-3.5" strokeWidth={1.8} aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
