"use client";

import { useEffect } from "react";

export function EasterEgg({ email }: { email: string }) {
  useEffect(() => {
    console.log(
      `%c FU-01 · FIELD UNIT\n █▀█ █▀█ █▀▀ █▀█ █\n █▀▄ █▀█ █▀  █▀█ ▀\n ▀ ▀ ▀ ▀ ▀   ▀ ▀ ▄\n\n%cme escreve → ${email}\ndica: aperte Ctrl+K / ⌘K e tente digitar "98.5" ou "legião"`,
      "font-family: monospace; color: #d9481e",
      "font-family: monospace",
    );
  }, [email]);

  return null;
}
