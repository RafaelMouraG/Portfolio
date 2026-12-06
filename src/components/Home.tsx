"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Award,
  Bot,
  Briefcase,
  Check,
  ExternalLink,
  FileText,
  GraduationCap,
  LayoutGrid,
  Leaf,
  Lock,
  MapPin,
  Play,
  Satellite,
  Server,
  Store,
  Table2,
  Timer,
  Truck,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import {
  LENTES,
  ORDEM_ESCALAS,
  montarQuery,
  type EscalaId,
  type Lente,
  type LocalOrigem,
  type ModoLeitura,
} from "@/lib/estado";
import {
  caminhoDaHome,
  caminhoDoCase,
  conteudo,
  type Idioma,
} from "@/lib/i18n";
import type { Projeto } from "@/content/projetos";
import { tocarClique } from "@/lib/som";
import { BarraInstrumento } from "./BarraInstrumento";
import { ConsoleHero } from "./ConsoleHero";
import { ReguaEscala } from "./ReguaEscala";
import { ChaveProfundidade } from "./ChaveProfundidade";
import { DiagramaVivo } from "./DiagramaVivo";
import { LabCompacto } from "./LabsCompactos";
import { MatrizProjetos } from "./MatrizProjetos";
import { CopiarEmail } from "./CopiarEmail";
import { Rodape } from "./Rodape";

type ResumoHome = {
  icone: LucideIcon;
  categoriaPt: string;
  categoriaEn: string;
  linhaPt: string;
  linhaEn: string;
  destaquePt: string;
  destaqueEn: string;
  destaqueSubPt: string;
  destaqueSubEn: string;
  antes?: string;
};

// Versão limpa e acessível para a página inicial (números e detalhes técnicos
// completos ficam na página de cada projeto).
const RESUMO_HOME: Record<string, ResumoHome> = {
  "hortifruti-santa-luzia": {
    icone: Store,
    categoriaPt: "Cliente real · Automação",
    categoriaEn: "Real client · Automation",
    linhaPt:
      "Automatizei boletos, notas fiscais e conferência de extratos para um hortifruti real — da conversa inicial ao treinamento da equipe.",
    linhaEn:
      "Automated billing, tax invoices, and bank reconciliation for a real produce distributor — from discovery to team training.",
    destaquePt: "4h → 15 min",
    destaqueEn: "4h → 15 min",
    destaqueSubPt: "na conferência semanal de pagamentos",
    destaqueSubEn: "weekly payment reconciliation",
  },
  rodagem: {
    icone: Truck,
    categoriaPt: "Frota & fazenda · Mobile e web",
    categoriaEn: "Fleet & farm · Mobile & web",
    linhaPt:
      "App para motoristas e painel de gestão para um caminhão que faz fretes e atende a fazenda — funciona mesmo sem internet na estrada.",
    linhaEn:
      "Driver app and owner dashboard for a truck splitting freight jobs and farm hauling — built to work without signal.",
    destaquePt: "Funciona offline",
    destaqueEn: "Works offline",
    destaqueSubPt: "salva no celular e envia quando o sinal volta",
    destaqueSubEn: "saves on-device and syncs once back online",
  },
  biblioo: {
    icone: Server,
    categoriaPt: "Projeto em equipe · Backend",
    categoriaEn: "Team project · Backend",
    linhaPt:
      "Rede social de leitura no ar. Cuidei das contas de usuário, notificações, assistente de IA e testes de resistência sob alto acesso.",
    linhaEn:
      "Live social reading platform. I owned user accounts, notifications, the AI assistant, and stress testing.",
    destaquePt: "Melhor da turma",
    destaqueEn: "Best in cohort",
    destaqueSubPt: "em produção na web e no celular",
    destaqueSubEn: "live across web and mobile",
  },
  atlasleaf: {
    icone: Leaf,
    categoriaPt: "Agro · Visão computacional",
    categoriaEn: "Ag-tech · Computer vision",
    linhaPt:
      "Identifica doenças em folhas de soja a partir de uma foto e avisa quando não tem certeza, enviando o caso para revisão humana.",
    linhaEn:
      "Detects soybean leaf diseases from a photo and flags uncertain cases for human review instead of guessing.",
    antes: "98%",
    destaquePt: "95%",
    destaqueEn: "95%",
    destaqueSubPt: "de acerto real em câmera nunca vista",
    destaqueSubEn: "real accuracy on an unseen camera",
  },
  "argos-ndvi": {
    icone: Satellite,
    categoriaPt: "Agro · Imagens de satélite",
    categoriaEn: "Ag-tech · Satellite imagery",
    linhaPt:
      "Analisa o vigor de lavouras por satélite, ignorando nuvens automaticamente para economizar tempo, banda e gerar mapas prontos.",
    linhaEn:
      "Monitors crop vigor via satellite, skipping cloudy dates automatically to save bandwidth and export ready maps.",
    destaquePt: "Mapas prontos",
    destaqueEn: "Ready maps",
    destaqueSubPt: "baixa apenas a área exata da lavoura",
    destaqueSubEn: "fetches only the exact field area",
  },
  "llm-bench": {
    icone: Bot,
    categoriaPt: "Pesquisa · Avaliação de IA",
    categoriaEn: "Research · AI evaluation",
    linhaPt:
      "Ambiente controlado para testar e comparar assistentes de IA construindo a mesma aplicação do zero, com verificação automática.",
    linhaEn:
      "Controlled setup to compare AI coding assistants building the same application from scratch with automated grading.",
    destaquePt: "35 verificações",
    destaqueEn: "35 checks",
    destaqueSubPt: "automáticas por projeto entregue",
    destaqueSubEn: "run automatically on each submission",
  },
  enki: {
    icone: Timer,
    categoriaPt: "Aplicativo desktop · Rust",
    categoriaEn: "Desktop app · Rust",
    linhaPt:
      "Aplicativo leve de foco para Mac e Linux com lista de tarefas, controle de música tocando agora e retrospectiva das sessões.",
    linhaEn:
      "Fast focus app for Mac and Linux with tasks, now-playing music controls, and session retrospectives.",
    destaquePt: "Mac e Linux",
    destaqueEn: "Mac & Linux",
    destaqueSubPt: "nativo, rápido e open source",
    destaqueSubEn: "native, lightweight, and open source",
  },
};

