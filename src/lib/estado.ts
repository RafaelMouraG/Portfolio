export type ModoLeitura = "30s" | "3min" | "lossless";
export type Lente = "fde" | "dados";
export type EscalaId = "1m" | "12km" | "10ms" | "10cm" | "786km" | "0";
export type LocalOrigem = "bh" | "ba";

export const MODOS: readonly ModoLeitura[] = ["30s", "3min", "lossless"] as const;
export const LENTES: readonly Lente[] = ["fde", "dados"] as const;

export const ORDEM_ESCALAS: Record<Lente, readonly EscalaId[]> = {
  // FDE-first: começa no balcão/cliente real e sobe até a órbita e meta/craft.
  fde: ["1m", "12km", "10ms", "10cm", "786km", "0"],
  // Lente Dados/IA: começa na visão computacional, satélite e evals de agentes.
  dados: ["10cm", "786km", "0", "10ms", "12km", "1m"],
};

export const COORDENADAS: Record<
  LocalOrigem,
  { codigo: string; coords: string; nomePt: string; nomeEn: string }
> = {
  bh: {
    codigo: "BH",
    coords: "19.93°S · 43.93°W",
    nomePt: "Belo Horizonte, MG",
    nomeEn: "Belo Horizonte, BR",
  },
  ba: {
    codigo: "BA",
    coords: "12.10°S · 45.79°W",
    nomePt: "Oeste da Bahia",
    nomeEn: "Western Bahia, BR",
  },
};

export function lerModo(raw: string | string[] | undefined): ModoLeitura {
  const valor = Array.isArray(raw) ? raw[0] : raw;
  if (valor === "3min" || valor === "lossless" || valor === "30s") return valor;
  return "30s";
}

export function lerLente(raw: string | string[] | undefined): Lente {
  const valor = Array.isArray(raw) ? raw[0] : raw;
  if (valor === "dados" || valor === "data") return "dados";
  return "fde";
}

export function montarQuery(modo: ModoLeitura, lente: Lente): string {
  const params = new URLSearchParams();
  if (modo !== "30s") params.set("modo", modo);
  if (lente !== "fde") params.set("lente", lente);
  const str = params.toString();
  return str ? `?${str}` : "";
}
