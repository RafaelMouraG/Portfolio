import type { Metadata } from "next";
import { Descida } from "@/components/descida/Descida";

export const metadata: Metadata = {
  alternates: {
    canonical: "/en",
    languages: { "pt-BR": "/", en: "/en" },
  },
};

/* The home is the descent from orbit to leaf (DESIGN.md "A descida"). */
export default function HomeEn() {
  return <Descida idioma="en" />;
}
