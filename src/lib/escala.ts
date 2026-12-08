import type { EscalaId } from "@/lib/estado";

/* Ordem da descida: da órbita ao código. Igual à do índice em /descida. */
const ORDEM: readonly EscalaId[] = ["786km", "12km", "1m", "10cm", "10ms", "0"];

export const porEscala = <T extends { escala: EscalaId }>(a: T, b: T) =>
  ORDEM.indexOf(a.escala) - ORDEM.indexOf(b.escala);

/** Projetos sem escala física (escala "0") ficam sem rótulo: o texto do case explica. */
export function rotuloEscala(p: { escala: EscalaId; escalaRotulo: string }): string | null {
  return p.escala === "0" ? null : p.escalaRotulo;
}
