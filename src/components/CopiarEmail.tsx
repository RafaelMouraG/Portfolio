"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { tocarClique } from "@/lib/som";

export function CopiarEmail({
  email,
  rotulo,
  rotuloCopiado,
  className = "",
}: {
  email: string;
  rotulo: string;
  rotuloCopiado: string;
  className?: string;
}) {
  const [copiado, setCopiado] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function copiar() {
    tocarClique("forte");
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const area = document.createElement("textarea");
      area.value = email;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopiado(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className={`inline-flex cursor-pointer items-center gap-2 transition-colors ${className}`}
      aria-live="polite"
    >
      {copiado ? (
        <Check className="size-3.5 text-ok" strokeWidth={2} aria-hidden />
      ) : (
        <Copy className="size-3.5 opacity-70" strokeWidth={1.7} aria-hidden />
      )}
      <span>{copiado ? rotuloCopiado : rotulo}</span>
    </button>
  );
}
