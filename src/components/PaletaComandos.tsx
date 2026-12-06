"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  FolderOpen,
  Globe,
  Mail,
  Search,
  SlidersHorizontal,
  SunMoon,
  Volume2,
  X,
} from "lucide-react";
import {
  caminhoAgora,
  caminhoColophon,
  caminhoDaHome,
  caminhoDoCase,
  conteudo,
  textos,
  type Idioma,
} from "@/lib/i18n";
import type { Lente, ModoLeitura } from "@/lib/estado";
import { definirSomAtivo, somAtivo, tocarClique } from "@/lib/som";
import { definirTema, lerTemaAtual } from "@/lib/tema";

type ItemComando = {
  id: string;
  grupo: "cases" | "arquivo" | "acoes";
  titulo: string;
  detalhe: string;
  busca: string;
  icone: "projeto" | "acao" | "tema" | "som" | "email" | "idioma";
  executar: () => void;
};

function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function abrirPaletaComandos(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("fu:abrir-paleta"));
}

function IconeItem({ tipo, ativo }: { tipo: ItemComando["icone"]; ativo: boolean }) {
  const cls = `size-4 shrink-0 ${ativo ? "text-accent" : "text-ink-3"}`;
  switch (tipo) {
    case "tema":
      return <SunMoon className={cls} strokeWidth={1.7} aria-hidden />;
    case "som":
      return <Volume2 className={cls} strokeWidth={1.7} aria-hidden />;
    case "email":
      return <Mail className={cls} strokeWidth={1.7} aria-hidden />;
    case "idioma":
      return <Globe className={cls} strokeWidth={1.7} aria-hidden />;
    case "acao":
      return <SlidersHorizontal className={cls} strokeWidth={1.7} aria-hidden />;
    default:
      return <FolderOpen className={cls} strokeWidth={1.7} aria-hidden />;
  }
}

