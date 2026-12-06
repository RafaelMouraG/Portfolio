import type { Metadata } from "next";
import { PaginaColophon } from "@/components/PaginaColophon";

export const metadata: Metadata = {
  title: "Colophon & setup",
  description: "How this site was built, agent transparency, hardware setup, and audio chain.",
  alternates: {
    canonical: "/en/colophon",
    languages: { "pt-BR": "/colophon", en: "/en/colophon" },
  },
};

export default function ColophonPageEn() {
  return <PaginaColophon idioma="en" />;
}