function ordenarProjetos(lista: Projeto[], lente: Lente): Projeto[] {
  const ordem = ORDEM_ESCALAS[lente];
  return [...lista].sort((a, b) => {
    const ia = ordem.indexOf(a.escala);
    const ib = ordem.indexOf(b.escala);
    if (ia !== ib) return ia - ib;
    return Number(a.codigo) - Number(b.codigo);
  });
}

function VisorProjeto({
  projeto,
  idioma,
}: {
  projeto: Projeto;
  idioma: Idioma;
}) {
  const pt = idioma === "pt";
  const [aba, setAba] = useState<"lab" | "diagrama">("lab");

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-line-strong bg-screen shadow-[var(--shadow-screen)]">
      <div className="flex items-center justify-between gap-2 border-b border-screen-line bg-screen-2 px-3 py-2 text-xs">
        <div role="tablist" className="inline-flex items-center gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={aba === "lab"}
            onClick={() => {
              if (aba === "lab") return;
              tocarClique("forte");
              setAba("lab");
            }}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              aba === "lab"
                ? "bg-screen text-screen-sig ring-1 ring-screen-sig/40"
                : "text-screen-muted hover:text-screen-ink"
            }`}
          >
            <Play className="size-3" strokeWidth={2} aria-hidden />
            <span>{pt ? "Testar" : "Try it"}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={aba === "diagrama"}
            onClick={() => {
              if (aba === "diagrama") return;
              tocarClique("forte");
              setAba("diagrama");
            }}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              aba === "diagrama"
                ? "bg-screen text-screen-amber ring-1 ring-screen-amber/40"
                : "text-screen-muted hover:text-screen-ink"
            }`}
          >
            <Workflow className="size-3" strokeWidth={1.9} aria-hidden />
            <span>{pt ? "Como funciona" : "Flow"}</span>
          </button>
        </div>
      </div>

      <div className="oled-screen min-h-[250px] flex-1 border-0! shadow-none!">
        {aba === "lab" ? (
          <LabCompacto slug={projeto.slug} idioma={idioma} />
        ) : (
          <div className="flex h-full flex-col justify-between">
            <div className="relative aspect-[2/1] w-full flex-1">
              <DiagramaVivo slug={projeto.slug} idioma={idioma} />
            </div>
            <div className="border-t border-screen-line px-4 py-2 text-xs text-screen-muted">
              {projeto.legenda}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function Home({
  idioma,
  modoInicial,
  lenteInicial,
}: {
  idioma: Idioma;
  modoInicial: ModoLeitura;
  lenteInicial: Lente;
}) {
  const { perfil, projetos } = conteudo[idioma];
  const pt = idioma === "pt";

  const [modo, setModo] = useState<ModoLeitura>(modoInicial);
  const [lente, setLente] = useState<Lente>(lenteInicial);
  const [visao, setVisao] = useState<"cards" | "matriz">("cards");
  const escalas = ORDEM_ESCALAS[lente];
  const [escalaAtiva, setEscalaAtiva] = useState<EscalaId>(escalas[0]);
  const [localAtivo, setLocalAtivo] = useState<LocalOrigem>(lente === "dados" ? "ba" : "bh");

  const destaques = useMemo(
    () => ordenarProjetos(projetos.filter((p) => p.destaque), lente),
    [projetos, lente],
  );

  const sincronizarUrl = useCallback(
    (novoModo: ModoLeitura, novaLente: Lente) => {
      if (typeof window === "undefined") return;
      const base = caminhoDaHome(idioma);
      const query = montarQuery(novoModo, novaLente);
      window.history.replaceState(null, "", `${base}${query}`);
    },
    [idioma],
  );

  const alterarModo = useCallback(
    (novo: ModoLeitura) => {
      setModo(novo);
      sincronizarUrl(novo, lente);
    },
    [lente, sincronizarUrl],
  );

  const alterarLente = useCallback(
    (nova: Lente) => {
      setLente(nova);
      setEscalaAtiva(ORDEM_ESCALAS[nova][0]);
      setLocalAtivo(nova === "dados" ? "ba" : "bh");
      sincronizarUrl(modo, nova);
    },
    [modo, sincronizarUrl],
  );

  useEffect(() => {
    const onModo = (e: Event) => {
      const m = (e as CustomEvent<ModoLeitura>).detail;
      if (m) alterarModo(m);
    };
    const onLente = (e: Event) => {
      const l = (e as CustomEvent<Lente>).detail;
      if (l) alterarLente(l);
    };
    window.addEventListener("fu:set-modo", onModo);
    window.addEventListener("fu:set-lente", onLente);
    return () => {
      window.removeEventListener("fu:set-modo", onModo);
      window.removeEventListener("fu:set-lente", onLente);
    };
  }, [alterarLente, alterarModo]);

  useEffect(() => {
    if (visao !== "cards") return;
    const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-escala-card]"));
    if (!cards.length) return;

    const visiveis = new Map<HTMLElement, number>();
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            visiveis.set(el, entry.intersectionRatio);
          } else {
            visiveis.delete(el);
          }
        }
        if (visiveis.size === 0) return;
        let melhor: HTMLElement | null = null;
        let melhorScore = -1;
        for (const [el, ratio] of visiveis) {
          const dist = Math.abs(el.getBoundingClientRect().top - 180);
          const score = ratio * 1000 - dist * 0.4;
          if (score > melhorScore) {
            melhorScore = score;
            melhor = el;
          }
        }
        if (melhor) {
          const esc = melhor.dataset.escalaCard as EscalaId | undefined;
          const loc = melhor.dataset.localCard as LocalOrigem | undefined;
          if (esc) setEscalaAtiva(esc);
          if (loc) setLocalAtivo(loc);
        }
      },
      { rootMargin: "-140px 0px -42% 0px", threshold: [0.1, 0.35, 0.65] },
    );

    cards.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [destaques, visao]);

  function saltarParaEscala(escala: EscalaId) {
    setEscalaAtiva(escala);
    const ir = () => {
      const alvo = document.querySelector<HTMLElement>(`[data-escala-card="${escala}"]`);
      if (alvo) {
        const loc = alvo.dataset.localCard as LocalOrigem | undefined;
        if (loc) setLocalAtivo(loc);
        const y = alvo.getBoundingClientRect().top + window.scrollY - 140;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    };
    if (visao !== "cards") {
      setVisao("cards");
      window.setTimeout(ir, 40);
    } else {
      ir();
    }
  }

  function saltarParaProjeto(slug: string) {
    const ir = () => {
      const alvo = document.getElementById(`projeto-${slug}`);
      if (alvo) {
        const y = alvo.getBoundingClientRect().top + window.scrollY - 140;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
    };
    if (visao !== "cards") {
      setVisao("cards");
      window.setTimeout(ir, 40);
    } else {
      ir();
    }
  }

  const outroIdioma: Idioma = pt ? "en" : "pt";
  const destinoIdioma = `${caminhoDaHome(outroIdioma)}${montarQuery(modo, lente)}`;
  const cvPrincipal = perfil.curriculos.find((c) => c.principal) ?? perfil.curriculos[0];

  return (
    <div className="min-h-screen">
      <BarraInstrumento
        idioma={idioma}
        destinoIdioma={destinoIdioma}
        localAtivo={localAtivo}
      />

      <main id="conteudo">
        {/* ---------- HERO ---------- */}
        <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <div className="plate rounded-3xl p-6 sm:p-10 lg:p-12">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-3">
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="size-4 text-accent" strokeWidth={1.7} aria-hidden />
                    <span>Business Tec</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap className="size-4 text-ink-3" strokeWidth={1.7} aria-hidden />
                    <span>PUC Minas</span>
                  </span>
                </div>

                <h1 className="mt-5 font-display text-4xl font-light leading-[1.06] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[56px]">
                  <span className="block font-normal">{perfil.tese.forte}</span>
                  <span className="mt-1 block text-ink-3">{perfil.tese.suave}</span>
                </h1>

                <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-2">
                  {perfil.origemLinha}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href={cvPrincipal.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-surface-hi transition-opacity hover:opacity-90"
                  >
                    <FileText className="size-4" strokeWidth={1.75} aria-hidden />
                    <span>{pt ? "Ver currículo" : "Résumé (PDF)"}</span>
                  </a>
                  <CopiarEmail
                    email={perfil.links.email}
                    rotulo={pt ? "Copiar e-mail" : "Copy email"}
                    rotuloCopiado={pt ? "Copiado!" : "Copied!"}
                    className="key-cap rounded-xl px-4 py-2.5 text-sm font-medium text-ink"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      tocarClique("forte");
                      saltarParaEscala(escalas[0]);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-medium text-accent transition-colors hover:bg-accent-soft"
                  >
                    <span>{pt ? "Ver projetos" : "Projects"}</span>
                    <ArrowDown className="size-4" strokeWidth={1.8} aria-hidden />
                  </button>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-ink-2">
                  <a
                    href={perfil.links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="size-3.5 text-ink-3" strokeWidth={1.75} aria-hidden />
                  </a>
                  <a
                    href={perfil.links.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-accent"
                  >
                    <span>LinkedIn</span>
                    <ExternalLink className="size-3.5 text-ink-3" strokeWidth={1.75} aria-hidden />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <ConsoleHero idioma={idioma} onIrProjeto={saltarParaProjeto} />
              </div>
            </div>
          </div>
        </section>

        {/* ---------- BARRA STICKY (RÉGUA ARRASTÁVEL + NÍVEL DE DETALHE) ---------- */}
        <div className="sticky top-14 z-20 border-y border-line bg-bg/94 py-2.5 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-4 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-4 lg:px-8">
            <ReguaEscala
              escalas={escalas}
              ativa={escalaAtiva}
              onSelecionar={saltarParaEscala}
              idioma={idioma}
            />
            <div className="flex shrink-0 items-center justify-end">
              <ChaveProfundidade modo={modo} onChange={alterarModo} idioma={idioma} />
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* ---------- PROJETOS ---------- */}
          <section id="projetos" className="pt-12 sm:pt-16">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="font-display text-3xl font-normal tracking-tight text-ink">
                  {pt ? "Projetos" : "Projects"}
                </h2>
                <p className="mt-1 text-[15px] text-ink-2">
                  {pt
                    ? "Teste cada projeto direto no card ou abra a página completa para detalhes técnicos."
                    : "Try each project right inside its card, or open the full page for technical details."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="radiogroup"
                  aria-label={pt ? "Modo de visualização" : "View mode"}
                  className="recess-well inline-flex items-center rounded-lg p-1 text-xs"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={visao === "cards"}
                    onClick={() => {
                      if (visao === "cards") return;
                      tocarClique("forte");
                      setVisao("cards");
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-all ${
                      visao === "cards" ? "detent-ativo text-ink" : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    <LayoutGrid className="size-3.5" strokeWidth={1.75} aria-hidden />
                    <span>{pt ? "Cards" : "Cards"}</span>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={visao === "matriz"}
                    onClick={() => {
                      if (visao === "matriz") return;
                      tocarClique("forte");
                      setVisao("matriz");
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-all ${
                      visao === "matriz" ? "detent-ativo text-ink" : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    <Table2 className="size-3.5" strokeWidth={1.75} aria-hidden />
                    <span>{pt ? "Comparar" : "Compare"}</span>
                  </button>
                </div>

                {visao === "cards" && (
                  <div
                    role="radiogroup"
                    aria-label={pt ? "Ordenar projetos" : "Sort projects"}
                    className="recess-well inline-flex items-center rounded-lg p-1 text-xs"
                  >
                    {LENTES.map((item) => {
                      const ativo = lente === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          role="radio"
                          aria-checked={ativo}
                          onClick={() => {
                            if (ativo) return;
                            tocarClique("forte");
                            alterarLente(item);
                          }}
                          className={`cursor-pointer rounded-md px-2.5 py-1.5 font-medium transition-all ${
                            ativo ? "detent-ativo text-ink" : "text-ink-2 hover:text-ink"
                          }`}
                        >
                          {item === "fde"
                            ? pt
                              ? "Produtos"
                              : "Products"
                            : pt
                              ? "Dados & IA"
                              : "Data & AI"}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {visao === "matriz" ? (
              <div className="mt-8">
                <MatrizProjetos idioma={idioma} />
              </div>
            ) : (
              <>
                {/* ---------- TRABALHO ATUAL: BUSINESS TEC ---------- */}
                <article
                  data-escala-card="1m"
                  data-local-card="bh"
                  className="plate mt-8 rounded-3xl p-6 sm:p-8"
                >
                  <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-ok">
                        <Briefcase className="size-4" strokeWidth={1.75} aria-hidden />
                        <span>{perfil.estagioAtual.etiqueta}</span>
                        <span className="text-ink-3">·</span>
                        <span className="text-ink-3">{perfil.estagioAtual.periodo}</span>
                      </div>
                      <h3 className="mt-2.5 font-display text-3xl font-normal tracking-tight text-ink">
                        {perfil.estagioAtual.empresa}
                      </h3>
                      <p className="mt-0.5 text-sm text-ink-3">
                        {perfil.estagioAtual.papel}
                      </p>
                      <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ink-2">
                        {perfil.estagioAtual.resumo30s}
                      </p>

                      {(modo === "3min" || modo === "lossless") && (
                        <div className="mt-5 grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
                          <div>
                            <div className="text-xs font-semibold text-ink">
                              {pt ? "Principais entregas" : "Key deliverables"}
                            </div>
                            <ul className="mt-2 space-y-1.5 text-sm text-ink-2">
                              {perfil.estagioAtual.entregas.map((e) => (
                                <li key={e} className="flex items-start gap-2">
                                  <Check
                                    className="mt-0.5 size-4 shrink-0 text-ok"
                                    strokeWidth={2}
                                    aria-hidden
                                  />
                                  <span>{e}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-ink">
                              {pt ? "Contexto" : "Context"}
                            </div>
                            <p className="mt-2 text-sm leading-relaxed text-ink-2">
                              {perfil.estagioAtual.detalhe3min}
                            </p>
                          </div>
                        </div>
                      )}

                      {modo === "lossless" && (
                        <div className="mt-4 rounded-xl border border-line bg-recess/60 px-4 py-3 text-sm leading-relaxed text-ink-2">
                          <strong className="font-semibold text-ink">
                            {pt ? "Aprendizado: " : "Takeaway: "}
                          </strong>
                          {perfil.estagioAtual.notaLossless}
                        </div>
                      )}
                    </div>

                    <div className="oled-screen relative aspect-[2/1] overflow-hidden rounded-2xl lg:col-span-5">
                      <DiagramaVivo slug="business-tec" idioma={idioma} />
                    </div>
                  </div>
                </article>

                {/* ---------- 7 PROJETOS PRINCIPAIS ---------- */}
                <div className="mt-7 space-y-7">
                  {destaques.map((p) => {
                    const hrefCase = caminhoDoCase(idioma, p.slug);
                    const meta = RESUMO_HOME[p.slug];
                    const Icone = meta?.icone ?? Server;
                    return (
                      <article
                        key={p.slug}
                        id={`projeto-${p.slug}`}
                        data-escala-card={p.escala}
                        data-local-card={p.local}
                        className="plate group scroll-mt-36 overflow-hidden rounded-3xl transition-colors hover:border-line-strong"
                      >
                        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-stretch">
                          <div className="flex flex-col justify-between gap-6 lg:col-span-6">
                            <div>
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-ink-3">
                                <span className="inline-flex items-center gap-1.5 text-ink-2">
                                  <Icone
                                    className="size-4 text-accent"
                                    strokeWidth={1.75}
                                    aria-hidden
                                  />
                                  <span>
                                    {meta
                                      ? pt
                                        ? meta.categoriaPt
                                        : meta.categoriaEn
                                      : p.escalaRotulo}
                                  </span>
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="size-3.5" strokeWidth={1.7} aria-hidden />
                                  <span>{p.local === "ba" ? "Bahia" : "BH"}</span>
                                </span>
                              </div>

                              <h3 className="mt-3 font-display text-3xl font-normal tracking-[-0.02em] text-ink sm:text-[36px]">
                                <Link
                                  href={hrefCase}
                                  className="transition-colors hover:text-accent"
                                >
                                  {p.titulo}
                                </Link>
                              </h3>

                              <p className="mt-3 max-w-lg text-[15.5px] leading-relaxed text-ink-2">
                                {meta ? (pt ? meta.linhaPt : meta.linhaEn) : p.linha}
                              </p>
                            </div>

                            {/* Destaque limpo (1 só número/ideia) */}
                            <div className="border-l-[3px] border-accent pl-4">
                              <div className="flex flex-wrap items-baseline gap-x-2.5">
                                {meta?.antes && (
                                  <span className="font-display text-xl font-light text-ink-3 line-through decoration-accent/80 tabular">
                                    {meta.antes}
                                  </span>
                                )}
                                <span className="font-display text-3xl font-medium tracking-tight text-ink tabular">
                                  {meta
                                    ? pt
                                      ? meta.destaquePt
                                      : meta.destaqueEn
                                    : p.metrica.valor}
                                </span>
                              </div>
                              <p className="mt-0.5 text-sm text-ink-2">
                                {meta
                                  ? pt
                                    ? meta.destaqueSubPt
                                    : meta.destaqueSubEn
                                  : p.metrica.rotulo}
                              </p>
                            </div>

                            {/* Ações limpas — zero pill com bolinha */}
                            <div className="flex flex-wrap items-center gap-4 pt-1">
                              <Link
                                href={hrefCase}
                                className="key-cap inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-ink hover:border-accent! hover:text-accent"
                              >
                                <span>{pt ? "Ver detalhes" : "Read case"}</span>
                                <ArrowRight className="size-4" strokeWidth={1.8} aria-hidden />
                              </Link>
                              {p.links.demo && (
                                <a
                                  href={p.links.demo}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-2 transition-colors hover:text-accent"
                                >
                                  <span>{pt ? "Abrir site" : "Open live"}</span>
                                  <ExternalLink className="size-3.5" strokeWidth={1.75} aria-hidden />
                                </a>
                              )}
                              {p.links.privado && (
                                <span className="inline-flex items-center gap-1.5 text-xs text-ink-3">
                                  <Lock className="size-3.5" strokeWidth={1.7} aria-hidden />
                                  <span>{pt ? "Código privado" : "Private repo"}</span>
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="lg:col-span-6">
                            <VisorProjeto projeto={p} idioma={idioma} />
                          </div>
                        </div>

                        {/* Modo Detalhes */}
                        {(modo === "3min" || modo === "lossless") && (
                          <div className="border-t border-line bg-recess/40 px-6 py-6 sm:px-8">
                            <div className="grid gap-6 md:grid-cols-2">
                              <div>
                                <div className="text-xs font-semibold text-ink">
                                  {pt ? "Problema" : "Problem"}
                                </div>
                                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                                  {p.case.realidade}
                                </p>
                              </div>
                              <div>
                                <div className="text-xs font-semibold text-ink">
                                  {pt ? "Maior desafio" : "Hardest part"}
                                </div>
                                <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
                                  {p.case.fronteiraFeia}
                                </p>
                              </div>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                              <p className="text-xs text-ink-2">
                                <strong className="font-semibold text-ink">
                                  {pt ? "Meu papel: " : "My role: "}
                                </strong>
                                {p.papel}
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {p.stack.slice(0, 6).map((tech) => (
                                  <span
                                    key={tech}
                                    className="rounded-md border border-line bg-surface-hi px-2.5 py-0.5 text-xs text-ink-2"
                                  >
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Modo Completo */}
                        {modo === "lossless" && (
                          <div className="grid gap-6 border-t border-line bg-recess/75 px-6 py-5 md:grid-cols-2 sm:px-8">
                            <div>
                              <div className="text-xs font-semibold text-accent">
                                {pt ? "O que deu errado antes" : "First take"}
                              </div>
                              <p className="mt-1 text-sm leading-relaxed text-ink-2">
                                {p.notas.primeiraTomada}
                              </p>
                            </div>
                            <div>
                              <div className="text-xs font-semibold text-ink">
                                {pt ? "O que eu mudaria hoje" : "What I’d change today"}
                              </div>
                              <p className="mt-1 text-sm leading-relaxed text-ink-2">
                                {p.notas.regravariaHoje}
                              </p>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </section>

          {/* ---------- OUTROS PROJETOS ---------- */}
          <section id="arquivo" className="mt-20">
            <h2 className="font-display text-2xl font-normal tracking-tight text-ink">
              {pt ? "Outros projetos e pesquisas" : "Other projects & research"}
            </h2>
            <p className="mt-1 text-[15px] text-ink-2">
              {pt
                ? "Trabalhos anteriores, pesquisas da faculdade e ferramentas pessoais."
                : "Earlier work, university research, and personal tools."}
            </p>

            <div className="plate mt-6 divide-y divide-line overflow-hidden rounded-2xl">
              {perfil.complementares.map((item) => {
                const linha = (
                  <div className="grid items-center gap-2 px-6 py-4 sm:grid-cols-12 sm:gap-4">
                    <div className="sm:col-span-4">
                      <span className="text-[15px] font-medium text-ink transition-colors group-hover:text-accent">
                        {item.nome}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-ink-2 sm:col-span-6">
                      {item.descricao}
                    </p>
                    <div className="text-sm font-medium text-ink-3 sm:col-span-2 sm:text-right">
                      {item.href && item.interno && (
                        <span className="inline-flex items-center gap-1 text-ink-2 group-hover:text-accent">
                          <span>{pt ? "Abrir" : "Open"}</span>
                          <ArrowRight className="size-3.5" strokeWidth={1.8} aria-hidden />
                        </span>
                      )}
                      {item.href && !item.interno && (
                        <span className="inline-flex items-center gap-1 text-ink-2 group-hover:text-accent">
                          <span>{pt ? "Ver" : "Visit"}</span>
                          <ExternalLink className="size-3.5" strokeWidth={1.75} aria-hidden />
                        </span>
                      )}
                    </div>
                  </div>
                );

                if (item.href && item.interno) {
                  return (
                    <Link
                      key={item.nome}
                      href={item.href}
                      className="group block transition-colors hover:bg-recess/45"
                    >
                      {linha}
                    </Link>
                  );
                }
                if (item.href) {
                  return (
                    <a
                      key={item.nome}
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="group block transition-colors hover:bg-recess/45"
                    >
                      {linha}
                    </a>
                  );
                }
                return (
                  <div key={item.nome} className="group">
                    {linha}
                  </div>
                );
              })}
            </div>
          </section>

          {/* ---------- SOBRE ---------- */}
          <section id="sobre" className="mt-20">
            <h2 className="font-display text-2xl font-normal tracking-tight text-ink">
              {pt ? "Sobre mim" : "About me"}
            </h2>

            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              <div className="plate rounded-3xl p-6 sm:p-8 lg:col-span-7">
                <h3 className="font-display text-3xl font-light leading-tight tracking-tight text-ink">
                  {perfil.sobreTitulo}
                </h3>
                <div className="mt-5 space-y-4 text-[15.5px] leading-relaxed text-ink-2">
                  {perfil.sobre.map((paragrafo) => (
                    <p key={paragrafo}>{paragrafo}</p>
                  ))}
                </div>

                {perfil.reconhecimentos.map((rec) => (
                  <div
                    key={rec.titulo}
                    className="oled-screen mt-8 flex items-center gap-4 rounded-2xl px-5 py-4"
                  >
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-screen-2 text-screen-sig">
                      <Award className="size-5" strokeWidth={1.75} aria-hidden />
                    </span>
                    <div>
                      <div className="text-[15px] font-medium text-screen-ink">
                        {rec.destaque} {rec.titulo}
                      </div>
                      <p className="mt-0.5 text-sm text-screen-muted">
                        {rec.descricao}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-6 lg:col-span-5">
                <div className="plate rounded-3xl p-6">
                  <div className="text-sm font-semibold text-ink">
                    {pt ? "Principais tecnologias" : "Core technologies"}
                  </div>
                  <div className="mt-4 space-y-4">
                    {perfil.techsPrincipais.map((grupo) => (
                      <div key={grupo.grupo}>
                        <div className="text-xs font-medium text-ink-3">
                          {grupo.grupo}
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {grupo.itens.map((item) => (
                            <span
                              key={item}
                              className="rounded-lg border border-line bg-recess/65 px-2.5 py-1 text-xs font-medium text-ink"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="plate rounded-3xl p-6">
                  <div className="text-sm font-semibold text-ink">
                    {pt ? "Trajetória" : "Timeline"}
                  </div>
                  <ol className="mt-4 space-y-3.5">
                    {perfil.experiencia.map((exp) => (
                      <li
                        key={`${exp.local}-${exp.periodo}`}
                        className="flex items-baseline justify-between gap-3 border-b border-line pb-3 last:border-b-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-ink">{exp.local}</div>
                          <div className="text-xs text-ink-2">{exp.papel}</div>
                        </div>
                        <span className="shrink-0 text-xs text-ink-3 tabular">
                          {exp.periodo}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Rodape idioma={idioma} destinoIdioma={destinoIdioma} />
    </div>
  );
}
