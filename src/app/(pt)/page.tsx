import type { Metadata } from "next";
import { Descida } from "@/components/descida/Descida";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    languages: { "pt-BR": "/", en: "/en" },
  },
};

/* A home é a descida da órbita à folha (DESIGN.md "A descida"). */
export default function HomePt() {
  return <Descida idioma="pt" />;
}
