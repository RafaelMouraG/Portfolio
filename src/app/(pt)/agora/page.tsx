import type { Metadata } from "next";
import { PaginaAgora } from "@/components/PaginaAgora";

export const metadata: Metadata = {
  title: "Agora",
  description: "O que está rodando agora: estágio na Business Tec, pesquisa e projetos ativos.",
  alternates: {
    canonical: "/agora",
    languages: { "pt-BR": "/agora", en: "/en/now" },
  },
};

export default function AgoraPage() {
  return <PaginaAgora idioma="pt" />;
}
