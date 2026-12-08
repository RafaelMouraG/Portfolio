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
  subsets: ["latin", "latin-ext"],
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
    <html lang={lang} className={`${archivo.variable} h-full antialiased`}>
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
