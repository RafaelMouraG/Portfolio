"use client";

import { abrirPaletaComandos } from "../PaletaComandos";

/* Abre a paleta ⌘K a partir de um componente de servidor. */
export function BotaoBusca({ rotulo, className }: { rotulo: string; className?: string }) {
  return (
    <button type="button" onClick={abrirPaletaComandos} className={className}>
      {rotulo}
    </button>
  );
}
