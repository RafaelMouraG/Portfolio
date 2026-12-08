import { ImageResponse } from "next/og";
import { CURVAS, LARGURA, ALTURA } from "@/lib/carta";

export const ogSize = { width: 1200, height: 630 };

/*
 * Imagem OG como folha de carta topográfica: papel, curvas de nível em sépia,
 * moldura dupla (neatline) e a escala do projeto como figura principal.
 */
export function ogImage(titulo: string, subtitulo: string, etiqueta = "Oeste da Bahia → Belo Horizonte") {
  const curvas = CURVAS.slice(0, 60);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 28,
          backgroundColor: "#f4f5f0",
        }}
      >
        <div
          style={{
            position: "relative",
            display: "flex",
            width: "100%",
            height: "100%",
            border: "2px solid #1b1d1a",
            padding: 8,
          }}
        >
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: "100%",
              height: "100%",
              border: "1px solid #1b1d1a",
              padding: "48px 56px",
              backgroundColor: "#fbfbf8",
              color: "#1b1d1a",
              overflow: "hidden",
            }}
          >
            <svg
              width="1200"
              height="680"
              viewBox={`0 0 ${LARGURA} ${ALTURA}`}
              style={{ position: "absolute", left: 300, top: -40 }}
            >
              {curvas.map((c, i) => (
                <path
                  key={i}
                  d={c.d}
                  fill="none"
                  stroke={c.mestra ? "#a9764f" : "#c9a383"}
                  strokeWidth={c.mestra ? 1.6 : 0.9}
                />
              ))}
            </svg>

            <div style={{ display: "flex", fontSize: 22, color: "#3e433c" }}>
              {titulo.includes("Moura") ? "Portfólio · Portfolio" : "Rafael Moura"}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 18,
                maxWidth: 820,
                padding: "28px 32px",
                backgroundColor: "#fbfbf8",
                border: "1px solid #1b1d1a",
              }}
            >
              <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.02, letterSpacing: "-0.03em" }}>
                {titulo}
              </div>
              <div style={{ fontSize: 26, color: "#3e433c", lineHeight: 1.36 }}>{subtitulo}</div>
            </div>

            {etiqueta ? (
              <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 20, color: "#87461a" }}>
                <div style={{ display: "flex", width: 120, height: 8, border: "1px solid #1b1d1a" }}>
                  <div style={{ width: 30, backgroundColor: "#1b1d1a" }} />
                  <div style={{ width: 30 }} />
                  <div style={{ width: 30, backgroundColor: "#1b1d1a" }} />
                </div>
                <span>{etiqueta}</span>
              </div>
            ) : (
              <div style={{ display: "flex" }} />
            )}
          </div>
        </div>
      </div>
    ),
    ogSize,
  );
}
