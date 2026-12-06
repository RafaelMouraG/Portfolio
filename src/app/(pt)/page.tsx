import type { Metadata } from "next";
import { Home } from "@/components/Home";
import { lerLente, lerModo } from "@/lib/estado";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    languages: { "pt-BR": "/", en: "/en" },
  },
};

export default async function HomePt({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const modo = lerModo(params.modo);
  // Mantém compatibilidade com links antigos (?area=dados).
  const lente = lerLente(params.lente ?? params.area);
  return <Home idioma="pt" modoInicial={modo} lenteInicial={lente} />;
}
