"use client";

import { useSyncExternalStore } from "react";
import {
  ALTURA,
  CURVAS,
  LARGURA,
  LOCAIS,
  MERIDIANOS,
  PARALELOS,
  REPRESA_TRES_MARIAS,
  RIO_DAS_VELHAS,
  RIO_GRANDE,
  RIO_SAO_FRANCISCO,
  caminhoGeo,
  distanciaKm,
  pintarHipsometria,
  projetar,
} from "@/lib/carta";
import type { EscalaId } from "@/lib/estado";
import type { Idioma } from "@/lib/i18n";

export type ItemMapa = {
  slug: string;
  nome: string;
  escala: EscalaId;
  escalaTexto: string;
};

const HALO = {
  stroke: "var(--paper-hi)",
  strokeWidth: 4,
  strokeLinejoin: "round" as const,
  paintOrder: "stroke" as const,
};

const CAMINHO_SF = caminhoGeo(RIO_SAO_FRANCISCO);
const CAMINHO_GRANDE = caminhoGeo(RIO_GRANDE);
const CAMINHO_VELHAS = caminhoGeo(RIO_DAS_VELHAS);
const CAMINHO_VELHAS_ROTULO = caminhoGeo([...RIO_DAS_VELHAS].reverse());
const CAMINHO_REPRESA = caminhoGeo(REPRESA_TRES_MARIAS, true);
const KM = Math.round(distanciaKm(LOCAIS.ba, LOCAIS.bh));


/* As tintas hipsométricas são pintadas uma vez no cliente e entram como imagem. */
let tintaCache: string | null = null;
function lerTinta(): string | null {
  if (tintaCache || typeof document === "undefined") return tintaCache;
  const w = 300;
  const h = 170;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const img = ctx.createImageData(w, h);
  img.data.set(pintarHipsometria(w, h));
  ctx.putImageData(img, 0, 0);
  tintaCache = canvas.toDataURL("image/png");
  return tintaCache;
}
const assinarNada = () => () => {};
const semTinta = () => null;

function formatarGrau(valor: number, eixo: "lon" | "lat") {
  return `${Math.abs(valor)}°${eixo === "lon" ? "W" : "S"}`;
}

function GrupoPino({
  x,
  y,
  titulo,
  itens,
  lx,
  ly,
  mx,
  my,
  onAtivar,
}: {
  x: number;
  y: number;
  titulo: string;
  itens: ItemMapa[];
  lx: number;
  ly: number;
  /** posição do título na carta generalizada do celular */
  mx: number;
  my: number;
  onAtivar: (escala: EscalaId | null) => void;
}) {
  const altura = 20;
  return (
    <g>
      <line
        x1={x}
        y1={y}
        x2={lx - 6}
        y2={ly - 6}
        stroke="var(--ink)"
        strokeWidth={1}
        className="max-sm:hidden"
      />
      <circle cx={x} cy={y} r={11} fill="none" stroke="var(--road)" strokeWidth={1.25} />
      <circle cx={x} cy={y} r={5.5} fill="var(--road)" stroke="var(--paper-hi)" strokeWidth={2} />
      <text x={lx} y={ly} fontSize={17} fontWeight={700} fill="var(--ink)" className="max-sm:hidden" {...HALO}>
        {titulo}
      </text>
      <text x={mx} y={my} fontSize={20} fontWeight={700} fill="var(--ink)" className="sm:hidden" {...HALO}>
        {titulo}
      </text>
      {itens.map((item, k) => (
        <a
          key={item.slug}
          href={`#folha-${item.slug}`}
          className="marca-escala outline-none max-sm:hidden"
          data-escala={item.escala}
          onMouseEnter={() => onAtivar(item.escala)}
          onMouseLeave={() => onAtivar(null)}
          onFocus={() => onAtivar(item.escala)}
          onBlur={() => onAtivar(null)}
        >
          <text x={lx} y={ly + altura * (k + 1)} fontSize={15} fill="var(--ink)" {...HALO}>
            <tspan fontWeight={600}>{item.nome}</tspan>
            <tspan fill="var(--sepia)" fontWeight={600} dx={6}>
              {item.escalaTexto}
            </tspan>
          </text>
        </a>
      ))}
    </g>
  );
}

