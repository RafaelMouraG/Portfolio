import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/*
 * Imagem OG no idioma Magnesium Field Day + visor OLED embutido.
 */
export function ogImage(titulo: string, subtitulo: string, etiqueta = "FU-01 · BH ↔ BA") {
  const escalas = ["1m", "12km", "10ms", "10cm", "786km", "0"];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          backgroundColor: "#e5e1d6",
          color: "#161d19",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: 9999,
                backgroundColor: "#c8421b",
              }}
            />
            <div
              style={{
                fontSize: 20,
                letterSpacing: "0.1em",
                color: "#414b45",
                textTransform: "uppercase",
              }}
            >
              FIELD UNIT · RAFAEL MOURA
            </div>
          </div>
          <div
            style={{
              fontSize: 18,
              color: "#6cf0a0",
              letterSpacing: "0.08em",
              padding: "8px 16px",
              borderRadius: 8,
              backgroundColor: "#101815",
            }}
          >
            {etiqueta}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            padding: 40,
            borderRadius: 16,
            backgroundColor: "#f4f1ea",
            border: "1px solid #9c9686",
          }}
        >
          <div
            style={{
              fontSize: 60,
              fontWeight: 400,
              lineHeight: 1.06,
              letterSpacing: "-0.035em",
            }}
          >
            {titulo}
          </div>
          <div style={{ fontSize: 26, color: "#414b45", lineHeight: 1.38 }}>
            {subtitulo}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #9c9686",
            paddingTop: 20,
          }}
        >
          <div style={{ display: "flex", gap: 36, fontSize: 18, color: "#68726b" }}>
            {escalas.map((e, i) => (
              <div
                key={e}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  color: i === 0 ? "#c8421b" : "#414b45",
                }}
              >
                <div
                  style={{
                    width: 2,
                    height: i === 0 ? 18 : 11,
                    backgroundColor: i === 0 ? "#c8421b" : "#9c9686",
                  }}
                />
                <span>{e}</span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 18, color: "#1b6e49" }}>INTERACTIVE · 30s / 3min / Lossless</div>
        </div>
      </div>
    ),
    ogSize,
  );
}
