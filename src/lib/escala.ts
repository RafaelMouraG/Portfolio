import type { EscalaId } from "@/lib/estado";

/** Projetos sem escala física (escala "0") ficam sem rótulo: o texto do case explica. */
export function rotuloEscala(p: { escala: EscalaId; escalaRotulo: string }): string | null {
  return p.escala === "0" ? null : p.escalaRotulo;
}
