"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, FileText } from "lucide-react";
import {
  ORDEM_ESCALAS,
  montarQuery,
  type EscalaId,
  type Lente,
  type ModoLeitura,
} from "@/lib/estado";
import { caminhoDaHome, caminhoDoCase, conteudo, type Idioma } from "@/lib/i18n";
import type { Projeto } from "@/content/projetos";
import { BarraInstrumento } from "./BarraInstrumento";
import { CartaTopografica, type ItemMapa } from "./CartaTopografica";
import {
  EscalaObservacao,
  Localizador,
  METROS,
  type ForaDeEscala,
  type MarcaEscala,
} from "./EscalaObservacao";
import { LabCompacto } from "./LabsCompactos";
import { CopiarEmail } from "./CopiarEmail";
import { Rodape } from "./Rodape";

type Texto = { pt: string; en: string };

type ResumoFolha = {
  linha: Texto;
  resultado: Texto;
  resultadoSub: Texto;
  escalaTexto: Texto;
};

/* Texto curto da home; números e detalhes completos ficam na página de cada projeto. */
const RESUMO: Record<string, ResumoFolha> = {
  "hortifruti-santa-luzia": {
    linha: {
      pt: "Boletos, notas fiscais e conferência de extratos automatizados para um hortifruti de Belo Horizonte, da primeira conversa ao treinamento dos gestores.",
      en: "Automated payment slips, tax invoices and bank-statement reconciliation for a Belo Horizonte produce distributor, from the first meeting to training the managers.",
    },
    resultado: { pt: "4 h → 15 min", en: "4 h → 15 min" },
    resultadoSub: { pt: "conferência de pagamentos por semana", en: "weekly payment reconciliation" },
    escalaTexto: { pt: "1 m", en: "1 m" },
  },
  atlasleaf: {
    linha: {
      pt: "Identifica doenças em folhas de soja por foto e manda para revisão humana quando não tem certeza.",
      en: "Spots soybean leaf diseases from a photo and sends uncertain cases to a human instead of guessing.",
    },
    resultado: { pt: "95,3%", en: "95.3%" },
    resultadoSub: { pt: "de acerto numa câmera que o modelo nunca viu", en: "accuracy on a camera the model never saw" },
    escalaTexto: { pt: "10 cm", en: "10 cm" },
  },
  rodagem: {
    linha: {
      pt: "App do motorista e painel do dono para um caminhão que divide fretes e o transporte da fazenda. Registra tudo sem sinal e sincroniza depois.",
      en: "Driver app and owner dashboard for a truck that splits freight jobs and farm hauling. Logs everything offline and syncs later.",
    },
    resultado: { pt: "4–5 h", en: "4–5 h" },
    resultadoSub: { pt: "sem sinal no trajeto entre a fazenda e a cidade", en: "without signal between the farm and town" },
    escalaTexto: { pt: "12 km", en: "12 km" },
  },
  "argos-ndvi": {
    linha: {
      pt: "Mede o vigor da lavoura com imagens do Sentinel-2, descarta datas nubladas sozinho e entrega mapas prontos por talhão.",
      en: "Measures crop vigour from Sentinel-2 imagery, drops cloudy dates on its own and exports ready-made maps per field.",
    },
    resultado: { pt: "3 bandas", en: "3 bands" },
    resultadoSub: {
      pt: "lidas por cena, só dentro do talhão (vermelho, infravermelho, nuvem)",
      en: "read per scene, only inside the field (red, near-infrared, cloud)",
    },
    escalaTexto: { pt: "786 km", en: "786 km" },
  },
  biblioo: {
    linha: {
      pt: "Rede social de leitura no ar. Fiz contas de usuário, notificações, o assistente de IA e os testes de carga.",
      en: "A live social reading platform. I built accounts, notifications, the AI assistant and the load tests.",
    },
    resultado: { pt: "71", en: "71" },
    resultadoSub: { pt: "testes de carga em k6 (carga, pico e estresse)", en: "k6 load tests (load, spike and stress)" },
    escalaTexto: { pt: "10 ms", en: "10 ms" },
  },
  "llm-bench": {
    linha: {
      pt: "Ambiente controlado para comparar assistentes de IA construindo a mesma aplicação do zero, com correção automática.",
      en: "A controlled setup comparing AI coding assistants building the same app from scratch, graded automatically.",
    },
    resultado: { pt: "35", en: "35" },
    resultadoSub: { pt: "verificações automáticas por entrega", en: "automated checks per submission" },
    escalaTexto: { pt: "sem escala", en: "not to scale" },
  },
  enki: {
    linha: {
      pt: "App de foco nativo para Mac e Linux, em Rust, com tarefas, controle da música e retrospectiva das sessões.",
      en: "A native focus app for Mac and Linux, in Rust, with tasks, music controls and session retrospectives.",
    },
    resultado: { pt: "Rust", en: "Rust" },
    resultadoSub: { pt: "nativo e open source (MIT)", en: "native and open source (MIT)" },
    escalaTexto: { pt: "sem escala", en: "not to scale" },
  },
};

