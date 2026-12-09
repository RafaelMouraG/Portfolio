export type ModoLeitura = "30s" | "3min" | "lossless";
export type Lente = "fde" | "dados";
export type EscalaId = "1m" | "12km" | "10ms" | "10cm" | "786km" | "0";
export type LocalOrigem = "bh" | "ba";

export const MODOS: readonly ModoLeitura[] = ["30s", "3min", "lossless"] as const;
export const LENTES: readonly Lente[] = ["fde", "dados"] as const;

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
