import type { Metadata } from "next";
import { Descida } from "@/components/descida/Descida";

/* Protótipo da home como descida da órbita à folha. Fora do índice até virar a home. */
export const metadata: Metadata = {
  title: "Descida (protótipo)",
  robots: { index: false, follow: false },
};

export default function DescidaPt() {
  return <Descida />;
}
