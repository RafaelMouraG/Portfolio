import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { caminhoAgora, caminhoDaHome, conteudo, textos, type Idioma } from "@/lib/i18n";
import { BarraInstrumento } from "./BarraInstrumento";
import { Rodape } from "./Rodape";

/** Caderneta de campo: o que está ativo agora, datado, sem cartões. */
export function PaginaAgora({ idioma }: { idioma: Idioma }) {
  const { perfil } = conteudo[idioma];
  const t = textos[idioma].agora;
  const pt = idioma === "pt";
  const outroIdioma: Idioma = pt ? "en" : "pt";

  return (
    <div className="min-h-screen">
      <BarraInstrumento idioma={idioma} destinoIdioma={caminhoAgora(outroIdioma)} atual="agora" />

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
          <p className="mt-3 text-md font-semibold text-sepia">
            {t.atualizado} {perfil.agora.atualizadoEm}
          </p>
          <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-ink-2">{perfil.agora.abertura}</p>
        </header>

        <ol className="mt-12 border-t-2 border-ink">
          {perfil.agora.entradas.map((entrada) => (
            <li
              key={entrada.titulo}
              className="grid gap-x-10 gap-y-2 border-b border-line-strong py-7 sm:grid-cols-[11rem_1fr]"
            >
              <p className="text-md font-semibold text-ink">{entrada.frente}</p>
              <div>
                <h2 className="text-2xl font-semibold tracking-[-0.01em] text-ink">{entrada.titulo}</h2>
                <p className="mt-2 max-w-[66ch] text-lg leading-relaxed text-ink-2">{entrada.detalhe}</p>
              </div>
            </li>
          ))}
          <li className="grid gap-x-10 gap-y-2 py-7 sm:grid-cols-[11rem_1fr]">
            <p className="text-md font-semibold text-ink">{t.fora}</p>
            <p className="max-w-[66ch] text-lg leading-relaxed text-ink-2">{perfil.agora.foraDoCodigo}</p>
          </li>
        </ol>
      </main>

      <Rodape idioma={idioma} destinoIdioma={caminhoAgora(outroIdioma)} compacto />
    </div>
  );
}
