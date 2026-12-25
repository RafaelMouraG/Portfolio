import type { ReactNode } from "react";
import { Archivo } from "next/font/google";
import "@/app/globals.css";
import { perfil } from "@/content/perfil";
import { textos, type Idioma } from "@/lib/i18n";
import { EasterEgg } from "./EasterEgg";
import { PaletaComandos } from "./PaletaComandos";

/* Uma família só, com eixo de largura: letreiro de carta (caixa-alta larga),
 * texto corrido (largura normal) e algarismos tabulares nas escalas. */
const archivo = Archivo({
  variable: "--font-archivo",
  /* O que é pré-carregado. O latin-ext não entra: o português não usa essas letras, e
   * em conexão lenta ele atrasava a abertura (baixa sozinho se um dia for preciso). */
  subsets: ["latin"],
  axes: ["wdth"],
  style: ["normal", "italic"],
});

export function Documento({
  lang,
  idioma,
  children,
}: {
  lang: "pt-BR" | "en";
  idioma: Idioma;
  children: ReactNode;
}) {
  return (
    /* data-scroll-behavior: ao trocar de página, o Next pula direto para o topo (ou para
     * onde o visitante estava, ao voltar) em vez de animar a rolagem suave do CSS. */
    <html lang={lang} data-scroll-behavior="smooth" className={`${archivo.variable} h-full antialiased`}>
      <body className="min-h-full">
        <a href="#conteudo" className="skip-link">
          {textos[idioma].skip}
        </a>
        <EasterEgg email={perfil.links.email} />
        <PaletaComandos idioma={idioma} />
        {children}
      </body>
    </html>
  );
}
