import type { Metadata } from "next";
import { PaginaColophon } from "@/components/PaginaColophon";

export const metadata: Metadata = {
  title: "Colophon & setup",
  description: "Como este portfólio foi construído, transparência sobre agentes, setup e música.",
  alternates: {
    canonical: "/colophon",
    languages: { "pt-BR": "/colophon", en: "/en/colophon" },
  },
};

export default function ColophonPagePt() {
  return <PaginaColophon idioma="pt" />;
}