export function CartaTopografica({
  idioma,
  itensBahia,
  itensBH,
  onAtivar,
}: {
  idioma: Idioma;
  itensBahia: ItemMapa[];
  itensBH: ItemMapa[];
  onAtivar: (escala: EscalaId | null) => void;
}) {
  const pt = idioma === "pt";
  const tinta = useSyncExternalStore(assinarNada, lerTinta, semTinta);

  const ba = projetar(LOCAIS.ba.lon, LOCAIS.ba.lat);
  const bh = projetar(LOCAIS.bh.lon, LOCAIS.bh.lat);
  const df = projetar(LOCAIS.brasilia.lon, LOCAIS.brasilia.lat);
  const meio: [number, number] = [(ba[0] + bh[0]) / 2, (ba[1] + bh[1]) / 2];
  const tm = projetar(-45.62, -18.52);
  const bahia = projetar(-42.2, -11.7);
  const minas = projetar(-48.6, -19.0);
  const goias = projetar(-49.4, -16.9);
  const espinhaco = projetar(-42.98, -17.6);

  return (
    <svg
      viewBox={`0 0 ${LARGURA} ${ALTURA}`}
      preserveAspectRatio="xMaxYMid slice"
      className="absolute inset-0 size-full"
      role="img"
      aria-labelledby="carta-titulo carta-desc"
      style={{ fontFamily: "var(--font-archivo)" }}
    >
      <title id="carta-titulo">
        {pt
          ? "Carta esquemática do oeste da Bahia a Belo Horizonte"
          : "Schematic map from western Bahia to Belo Horizonte"}
      </title>
      <desc id="carta-desc">
        {pt
          ? `Relevo esquemático com o rio São Francisco. Projetos no oeste da Bahia: ${itensBahia
              .map((i) => i.nome)
              .join(", ")}. Em Belo Horizonte: ${itensBH.map((i) => i.nome).join(", ")}. ${KM} km em linha reta entre os dois.`
          : `Schematic relief with the São Francisco river. Projects in western Bahia: ${itensBahia
              .map((i) => i.nome)
              .join(", ")}. In Belo Horizonte: ${itensBH.map((i) => i.nome).join(", ")}. ${KM} km apart in a straight line.`}
      </desc>

      <rect width={LARGURA} height={ALTURA} fill="var(--paper-hi)" />
      {tinta && (
        <image
          href={tinta}
          width={LARGURA}
          height={ALTURA}
          preserveAspectRatio="none"
          className="motion-safe:animate-[tinta-entra_1.2s_ease-out_both]"
        />
      )}

      {/* curvas de nível: equidistância 100 m, mestras a cada 500 m */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {CURVAS.map((c, k) => (
          <path
            key={k}
            d={c.d}
            pathLength={1}
            className="traco-desenha"
            stroke={c.mestra ? "var(--contour-index)" : "var(--contour)"}
            strokeWidth={c.mestra ? 1.3 : 0.7}
          />
        ))}
      </g>

      {/* graticulado: cruzetas e valores na margem */}
      <g stroke="var(--ink-3)" strokeWidth={1}>
        {MERIDIANOS.flatMap((lon) =>
          PARALELOS.map((lat) => {
            const [x, y] = projetar(lon, lat);
            return (
              <path key={`${lon}${lat}`} d={`M${x - 6} ${y}H${x + 6}M${x} ${y - 6}V${y + 6}`} />
            );
          }),
        )}
      </g>
      <g
        fontSize={12}
        fill="var(--ink-2)"
        fontWeight={600}
        className="max-sm:text-[15px]"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {MERIDIANOS.map((lon) => {
          const [x] = projetar(lon, -11);
          return (
            <text key={lon} x={x} y={46} textAnchor="middle" {...HALO}>
              {formatarGrau(lon, "lon")}
            </text>
          );
        })}
        {PARALELOS.map((lat) => {
          const [, y] = projetar(-41, lat);
          return (
            <text key={lat} x={LARGURA - 10} y={y + 4} textAnchor="end" {...HALO}>
              {formatarGrau(lat, "lat")}
            </text>
          );
        })}
      </g>

      {/* hidrografia */}
      <path d={CAMINHO_REPRESA} fill="var(--hydro-tint)" stroke="var(--hydro)" strokeWidth={1.2} />
      <g fill="none" stroke="var(--hydro)" strokeLinecap="round" strokeLinejoin="round">
        <path id="rio-sf" d={CAMINHO_SF} strokeWidth={2.6} />
        <path id="rio-grande" d={CAMINHO_GRANDE} strokeWidth={1.6} />
        <path d={CAMINHO_VELHAS} strokeWidth={1.6} />
        <path id="rio-velhas-rotulo" d={CAMINHO_VELHAS_ROTULO} stroke="none" />
      </g>
      <g className="letreiro-agua" fontSize={15} fill="var(--hydro)">
        <text dy={-7} className="max-sm:text-[18px]" {...HALO}>
          <textPath href="#rio-sf" startOffset="56%">
            Rio São Francisco
          </textPath>
        </text>
        <text dy={16} fontSize={13} className="max-sm:text-[16px]" {...HALO}>
          <textPath href="#rio-grande" startOffset="42%">
            Rio Grande
          </textPath>
        </text>
        <text dy={-6} fontSize={13} className="max-sm:hidden" {...HALO}>
          <textPath href="#rio-velhas-rotulo" startOffset="28%">
            Rio das Velhas
          </textPath>
        </text>
        <text x={tm[0]} y={tm[1]} fontSize={13} textAnchor="end" className="max-sm:hidden" {...HALO}>
          {pt ? "Represa de Três Marias" : "Três Marias reservoir"}
        </text>
      </g>

      {/* regiões e relevo */}
      <g className="letreiro-regiao" fontSize={14}>
        <text x={bahia[0]} y={bahia[1]} fill="var(--sepia)" className="max-sm:text-[17px]" {...HALO}>
          BAHIA
        </text>
        <text x={minas[0]} y={minas[1]} fill="var(--sepia)" className="max-sm:hidden" {...HALO}>
          MINAS GERAIS
        </text>
        <text x={goias[0]} y={goias[1]} fill="var(--sepia)" className="max-sm:hidden" {...HALO}>
          GOIÁS
        </text>
        <text
          x={espinhaco[0]}
          y={espinhaco[1]}
          fontSize={12}
          fill="var(--sepia)"
          className="max-sm:text-[15px]"
          transform={`rotate(-68 ${espinhaco[0]} ${espinhaco[1]})`}
          {...HALO}
        >
          {pt ? "SERRA DO ESPINHAÇO" : "ESPINHAÇO RANGE"}
        </text>
      </g>

      {/* Brasília, para orientar */}
      <g className="max-sm:hidden">
        <rect x={df[0] - 5} y={df[1] - 5} width={10} height={10} fill="var(--ink)" />
        <text x={df[0] + 11} y={df[1] + 5} fontSize={14} fontWeight={600} fill="var(--ink)" {...HALO}>
          Brasília
        </text>
      </g>

      {/* trajeto BA ↔ BH */}
      <path
        d={`M${ba[0]} ${ba[1]}L${bh[0]} ${bh[1]}`}
        stroke="var(--road)"
        strokeWidth={2.5}
        strokeDasharray="12 7"
        strokeLinecap="butt"
        fill="none"
      />
      <text
        x={meio[0] - 26}
        y={meio[1] - 34}
        textAnchor="end"
        fontSize={14}
        fontWeight={600}
        fill="var(--road)"
        className="max-sm:hidden"
        style={{ fontVariantNumeric: "tabular-nums" }}
        {...HALO}
      >
        {pt ? `${KM} km em linha reta` : `${KM} km as the crow flies`}
      </text>

      <GrupoPino
        x={ba[0]}
        y={ba[1]}
        titulo={pt ? "Oeste da Bahia" : "Western Bahia"}
        itens={itensBahia}
        lx={ba[0] - 72}
        ly={ba[1] + 44}
        mx={ba[0] + 14}
        my={ba[1] + 40}
        onAtivar={onAtivar}
      />
      <GrupoPino
        x={bh[0]}
        y={bh[1]}
        titulo="Belo Horizonte"
        itens={itensBH}
        lx={bh[0] + 26}
        ly={bh[1] - 20 * itensBH.length - 18}
        mx={bh[0] + 18}
        my={bh[1] + 7}
        onAtivar={onAtivar}
      />
    </svg>
  );
}
