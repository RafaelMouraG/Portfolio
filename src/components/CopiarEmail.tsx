"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail } from "lucide-react";

type Estado = "pronto" | "copiado" | "falhou";

function copiarPorFallback(texto: string): boolean {
  const area = document.createElement("textarea");
  area.value = texto;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(area);
  return ok;
}

export function CopiarEmail({
  email,
  rotulo,
  rotuloCopiado,
  rotuloFalhou,
  className = "",
}: {
  email: string;
  rotulo: string;
  rotuloCopiado: string;
  /** Quando a cópia falha, o botão vira um link mailto com este texto. */
  rotuloFalhou?: string;
  className?: string;
}) {
  const [estado, setEstado] = useState<Estado>("pronto");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function copiar() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(email);
      ok = true;
    } catch {
      ok = copiarPorFallback(email);
    }
    if (!ok) {
      setEstado("falhou");
      return;
    }
    setEstado("copiado");
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setEstado("pronto"), 2200);
  }

  if (estado === "falhou") {
    return (
      <a href={`mailto:${email}`} className={`inline-flex items-center gap-2 ${className}`}>
        <Mail className="size-4" strokeWidth={1.7} aria-hidden />
        <span>{rotuloFalhou ?? email}</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className={`inline-flex cursor-pointer items-center gap-2 ${className}`}
    >
      {estado === "copiado" ? (
        <Check className="size-4" strokeWidth={2} aria-hidden />
      ) : (
        <Copy className="size-4" strokeWidth={1.7} aria-hidden />
      )}
      <span aria-live="polite">{estado === "copiado" ? rotuloCopiado : rotulo}</span>
    </button>
  );
}
