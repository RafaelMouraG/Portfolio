import type { Metadata } from "next";
import { Home } from "@/components/Home";
import { lerLente, lerModo } from "@/lib/estado";

export const metadata: Metadata = {
  alternates: {
    canonical: "/en",
    languages: { "pt-BR": "/", en: "/en" },
  },
};

export default async function HomeEn({ searchParams }: PageProps<"/en">) {
  const params = await searchParams;
  const modo = lerModo(params.modo);
  const lente = lerLente(params.lente ?? params.area);
  return <Home idioma="en" modoInicial={modo} lenteInicial={lente} />;
}