export function PaletaComandos({ idioma }: { idioma: Idioma }) {
  const router = useRouter();
  const pathname = usePathname();
  const pt = idioma === "pt";
  const t = textos[idioma].paleta;
  const { perfil, projetos } = conteudo[idioma];

  const [aberto, setAberto] = useState(false);
  const [query, setQuery] = useState("");
  const [indiceAtivo, setIndiceAtivo] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const abrirLimpo = () => {
      setQuery("");
      setIndiceAtivo(0);
      setAberto(true);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        tocarClique("suave");
        setAberto((v) => {
          if (!v) {
            setQuery("");
            setIndiceAtivo(0);
          }
          return !v;
        });
      } else if (e.key === "Escape" && aberto) {
        setAberto(false);
      }
    };
    const onAbrir = () => {
      tocarClique("suave");
      abrirLimpo();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("fu:abrir-paleta", onAbrir);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("fu:abrir-paleta", onAbrir);
    };
  }, [aberto]);

  useEffect(() => {
    if (!aberto) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 10);
    return () => window.clearTimeout(id);
  }, [aberto]);

  const naHome = pathname === "/" || pathname === "/en";

  const aplicarModo = (modo: ModoLeitura) => {
    setAberto(false);
    tocarClique("forte");
    if (naHome) {
      window.dispatchEvent(new CustomEvent<ModoLeitura>("fu:set-modo", { detail: modo }));
    } else {
      router.push(`${caminhoDaHome(idioma)}${modo === "30s" ? "" : `?modo=${modo}`}`);
    }
  };

  const aplicarLente = (lente: Lente) => {
    setAberto(false);
    tocarClique("forte");
    if (naHome) {
      window.dispatchEvent(new CustomEvent<Lente>("fu:set-lente", { detail: lente }));
    } else {
      router.push(`${caminhoDaHome(idioma)}${lente === "fde" ? "" : `?lente=${lente}`}`);
    }
  };

  const itens: ItemComando[] = useMemo(() => {
    const principais: ItemComando[] = projetos
      .filter((p) => p.destaque)
      .map((p) => ({
        id: `case-${p.slug}`,
        grupo: "cases",
        titulo: p.titulo,
        detalhe: p.status,
        icone: "projeto",
        busca: normalizar(`${p.titulo} ${p.slug} ${p.escalaRotulo} ${p.stack.join(" ")} ${p.linha}`),
        executar: () => {
          setAberto(false);
          tocarClique("forte");
          router.push(caminhoDoCase(idioma, p.slug));
        },
      }));

    const arquivo: ItemComando[] = projetos
      .filter((p) => !p.destaque)
      .map((p) => ({
        id: `arq-${p.slug}`,
        grupo: "arquivo",
        titulo: p.titulo,
        detalhe: pt ? "Arquivo" : "Archive",
        icone: "projeto",
        busca: normalizar(`${p.titulo} ${p.slug} ${p.stack.join(" ")}`),
        executar: () => {
          setAberto(false);
          tocarClique("forte");
          router.push(caminhoDoCase(idioma, p.slug));
        },
      }));

    const outroIdioma: Idioma = pt ? "en" : "pt";

    const acoes: ItemComando[] = [
      {
        id: "modo-30s",
        grupo: "acoes",
        titulo: pt ? "Leitura: Resumo" : "Depth: Brief",
        detalhe: pt ? "rápido" : "quick",
        icone: "acao",
        busca: normalizar("30s resumo brief leitura"),
        executar: () => aplicarModo("30s"),
      },
      {
        id: "modo-3min",
        grupo: "acoes",
        titulo: pt ? "Leitura: Detalhes" : "Depth: Details",
        detalhe: pt ? "médio" : "medium",
        icone: "acao",
        busca: normalizar("3min detalhes tecnico details"),
        executar: () => aplicarModo("3min"),
      },
      {
        id: "modo-lossless",
        grupo: "acoes",
        titulo: pt ? "Leitura: Completo" : "Depth: Full",
        detalhe: pt ? "tudo" : "all",
        icone: "acao",
        busca: normalizar("lossless completo full tudo"),
        executar: () => aplicarModo("lossless"),
      },
      {
        id: "lente-fde",
        grupo: "acoes",
        titulo: pt ? "Ordenar por produtos e clientes" : "Sort by products & clients",
        detalhe: "FDE",
        icone: "acao",
        busca: normalizar("fde lente ordem produto cliente backend"),
        executar: () => aplicarLente("fde"),
      },
      {
        id: "lente-dados",
        grupo: "acoes",
        titulo: pt ? "Ordenar por dados e IA" : "Sort by data & AI",
        detalhe: pt ? "Dados" : "Data",
        icone: "acao",
        busca: normalizar("dados data ia ml lente ordem agro"),
        executar: () => aplicarLente("dados"),
      },
      {
        id: "ir-agora",
        grupo: "acoes",
        titulo: pt ? "O que estou fazendo agora" : "What I'm doing now",
        detalhe: pt ? "Agora" : "Now",
        icone: "acao",
        busca: normalizar("agora now status"),
        executar: () => {
          setAberto(false);
          tocarClique("forte");
          router.push(caminhoAgora(idioma));
        },
      },
      {
        id: "ir-colophon",
        grupo: "acoes",
        titulo: pt ? "Setup, áudio e como fiz o site" : "Setup, audio & how this site was built",
        detalhe: "Setup",
        icone: "acao",
        busca: normalizar("colophon setup larpmachine fiio dac musica enki orca"),
        executar: () => {
          setAberto(false);
          tocarClique("forte");
          router.push(caminhoColophon(idioma));
        },
      },
      {
        id: "tema",
        grupo: "acoes",
        titulo: pt ? "Alternar tema claro / escuro" : "Toggle light / dark theme",
        detalhe: pt ? "Tema" : "Theme",
        icone: "tema",
        busca: normalizar("tema theme dark light day night escuro claro"),
        executar: () => {
          definirTema(lerTemaAtual() === "day" ? "night" : "day");
          tocarClique("forte");
          setAberto(false);
        },
      },
      {
        id: "som",
        grupo: "acoes",
        titulo: pt ? "Ligar / desligar sons de clique" : "Toggle click sounds",
        detalhe: pt ? "Som" : "Sound",
        icone: "som",
        busca: normalizar("som audio click clique mute"),
        executar: () => {
          definirSomAtivo(!somAtivo());
          setAberto(false);
        },
      },
      {
        id: "email",
        grupo: "acoes",
        titulo: pt ? "Copiar e-mail de contato" : "Copy contact email",
        detalhe: perfil.links.email,
        icone: "email",
        busca: normalizar("email contato mail copiar"),
        executar: () => {
          void navigator.clipboard?.writeText(perfil.links.email);
          tocarClique("forte");
          setAberto(false);
        },
      },
      {
        id: "idioma",
        grupo: "acoes",
        titulo: t.acoes.trocarIdioma,
        detalhe: outroIdioma.toUpperCase(),
        icone: "idioma",
        busca: normalizar("en pt english portugues idioma language"),
        executar: () => {
          setAberto(false);
          tocarClique("forte");
          router.push(caminhoDaHome(outroIdioma));
        },
      },
    ];

    return [...principais, ...arquivo, ...acoes];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idioma, naHome, perfil.links.email, projetos, pt, router, t]);

  const q = normalizar(query);
  const ehLegiao =
    q.includes("legiao") ||
    q.includes("renato russo") ||
    q.includes("faroeste") ||
    q.includes("eduardo e monica") ||
    q.includes("pais e filhos");
  const eh985 = q === "98.5" || q === "98,5" || q === "98.5%" || q === "98,5%" || q === "985";

  const filtrados = useMemo(() => {
    if (!q) return itens;
    return itens.filter((i) => i.busca.includes(q));
  }, [itens, q]);

  if (!aberto) return null;

  const abrirAtlasExperimento = () => {
    setAberto(false);
    tocarClique("forte");
    router.push(`${caminhoDoCase(idioma, "atlasleaf")}#experimento`);
  };

  const grupos: Array<"cases" | "arquivo" | "acoes"> = ["cases", "arquivo", "acoes"];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink/35 px-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setAberto(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.placeholder}
        className="plate w-full max-w-xl overflow-hidden rounded-2xl shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Search className="size-4 shrink-0 text-ink-3" strokeWidth={1.8} aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndiceAtivo(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setIndiceAtivo((i) => (filtrados.length ? (i + 1) % filtrados.length : 0));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setIndiceAtivo((i) =>
                  filtrados.length ? (i - 1 + filtrados.length) % filtrados.length : 0,
                );
              } else if (e.key === "Enter") {
                if (eh985) {
                  e.preventDefault();
                  abrirAtlasExperimento();
                  return;
                }
                if (ehLegiao) {
                  e.preventDefault();
                  tocarClique("alerta");
                  return;
                }
                const item = filtrados[indiceAtivo];
                if (item) {
                  e.preventDefault();
                  item.executar();
                }
              }
            }}
            placeholder={
              pt ? "Buscar projeto ou ação…" : "Search a project or action…"
            }
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-3 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setAberto(false)}
            aria-label={pt ? "Fechar busca" : "Close search"}
            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-3 hover:bg-recess hover:text-ink"
          >
            <X className="size-4" strokeWidth={1.75} aria-hidden />
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2">
          {ehLegiao && (
            <div className="m-2 rounded-xl border border-accent/40 bg-accent-soft p-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                <Ban className="size-4" strokeWidth={1.8} aria-hidden />
                {t.easterLegiao.codigo}
              </div>
              <p className="mt-1 text-sm text-ink">{t.easterLegiao.msg}</p>
              <p className="mt-1 text-xs text-ink-2">{t.easterLegiao.dica}</p>
            </div>
          )}

          {eh985 && (
            <button
              type="button"
              onClick={abrirAtlasExperimento}
              className="m-2 block w-[calc(100%-1rem)] cursor-pointer rounded-xl border border-accent/45 bg-accent-soft p-4 text-left transition-colors hover:border-accent"
            >
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                <AlertTriangle className="size-4" strokeWidth={1.8} aria-hidden />
                {t.easter985.codigo}
              </div>
              <p className="mt-1 text-sm text-ink">{t.easter985.msg}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-accent">
                <span>{pt ? "Ver calibrador do AtlasLeaf" : "Open AtlasLeaf calibrator"}</span>
                <ArrowRight className="size-3.5" strokeWidth={1.8} aria-hidden />
              </p>
            </button>
          )}

          {!ehLegiao && !eh985 && filtrados.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-ink-3">
              {pt ? "Nenhum resultado encontrado." : "No results found."}
            </p>
          )}

          {grupos.map((grupo) => {
            const lista = filtrados.filter((i) => i.grupo === grupo);
            if (!lista.length) return null;
            return (
              <div key={grupo} className="mb-2 last:mb-0">
                <div className="px-3 pb-1 pt-2 text-xs font-medium text-ink-3">
                  {t.grupos[grupo]}
                </div>
                {lista.map((item) => {
                  const idxGlobal = filtrados.indexOf(item);
                  const ativo = idxGlobal === indiceAtivo;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setIndiceAtivo(idxGlobal)}
                      onClick={item.executar}
                      className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                        ativo ? "bg-recess text-ink" : "text-ink-2 hover:bg-recess/60"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <IconeItem tipo={item.icone} ativo={ativo} />
                        <span className="truncate font-medium">{item.titulo}</span>
                      </span>
                      <span className="shrink-0 text-xs text-ink-3">
                        {item.detalhe}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
