import type { Metadata } from "next";
import { DescidaParallax } from "@/components/parallax/DescidaParallax";

export const metadata: Metadata = {
  title: "The Descent in 4K Parallax",
  alternates: {
    canonical: "/en/parallax",
    languages: { "pt-BR": "/parallax", en: "/en/parallax" },
  },
};

export default function ParallaxEn() {
  return <DescidaParallax idioma="en" />;
}
