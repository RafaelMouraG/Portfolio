/* Geometria da descida. Tudo é posicionado em metros Web Mercator relativos
 * ao ponto de foco (um pivô central no oeste da Bahia), para que a foto da
 * Terra e os mosaicos Sentinel-2 se encaixem na mesma câmera. */

export type LatLon = { lat: number; lon: number };
export type Vec = { x: number; y: number };

const RAIO = 6378137;
const RAD = Math.PI / 180;

export function mercator({ lat, lon }: LatLon): Vec {
  return { x: RAIO * lon * RAD, y: RAIO * Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2)) };
}

export function inverso({ x, y }: Vec): LatLon {
  return { lon: x / RAIO / RAD, lat: (2 * Math.atan(Math.exp(y / RAIO)) - Math.PI / 2) / RAD };
}

/* Estrada de terra reta entre talhões retangulares, no oeste da Bahia:
 * a mesma paisagem da foto de drone (talhões, estrada, faixa de mata). */
export const FOCO: LatLon = { lat: -11.4346, lon: -45.48 };
const F = mercator(FOCO);
/* Fator Mercator → solo na latitude do foco. */
export const COS_FOCO = Math.cos(FOCO.lat * RAD);

export function relativo(p: LatLon): Vec {
  const m = mercator(p);
  return { x: m.x - F.x, y: m.y - F.y };
}

export function absoluto(v: Vec): LatLon {
  return inverso({ x: v.x + F.x, y: v.y + F.y });
}

export function distanciaKm(a: LatLon, b: LatLon): number {
  const dLat = (b.lat - a.lat) * RAD;
  const dLon = (b.lon - a.lon) * RAD;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export const LUGARES = {
  bh: { lat: -19.93, lon: -43.93 } satisfies LatLon,
  /* Luís Eduardo Magalhães: mesmo ponto que o site usa para "Oeste da Bahia" (estado.ts). */
  oeste: { lat: -12.1, lon: -45.79 } satisfies LatLon,
  /* Talhão retangular entre duas estradas de terra, a 2 km do FOCO: é nele que o
   * cartão do argos-ndvi fica preso enquanto a câmera desce da região ao talhão. */
  talhao: { lat: -11.4441, lon: -45.4622 } satisfies LatLon,
};

export type Camada = {
  id: string;
  src: string;
  srcPequeno?: string;
  lado: number; // px naturais (quadrado)
  mpp: number; // metros Mercator por px natural
  foco: Vec; // px da imagem que corresponde ao FOCO
  credito: string;
};

const TILE = 156543.03392;
const mosaico = (z: number): Camada => ({
  id: `z${z}`,
  src: `/descida/s2-z${z}.webp`,
  srcPequeno: `/descida/s2-z${z}-2048.webp`,
  lado: 4096,
  mpp: TILE / 2 ** z,
  foco: { x: 2048, y: 2048 },
  credito: "Sentinel-2 cloudless 2016 · EOX (dados Copernicus modificados) · CC BY 4.0",
});

/* DSCOVR/EPIC, 28 dez 2021 14:56 UTC. Projeção ortográfica; perto do foco a
 * escala é ~8.042 m de solo por px, convertida para metros Mercator. */
export const TERRA: Camada = {
  id: "terra",
  src: "/descida/terra.webp",
  lado: 2048,
  mpp: 8041.65 / COS_FOCO,
  foco: { x: 1163.4, y: 814.4 },
  credito: "NASA EPIC / DSCOVR · 28 dez 2021",
};
export const TERRA_CENTRO_DISCO: Vec = { x: 1030.5, y: 1024 };
export const TERRA_DIAMETRO_PX = 1584.5;

export const MOSAICOS: Camada[] = [7, 9, 11, 14].map(mosaico);

/* Escala gráfica "bonita" (1, 2, 5 × 10^n) que caiba em maxPx. */
export function escalaGrafica(
  metrosSoloPorPx: number,
  maxPx: number,
  local: "pt-BR" | "en-US" = "pt-BR",
): { px: number; rotulo: string } {
  const alvo = metrosSoloPorPx * maxPx;
  const pot = 10 ** Math.floor(Math.log10(alvo));
  const passo = [5, 2, 1].map((k) => k * pot).find((v) => v <= alvo) ?? pot;
  const rotulo = passo >= 1000 ? `${(passo / 1000).toLocaleString(local)} km` : `${passo} m`;
  return { px: passo / metrosSoloPorPx, rotulo };
}

export function formatarCoord(valor: number, eixo: "lat" | "lon", casas: number, local: "pt-BR" | "en-US" = "pt-BR"): string {
  const hemi = eixo === "lat" ? (valor < 0 ? "S" : "N") : valor < 0 ? "W" : "E";
  const n = Math.abs(valor).toFixed(casas);
  return `${local === "pt-BR" ? n.replace(".", ",") : n}°${hemi}`;
}
