import type { Metadata } from "next";
import { DescidaParallax } from "@/components/parallax/DescidaParallax";

export const metadata: Metadata = {
  title: "A descida em 4K Parallax",
  alternates: {
    canonical: "/parallax",
    languages: { "pt-BR": "/parallax", en: "/en/parallax" },
  },
};

export default function ParallaxPt() {
  return <DescidaParallax idioma="pt" />;
}
