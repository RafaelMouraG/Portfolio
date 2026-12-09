"use client";

/*
 * Motor de micro-sons táteis (desligado por padrão), sintetizado via Web Audio
 * API — zero arquivos de áudio externos. Lembra encoders rotativos e chaves
 * físicas de um OP-1 Field / rádio Braun.
 */
const CHAVE_STORAGE = "fu:som-tatil";
const EVENTO_SOM = "fu:som-alterado";

let ctxCompartilhado: AudioContext | null = null;

function contextoAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctxCompartilhado) {
    ctxCompartilhado = new AudioCtx();
  }
  if (ctxCompartilhado.state === "suspended") {
    void ctxCompartilhado.resume();
  }
  return ctxCompartilhado;
}

export function somAtivo(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(CHAVE_STORAGE) === "1";
  } catch {
    return false;
  }
}

export function definirSomAtivo(ativo: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHAVE_STORAGE, ativo ? "1" : "0");
  } catch {
    // ignore storage failures
  }
  window.dispatchEvent(new CustomEvent<boolean>(EVENTO_SOM, { detail: ativo }));
  if (ativo) {
    tocarClique("ok", true);
  }
}

export function assinarEstadoSom(cb: (ativo: boolean) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (event: Event) => {
    const custom = event as CustomEvent<boolean>;
    cb(Boolean(custom.detail));
  };
  window.addEventListener(EVENTO_SOM, handler);
  return () => window.removeEventListener(EVENTO_SOM, handler);
}

export type TipoSom = "suave" | "forte" | "tick" | "ok" | "alerta";

export function tocarClique(tipo: TipoSom = "suave", forcar = false): void {
  if (!forcar && !somAtivo()) return;
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  const ctx = contextoAudio();
  if (!ctx) return;

  const agora = ctx.currentTime;

  if (tipo === "ok") {
    // Dois pulsos curtos de confirmação estilo sintetizador FM leve
    [520, 780].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t0 = agora + i * 0.042;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.028, t0 + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.08);
    });
    return;
  }

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  const perfis: Record<Exclude<TipoSom, "ok">, { f0: number; f1: number; d: number; g: number; wave: OscillatorType }> = {
    tick: { f0: 1750, f1: 820, d: 0.01, g: 0.016, wave: "triangle" },
    suave: { f0: 1080, f1: 360, d: 0.02, g: 0.026, wave: "triangle" },
    forte: { f0: 1380, f1: 240, d: 0.028, g: 0.044, wave: "triangle" },
    alerta: { f0: 360, f1: 155, d: 0.07, g: 0.04, wave: "sawtooth" },
  };
  const p = perfis[tipo];

  osc.type = p.wave;
  osc.frequency.setValueAtTime(p.f0, agora);
  osc.frequency.exponentialRampToValueAtTime(p.f1, agora + p.d);

  gain.gain.setValueAtTime(0.0001, agora);
  gain.gain.linearRampToValueAtTime(p.g, agora + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, agora + p.d);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(agora);
  osc.stop(agora + p.d + 0.008);
}
