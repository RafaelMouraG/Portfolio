import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { caminhoColophon, caminhoDaHome, caminhoDoCase, conteudo, textos, type Idioma } from "@/lib/i18n";
import { BarraInstrumento } from "./BarraInstrumento";
import { Rodape } from "./Rodape";

function Bloco({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-12 gap-y-3 border-t border-ink pt-5 lg:grid-cols-[14rem_1fr]">
      <h2 className="text-xl font-semibold tracking-[-0.01em] text-ink">{titulo}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function PaginaColophon({ idioma }: { idioma: Idioma }) {
  const { perfil } = conteudo[idioma];
  const t = textos[idioma].colophon;
  const pt = idioma === "pt";
  const outroIdioma: Idioma = pt ? "en" : "pt";

  return (
    <div className="min-h-screen">
      <BarraInstrumento idioma={idioma} destinoIdioma={caminhoColophon(outroIdioma)} atual="colophon" />

      <main id="conteudo" className="mx-auto max-w-5xl px-4 pt-8 sm:px-6">
        <Link
          href={caminhoDaHome(idioma)}
          className="inline-flex items-center gap-1.5 text-[0.95rem] font-medium text-hydro underline"
        >
          <ArrowLeft className="size-4" strokeWidth={1.8} aria-hidden />
          <span>{pt ? "Início" : "Home"}</span>
        </Link>

        <header className="mt-8">
          <h1 className="text-[clamp(2.75rem,7vw,5rem)] leading-none font-bold tracking-[-0.03em] text-ink" style={{ fontStretch: "112%" }}>
            {t.titulo}
          </h1>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-ink-2">{perfil.colophon.abertura}</p>
        </header>

        <div className="mt-12 space-y-12">
          <Bloco titulo={t.arquitetura}>
            <dl className="divide-y divide-line-strong">
              {perfil.colophon.arquitetura.map((row) => (
                <div key={row.item} className="grid gap-1 py-3 first:pt-0 sm:grid-cols-[9rem_1fr] sm:gap-6">
                  <dt className="text-md font-semibold text-ink">{row.item}</dt>
                  <dd className="text-md leading-relaxed text-ink-2">{row.detalhe}</dd>
                </div>
              ))}
            </dl>
          </Bloco>

          <Bloco titulo={perfil.colophon.agentesTitulo}>
            <p className="max-w-[66ch] text-lg leading-relaxed text-ink-2">{perfil.colophon.agentesTexto}</p>
          </Bloco>

          <Bloco titulo={t.enkiTitulo}>
            <div className="border-2 border-dashed border-ink-3 bg-paper-hi px-5 py-5">
              <p className="text-md font-semibold text-ink">{t.enkiStatus}</p>
              <p className="mt-1 max-w-[62ch] text-md leading-relaxed text-ink-2">{perfil.colophon.enkiNota}</p>
            </div>
            <Link href={caminhoDoCase(idioma, "enki")} className="mt-3 inline-block text-md font-medium text-hydro underline">
              {pt ? "Sobre o Enki (Rust e GPUI)" : "About Enki (Rust and GPUI)"}
            </Link>
          </Bloco>

          <Bloco titulo={t.setupTitulo}>
            <dl className="divide-y divide-line-strong">
              {perfil.colophon.setup.map((item) => (
                <div key={item.nome} className="grid gap-1 py-3 first:pt-0 sm:grid-cols-[9rem_1fr] sm:gap-6">
                  <dt className="text-md font-semibold text-ink">{item.nome}</dt>
                  <dd className="text-md leading-relaxed text-ink-2">
                    {item.papel}. <span className="text-ink">{item.spec}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Bloco>

          <Bloco titulo={t.bandasTitulo}>
            <p className="text-lg leading-relaxed text-ink-2">{perfil.colophon.bandas.join(", ")}.</p>
          </Bloco>
        </div>
      </main>

      <Rodape idioma={idioma} destinoIdioma={caminhoColophon(outroIdioma)} compacto />
    </div>
  );
}
