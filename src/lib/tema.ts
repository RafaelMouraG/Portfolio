"use client";

export type Tema = "day" | "night";

const CHAVE = "fu:tema";
const EVENTO = "fu:tema-alterado";

export function lerTemaAtual(): Tema {
  if (typeof document === "undefined") return "day";
  return document.documentElement.dataset.theme === "night" ? "night" : "day";
}

export function definirTema(tema: Tema): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = tema;
  try {
    window.localStorage.setItem(CHAVE, tema);
  } catch {
    // ignore storage failures
  }
  window.dispatchEvent(new CustomEvent<Tema>(EVENTO, { detail: tema }));
}

export function assinarTema(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENTO, cb);
  return () => window.removeEventListener(EVENTO, cb);
}
