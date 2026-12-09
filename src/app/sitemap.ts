import type { MetadataRoute } from "next";
import { projetos } from "@/content/projetos";
import { SITE_URL } from "@/lib/site";

function idiomas(caminhoPt: string, caminhoEn: string) {
  return {
    languages: {
      "pt-BR": `${SITE_URL}${caminhoPt}`,
      en: `${SITE_URL}${caminhoEn}`,
    },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, priority: 1, alternates: idiomas("", "/en") },
    { url: `${SITE_URL}/en`, priority: 1, alternates: idiomas("", "/en") },
    { url: `${SITE_URL}/agora`, priority: 0.7, alternates: idiomas("/agora", "/en/now") },
    { url: `${SITE_URL}/en/now`, priority: 0.7, alternates: idiomas("/agora", "/en/now") },
    { url: `${SITE_URL}/colophon`, priority: 0.5, alternates: idiomas("/colophon", "/en/colophon") },
    { url: `${SITE_URL}/en/colophon`, priority: 0.5, alternates: idiomas("/colophon", "/en/colophon") },
    ...projetos.flatMap(({ slug, destaque }) => [
      {
        url: `${SITE_URL}/projetos/${slug}`,
        priority: destaque ? 0.85 : 0.6,
        alternates: idiomas(`/projetos/${slug}`, `/en/projects/${slug}`),
      },
      {
        url: `${SITE_URL}/en/projects/${slug}`,
        priority: destaque ? 0.85 : 0.6,
        alternates: idiomas(`/projetos/${slug}`, `/en/projects/${slug}`),
      },
    ]),
  ];
}
