import type { Metadata } from "next";
import { PaginaAgora } from "@/components/PaginaAgora";

export const metadata: Metadata = {
  title: "Now",
  description: "Active threads right now: Business Tec internship, research, and personal builds.",
  alternates: {
    canonical: "/en/now",
    languages: { "pt-BR": "/agora", en: "/en/now" },
  },
};

export default function NowPage() {
  return <PaginaAgora idioma="en" />;
}
