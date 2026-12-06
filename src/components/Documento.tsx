import type { ReactNode } from "react";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import "@/app/globals.css";
import { perfil } from "@/content/perfil";
import { textos, type Idioma } from "@/lib/i18n";
import { EasterEgg } from "./EasterEgg";
import { PaletaComandos } from "./PaletaComandos";

const funnelDisplay = Funnel_Display({
  variable: "--font-funnel-display",
  subsets: ["latin"],
});

const funnelSans = Funnel_Sans({
  variable: "--font-funnel-sans",
  subsets: ["latin"],
});

const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem('fu:tema');if(t==='night'){document.documentElement.dataset.theme='night';}}catch(e){}})();`;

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
    <html
      lang={lang}
      data-theme="day"
      suppressHydrationWarning
      className={`${funnelDisplay.variable} ${funnelSans.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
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