const DESTAQUE = "hortifruti-santa-luzia";

const t = (x: Texto, pt: boolean) => (pt ? x.pt : x.en);

function ordenar(lista: Projeto[], lente: Lente): Projeto[] {
  const ordem = ORDEM_ESCALAS[lente];
  return [...lista].sort((a, b) => {
    const ia = ordem.indexOf(a.escala);
    const ib = ordem.indexOf(b.escala);
    if (ia !== ib) return ia - ib;
    return Number(a.codigo) - Number(b.codigo);
  });
}

function LinhaFolha({ projeto: p, idioma }: { projeto: Projeto; idioma: Idioma }) {
  const pt = idioma === "pt";
  const r = RESUMO[p.slug];
  const href = caminhoDoCase(idioma, p.slug);
  return (
    <li
      id={`folha-${p.slug}`}
      data-escala={p.escala}
      className="marca-escala scroll-mt-24 border-b border-line-strong"
    >
      <Link
        href={href}
        className="group grid gap-x-8 gap-y-2 py-7 transition-colors hover:bg-veg/55 sm:grid-cols-[7.5rem_1fr] lg:grid-cols-[9rem_1fr_15rem_2rem] lg:items-baseline lg:px-3"
      >
        <span className="flex flex-col gap-3">
          <span
            className={`algarismo-escala leading-none ${
              METROS[p.escala] === undefined && p.escala !== "10ms"
                ? "text-xl sm:text-2xl"
                : "text-3xl sm:text-4xl"
            }`}
          >
            {r ? t(r.escalaTexto, pt) : p.escalaRotulo}
          </span>
          <Localizador escala={p.escala} local={p.local} idioma={idioma} />
        </span>
        <span className="min-w-0">
          <span className="block text-2xl font-semibold tracking-[-0.01em] text-ink group-hover:underline">
            {p.titulo}
          </span>
          <span className="mt-1.5 block max-w-[62ch] text-md leading-relaxed text-ink-2">
            {r ? t(r.linha, pt) : p.linha}
          </span>
        </span>
        {r && (
          <span className="sm:col-start-2 lg:col-start-auto">
            <span className="block text-2xl font-semibold text-ink tabular">{t(r.resultado, pt)}</span>
            <span className="block text-sm leading-snug text-ink-2">{t(r.resultadoSub, pt)}</span>
          </span>
        )}
        <ArrowRight
          className="hidden size-5 self-center text-ink-2 transition-transform group-hover:translate-x-1 group-hover:text-road lg:block"
          strokeWidth={1.8}
          aria-hidden
        />
      </Link>
    </li>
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

  const [lente, setLente] = useState<Lente>(lenteInicial);
  const [escalaAtiva, setEscalaAtiva] = useState<EscalaId | null>(null);

  const destaques = useMemo(() => projetos.filter((p) => p.destaque), [projetos]);
  const principal = destaques.find((p) => p.slug === DESTAQUE)!;
  const demais = useMemo(
    () => ordenar(destaques.filter((p) => p.slug !== DESTAQUE), lente),
    [destaques, lente],
  );

  const alterarLente = useCallback(
    (nova: Lente) => {
      setLente(nova);
      window.history.replaceState(null, "", `${caminhoDaHome(idioma)}${montarQuery(modoInicial, nova)}`);
    },
    [idioma, modoInicial],
  );

  // A paleta ⌘K ainda pode trocar a lente (só reordena as folhas).
  useEffect(() => {
    const onLente = (e: Event) => {
      const l = (e as CustomEvent<Lente>).detail;
      if (l) alterarLente(l);
    };
    window.addEventListener("fu:set-lente", onLente);
    return () => window.removeEventListener("fu:set-lente", onLente);
  }, [alterarLente]);

  const itemMapa = (p: Projeto): ItemMapa => ({
    slug: p.slug,
    nome: p.nomeCurto ?? p.titulo,
    escala: p.escala,
    escalaTexto: RESUMO[p.slug] ? t(RESUMO[p.slug].escalaTexto, pt) : "",
  });
  const itensBahia = destaques.filter((p) => p.local === "ba").map(itemMapa);
  const itensBH = destaques.filter((p) => p.local === "bh").map(itemMapa);

  const marcas: MarcaEscala[] = destaques
    .filter((p) => METROS[p.escala] !== undefined)
    .sort((a, b) => METROS[a.escala]! - METROS[b.escala]!)
    .map((p) => ({
      slug: p.slug,
      nome: p.nomeCurto ?? p.titulo,
      escala: p.escala,
      metros: METROS[p.escala]!,
      rotulo: t(RESUMO[p.slug].escalaTexto, pt),
    }));

  const fora: ForaDeEscala[] = destaques
    .filter((p) => METROS[p.escala] === undefined)
    .map((p) => ({
      slug: p.slug,
      nome: p.titulo,
      escala: p.escala,
      rotulo:
        p.escala === "10ms"
          ? pt
            ? "10 ms, tempo de resposta"
            : "10 ms, response time"
          : p.slug === "llm-bench"
            ? pt
              ? "sem escala, avaliação de IA"
              : "not to scale, AI evaluation"
            : pt
              ? "sem escala, ferramenta própria"
              : "not to scale, own tooling",
    }));

  const outroIdioma: Idioma = pt ? "en" : "pt";
  const destinoIdioma = `${caminhoDaHome(outroIdioma)}${montarQuery(modoInicial, lente)}`;
  const cvPrincipal = perfil.curriculos.find((c) => c.principal) ?? perfil.curriculos[0];
  const resumoPrincipal = RESUMO[DESTAQUE];

  const resultadosHortifruti = pt
    ? [
        { tarefa: "Conferir pagamentos contra o extrato", antes: "~4 h por semana", depois: "15 min" },
        { tarefa: "Emitir boletos", antes: "~2 h por dia", depois: "10 min" },
        { tarefa: "Agrupar cobranças", antes: "3 h por semana", depois: "5 min" },
      ]
    : [
        { tarefa: "Matching payments to bank statements", antes: "~4 h a week", depois: "15 min" },
        { tarefa: "Issuing payment slips", antes: "~2 h a day", depois: "10 min" },
        { tarefa: "Grouping charges", antes: "3 h a week", depois: "5 min" },
      ];

  return (
    <div className="min-h-screen" data-escala-ativa={escalaAtiva ?? undefined}>
      <BarraInstrumento idioma={idioma} destinoIdioma={destinoIdioma} />

      <main id="conteudo">
        {/* ---------- FOLHA PRINCIPAL: identidade sobre a carta ---------- */}
        <section aria-labelledby="titulo-nome" className="px-3 pt-5 sm:px-6 sm:pt-8">
          <div className="neatline mx-auto max-w-7xl bg-paper-hi">
            <div className="relative lg:min-h-[min(680px,calc(100svh-15rem))]">
              <div className="relative z-10 border-b border-line-strong bg-paper-hi p-6 sm:p-8 lg:absolute lg:top-8 lg:left-8 lg:max-w-[33rem] lg:border lg:border-ink lg:p-9">
                <h1
                  id="titulo-nome"
                  className="text-[clamp(3rem,7vw,5.5rem)] leading-[0.92] font-bold tracking-[-0.03em] text-ink"
                  style={{ fontStretch: "112%" }}
                >
                  Rafael Moura
                </h1>
                <p className="mt-4 text-xl leading-snug font-medium text-ink sm:text-[1.375rem]">
                  {pt
                    ? "Backend, integrações e IA aplicada, do processo manual ao sistema em produção."
                    : "Backend, integrations and applied AI, from a manual process to a system in production."}
                </p>
                <p className="mt-4 text-md leading-relaxed text-ink-2">
                  {pt ? (
                    <>
                      Estagiário de desenvolvimento Java na Business Tec e aluno do 6º período de Engenharia de
                      Software na PUC Minas. Procuro vagas de backend e de{" "}
                      <strong className="font-semibold text-ink">forward-deployed engineer</strong> (FDE), o
                      engenheiro que trabalha junto do cliente até o sistema funcionar. Cresci na Fazenda Moura, no
                      oeste da Bahia, e moro em Belo Horizonte.
                    </>
                  ) : (
                    <>
                      Java development intern at Business Tec and 6th-semester Software Engineering student at PUC
                      Minas. Looking for backend and{" "}
                      <strong className="font-semibold text-ink">forward-deployed engineer</strong> (FDE) roles:
                      the engineer who works alongside the client until the system works. I grew up on Fazenda
                      Moura in western Bahia and live in Belo Horizonte.
                    </>
                  )}
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    id="acao-curriculo"
                    href={cvPrincipal.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 border border-road bg-road px-4 py-2.5 text-[0.95rem] font-semibold text-white transition-colors hover:bg-ink hover:border-ink"
                  >
                    <FileText className="size-4" strokeWidth={1.8} aria-hidden />
                    <span>{pt ? "Currículo (PDF)" : "Résumé (PDF)"}</span>
                  </a>
                  <CopiarEmail
                    email={perfil.links.email}
                    rotulo={pt ? "Copiar e-mail" : "Copy email"}
                    rotuloCopiado={pt ? "E-mail copiado" : "Email copied"}
                    rotuloFalhou={perfil.links.email}
                    className="key-cap px-4 py-2.5 text-[0.95rem] font-semibold"
                  />
                </div>
                <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-[0.95rem] font-medium">
                  <a href={perfil.links.github} target="_blank" rel="noreferrer" className="text-hydro underline">
                    GitHub
                  </a>
                  <a href={perfil.links.linkedin} target="_blank" rel="noreferrer" className="text-hydro underline">
                    LinkedIn
                  </a>
                  <a href="#folhas" className="text-hydro underline">
                    {pt ? "Ver projetos" : "See projects"}
                  </a>
                </p>
              </div>

              <div className="relative h-[34rem] overflow-hidden sm:h-[38rem] lg:absolute lg:inset-0 lg:h-auto">
                <CartaTopografica
                  idioma={idioma}
                  itensBahia={itensBahia}
                  itensBH={itensBH}
                  onAtivar={setEscalaAtiva}
                />
              </div>
            </div>

            <div className="border-t border-ink px-5 pt-5 pb-6 sm:px-8">
              <EscalaObservacao idioma={idioma} marcas={marcas} fora={fora} onAtivar={setEscalaAtiva} />
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* ---------- TRABALHO ATUAL ---------- */}
          <section
            aria-labelledby="titulo-estagio"
            className="mt-20 grid gap-x-12 gap-y-4 border-t-2 border-ink pt-6 lg:grid-cols-[19rem_1fr]"
          >
            <div>
              <h2 id="titulo-estagio" className="text-2xl font-semibold tracking-[-0.01em] text-ink">
                {pt ? "Trabalho atual: Business Tec" : "Current role: Business Tec"}
              </h2>
              <p className="mt-1 text-md text-ink-2 tabular">
                {perfil.estagioAtual.papel} · {perfil.estagioAtual.periodo}
              </p>
            </div>
            <div className="max-w-[68ch]">
              <p className="text-lg leading-relaxed text-ink">{perfil.estagioAtual.resumo30s}</p>
              <p className="mt-3 max-w-[62ch] text-md leading-relaxed text-ink-2">{perfil.estagioAtual.detalhe3min}</p>
              <p className="mt-3 text-sm text-ink-2">{perfil.estagioAtual.stack.join(" · ")}</p>
            </div>
          </section>

          {/* ---------- FOLHAS ---------- */}
          <section id="folhas" aria-labelledby="titulo-folhas" className="mt-24 scroll-mt-20">
            <h2 id="titulo-folhas" className="text-4xl font-bold tracking-[-0.02em] text-ink sm:text-5xl" style={{ fontStretch: "108%" }}>
              {pt ? "Projetos, por escala" : "Projects, by scale"}
            </h2>
            <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-ink-2">
              {pt
                ? "Cada projeto está na escala em que o problema acontece: da folha de soja ao satélite em órbita. O primeiro é para um cliente real."
                : "Each project sits at the scale its problem lives in: from a soybean leaf to a satellite in orbit. The first one is for a real client."}
            </p>

            {/* Folha em destaque: o cliente real */}
            <article
              id={`folha-${principal.slug}`}
              data-escala={principal.escala}
              aria-labelledby="titulo-hortifruti"
              className="marca-escala mt-10 scroll-mt-24 border border-ink bg-paper-hi"
            >
              <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 p-6 sm:p-9">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-5">
                    <span className="algarismo-escala text-6xl leading-none sm:text-7xl">1 m</span>
                    <span className="text-sm text-ink-2">
                      {pt ? "o balcão de um cliente real" : "a real client's counter"}
                    </span>
                  </div>
                  <h3 id="titulo-hortifruti" className="mt-6 text-3xl font-bold tracking-[-0.02em] text-ink sm:text-4xl">
                    {principal.titulo}
                  </h3>
                  <p className="mt-3 max-w-[56ch] text-lg leading-relaxed text-ink-2">{t(resumoPrincipal.linha, pt)}</p>
                </div>
                <Localizador escala={principal.escala} local={principal.local} idioma={idioma} className="mb-1" />
              </div>
              <div className="grid border-t border-line-strong lg:grid-cols-[1fr_minmax(0,32rem)]">
                <div className="p-6 sm:p-9">
                  <table className="w-full max-w-xl border-collapse text-left tabular">
                    <caption className="sr-only">
                      {pt ? "Tempo das rotinas antes e depois do sistema" : "Routine time before and after the system"}
                    </caption>
                    <thead>
                      <tr className="border-b border-ink text-sm text-ink-2">
                        <th scope="col" className="py-2 pr-4 font-semibold">
                          {pt ? "Rotina" : "Routine"}
                        </th>
                        <th scope="col" className="py-2 pr-4 font-semibold">
                          {pt ? "Antes" : "Before"}
                        </th>
                        <th scope="col" className="py-2 font-semibold">
                          {pt ? "Depois" : "After"}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {resultadosHortifruti.map((r) => (
                        <tr key={r.tarefa} className="border-b border-line-strong">
                          <th scope="row" className="py-3 pr-4 text-md font-medium text-ink">
                            {r.tarefa}
                          </th>
                          <td className="py-3 pr-4 text-md whitespace-nowrap text-ink-2">{r.antes}</td>
                          <td className="py-3 text-xl font-bold whitespace-nowrap text-road">{r.depois}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <p className="mt-6 max-w-[60ch] text-md leading-relaxed text-ink-2">
                    <strong className="font-semibold text-ink">{pt ? "Meu papel: " : "My role: "}</strong>
                    {principal.papel}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <Link
                      href={caminhoDoCase(idioma, principal.slug)}
                      className="inline-flex items-center gap-2 border border-ink bg-ink px-4 py-2.5 text-[0.95rem] font-semibold text-paper-hi transition-colors hover:bg-road hover:border-road"
                    >
                      <span>{pt ? "Ler o estudo de caso" : "Read the case study"}</span>
                      <ArrowRight className="size-4" strokeWidth={1.8} aria-hidden />
                    </Link>
                    {principal.links.demo && (
                      <a
                        href={principal.links.demo}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[0.95rem] font-medium text-hydro underline"
                      >
                        <span>{pt ? "Ver o sistema no ar" : "See the live system"}</span>
                        <ExternalLink className="size-4" strokeWidth={1.7} aria-hidden />
                      </a>
                    )}
                  </div>
                </div>

                <figure className="flex flex-col border-t border-ink bg-paper lg:border-t-0 lg:border-l">
                  <div className="oled-screen min-h-[260px] flex-1 border-0">
                    <LabCompacto slug={principal.slug} idioma={idioma} />
                  </div>
                  <figcaption className="border-t border-line-strong px-5 py-3 text-sm leading-snug text-ink-2">
                    <span className="font-semibold text-ink">{pt ? "Figura 1. " : "Figure 1. "}</span>
                    {pt
                      ? "Extratos do Sicoob e do Banco do Brasil normalizados num formato único e conferidos contra os pagamentos. Simulação com dados fictícios."
                      : "Sicoob and Banco do Brasil statements normalised into one format and matched against payments. Simulation with made-up data."}
                  </figcaption>
                </figure>
              </div>
            </article>

            {/* Demais folhas, em ordem de escala */}
            <ol className="mt-6 border-t border-ink">
              {demais.map((p) => (
                <LinhaFolha key={p.slug} projeto={p} idioma={idioma} />
              ))}
            </ol>
          </section>

          {/* ---------- OUTRAS FOLHAS ---------- */}
          <section aria-labelledby="titulo-arquivo" className="mt-24">
            <h2 id="titulo-arquivo" className="text-2xl font-semibold tracking-[-0.01em] text-ink">
              {pt ? "Outros projetos e pesquisas" : "Other projects and research"}
            </h2>
            <ul className="mt-5 grid gap-x-10 border-t border-ink sm:grid-cols-2">
              {perfil.complementares.map((item) => {
                const conteudoItem = (
                  <>
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-lg font-semibold text-ink group-hover:underline">{item.nome}</span>
                      <span className="shrink-0 text-sm text-sepia">{item.categoria}</span>
                    </span>
                    <span className="mt-1 block text-md leading-relaxed text-ink-2">{item.descricao}</span>
                  </>
                );
                return (
                  <li key={item.nome} className="border-b border-line-strong">
                    {item.href && item.interno ? (
                      <Link href={item.href} className="group block py-5">
                        {conteudoItem}
                      </Link>
                    ) : item.href ? (
                      <a href={item.href} target="_blank" rel="noreferrer" className="group block py-5">
                        {conteudoItem}
                      </a>
                    ) : (
                      <div className="py-5">{conteudoItem}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {/* ---------- SOBRE ---------- */}
          <section
            id="sobre"
            aria-labelledby="titulo-sobre"
            className="mt-24 grid gap-x-16 gap-y-10 border-t-2 border-ink pt-8 lg:grid-cols-[1fr_22rem]"
          >
            <div>
              <h2 id="titulo-sobre" className="max-w-[22ch] text-3xl font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
                {perfil.sobreTitulo}
              </h2>
              <div className="mt-6 max-w-[60ch] space-y-4 text-lg leading-relaxed text-ink-2">
                {perfil.sobre.map((paragrafo) => (
                  <p key={paragrafo}>{paragrafo}</p>
                ))}
              </div>
              {perfil.reconhecimentos.map((rec) => (
                <p key={rec.titulo} className="mt-6 max-w-[66ch] text-md leading-relaxed text-ink-2">
                  <strong className="text-xl font-bold text-ink">
                    {rec.destaque} {rec.titulo}
                  </strong>{" "}
                  {rec.descricao}
                </p>
              ))}

              <h3 className="mt-10 text-lg font-semibold text-ink">
                {pt ? "Com o que eu trabalho" : "What I work with"}
              </h3>
              <dl className="mt-3 grid max-w-[66ch] gap-x-8 gap-y-3 sm:grid-cols-2">
                {perfil.techsPrincipais.map((grupo) => (
                  <div key={grupo.grupo}>
                    <dt className="text-sm font-semibold text-ink">{grupo.grupo}</dt>
                    <dd className="text-md leading-relaxed text-ink-2">{grupo.itens.join(", ")}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-ink">{pt ? "Trajetória" : "Timeline"}</h3>
              <ol className="mt-3 border-t border-ink">
                {perfil.experiencia.map((exp) => (
                  <li key={`${exp.local}-${exp.periodo}`} className="border-b border-line-strong py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-md font-semibold text-ink">{exp.local}</span>
                      <span className="shrink-0 text-sm text-ink-2 tabular">{exp.periodo}</span>
                    </div>
                    <p className="text-sm leading-snug text-ink-2">{exp.papel}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>
      </main>

      <Rodape idioma={idioma} destinoIdioma={destinoIdioma} />
    </div>
  );
}
