/*
 * Geometria da carta do herói: projeção equiretangular simples sobre o
 * recorte Centro-Oeste → Oeste da Bahia → Belo Horizonte, um relevo
 * esquemático (planaltos, vale do São Francisco, Espinhaço) e curvas de nível
 * extraídas por marching squares. Tudo determinístico: o mesmo desenho no
 * servidor e no cliente.
 */

export const LARGURA = 1200;
export const ALTURA = 680;

const LON_MIN = -58.6;
const LON_MAX = -40.2;
const LAT_TOPO = -10.8;
const LAT_BASE = -20.8;

export type Ponto = [number, number];

export function projetar(lon: number, lat: number): Ponto {
  const x = ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * LARGURA;
  const y = ((LAT_TOPO - lat) / (LAT_TOPO - LAT_BASE)) * ALTURA;
  return [x, y];
}

function desprojetar(x: number, y: number): Ponto {
  const lon = LON_MIN + (x / LARGURA) * (LON_MAX - LON_MIN);
  const lat = LAT_TOPO - (y / ALTURA) * (LAT_TOPO - LAT_BASE);
  return [lon, lat];
}

/* ---------- hidrografia e relevo (lon, lat) ---------- */

export const RIO_SAO_FRANCISCO: Ponto[] = [
  [-46.45, -20.3],
  [-45.9, -19.75],
  [-45.45, -19.1],
  [-45.25, -18.45],
  [-45.0, -17.75],
  [-44.93, -17.35],
  [-44.8, -17.2],
  [-44.62, -16.6],
  [-44.36, -15.48],
  [-43.95, -14.6],
  [-43.42, -13.25],
  [-43.2, -12.2],
  [-43.14, -11.09],
  [-42.9, -10.6],
];

export const RIO_GRANDE: Ponto[] = [
  [-46.35, -12.05],
  [-45.75, -12.25],
  [-45.0, -12.15],
  [-44.4, -11.75],
  [-43.7, -11.35],
  [-43.14, -11.09],
];

export const RIO_DAS_VELHAS: Ponto[] = [
  [-43.8, -20.35],
  [-43.85, -19.75],
  [-43.95, -19.2],
  [-44.15, -18.6],
  [-44.45, -17.95],
  [-44.8, -17.2],
];

/* Represa de Três Marias, no São Francisco */
export const REPRESA_TRES_MARIAS: Ponto[] = [
  [-45.27, -18.2],
  [-45.12, -18.32],
  [-45.08, -18.55],
  [-45.2, -18.78],
  [-45.38, -18.86],
  [-45.5, -18.7],
  [-45.42, -18.5],
  [-45.38, -18.3],
];

const ESPINHACO: Ponto[] = [
  [-43.9, -20.4],
  [-43.6, -19.3],
  [-43.6, -18.2],
  [-42.95, -16.6],
  [-42.6, -14.5],
  [-41.7, -12.6],
];

export const LOCAIS = {
  ba: { lon: -45.79, lat: -12.1 },
  bh: { lon: -43.94, lat: -19.92 },
  brasilia: { lon: -47.88, lat: -15.79 },
  barreiras: { lon: -45.0, lat: -12.15 },
} as const;

/* ---------- utilidades ---------- */

function distanciaAoSegmento(p: Ponto, a: Ponto, b: Ponto): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const comp = dx * dx + dy * dy;
  const t = comp === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / comp));
  const qx = a[0] + t * dx;
  const qy = a[1] + t * dy;
  return Math.hypot(p[0] - qx, p[1] - qy);
}

function distanciaALinha(p: Ponto, linha: Ponto[]): number {
  let menor = Infinity;
  for (let i = 0; i < linha.length - 1; i++) {
    menor = Math.min(menor, distanciaAoSegmento(p, linha[i], linha[i + 1]));
  }
  return menor;
}

const sig = (x: number) => 1 / (1 + Math.exp(-x));
const gauss = (lon: number, lat: number, c: Ponto, r: number) =>
  Math.exp(-((lon - c[0]) ** 2 + (lat - c[1]) ** 2) / (r * r));

/** Altitude esquemática em metros. */
export function altitude(lon: number, lat: number): number {
  const p: Ponto = [lon, lat];
  let h = 420;
  // planalto a oeste do São Francisco (chapadões do oeste baiano e noroeste mineiro)
  h += 430 * sig((-45.55 - lon) / 0.32) * (1 - sig((-50.4 - lon) / 0.7));
  // planaltos de Mato Grosso, depois do vale do Araguaia
  h += 260 * sig((-53.6 - lon) / 0.8);
  // vales
  h -= 210 * Math.exp(-((distanciaALinha(p, RIO_SAO_FRANCISCO) / 0.85) ** 2));
  h -= 110 * Math.exp(-((distanciaALinha(p, RIO_DAS_VELHAS) / 0.35) ** 2));
  h -= 120 * Math.exp(-((distanciaALinha(p, RIO_GRANDE) / 0.4) ** 2));
  // Espinhaço
  h += 640 * Math.exp(-((distanciaALinha(p, ESPINHACO) / 0.33) ** 2));
  // relevos pontuais
  h += 360 * gauss(lon, lat, [-47.9, -15.8], 1.25); // planalto de Brasília
  h += 520 * gauss(lon, lat, [-47.5, -14.1], 0.5); // Chapada dos Veadeiros
  h += 480 * gauss(lon, lat, [-46.5, -20.25], 0.5); // Serra da Canastra
  h += 330 * gauss(lon, lat, [-43.95, -20.02], 0.22); // Serra do Curral
  h += 680 * gauss(lon, lat, [-41.3, -12.6], 0.9); // Chapada Diamantina
  h += 300 * gauss(lon, lat, [-55.8, -15.4], 0.9); // Chapada dos Guimarães
  // textura
  h += 42 * Math.sin(lon * 3.1 + lat * 1.7);
  h += 28 * Math.sin(lon * 5.3 - lat * 4.1);
  h += 18 * Math.sin(lat * 7.7 + lon * 2.3);
  return h;
}

/* ---------- curvas de nível (marching squares) ---------- */

const NX = 100;
const NY = 57;
const DX = LARGURA / NX;
const DY = ALTURA / NY;

function amostrar(): number[][] {
  const v: number[][] = [];
  for (let i = 0; i <= NX; i++) {
    v[i] = [];
    for (let j = 0; j <= NY; j++) {
      const [lon, lat] = desprojetar(i * DX, j * DY);
      v[i][j] = altitude(lon, lat);
    }
  }
  return v;
}

type Aresta = string;

function curvasNoNivel(v: number[][], nivel: number): Ponto[][] {
  const pontoDe = new Map<Aresta, Ponto>();
  const vizinhos = new Map<Aresta, Aresta[]>();

  const interp = (aresta: Aresta): Ponto => {
    const salvo = pontoDe.get(aresta);
    if (salvo) return salvo;
    const [tipo, si, sj] = aresta.split(",");
    const i = Number(si);
    const j = Number(sj);
    let p: Ponto;
    if (tipo === "h") {
      const a = v[i][j];
      const b = v[i + 1][j];
      const t = (nivel - a) / (b - a);
      p = [(i + t) * DX, j * DY];
    } else {
      const a = v[i][j];
      const b = v[i][j + 1];
      const t = (nivel - a) / (b - a);
      p = [i * DX, (j + t) * DY];
    }
    pontoDe.set(aresta, p);
    return p;
  };

  const ligar = (a: Aresta, b: Aresta) => {
    interp(a);
    interp(b);
    vizinhos.set(a, [...(vizinhos.get(a) ?? []), b]);
    vizinhos.set(b, [...(vizinhos.get(b) ?? []), a]);
  };

  for (let i = 0; i < NX; i++) {
    for (let j = 0; j < NY; j++) {
      const caso =
        (v[i][j] >= nivel ? 8 : 0) |
        (v[i + 1][j] >= nivel ? 4 : 0) |
        (v[i + 1][j + 1] >= nivel ? 2 : 0) |
        (v[i][j + 1] >= nivel ? 1 : 0);
      if (caso === 0 || caso === 15) continue;
      const topo = `h,${i},${j}`;
      const base = `h,${i},${j + 1}`;
      const esq = `v,${i},${j}`;
      const dir = `v,${i + 1},${j}`;
      switch (caso) {
        case 1:
        case 14:
          ligar(esq, base);
          break;
        case 2:
        case 13:
          ligar(base, dir);
          break;
        case 3:
        case 12:
          ligar(esq, dir);
          break;
        case 4:
        case 11:
          ligar(topo, dir);
          break;
        case 6:
        case 9:
          ligar(topo, base);
          break;
        case 7:
        case 8:
          ligar(esq, topo);
          break;
        case 5:
          ligar(esq, topo);
          ligar(base, dir);
          break;
        case 10:
          ligar(topo, dir);
          ligar(esq, base);
          break;
      }
    }
  }

  // Junta os segmentos em polilinhas.
  const usadas = new Set<string>();
  const chave = (a: Aresta, b: Aresta) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  const linhas: Ponto[][] = [];

  const caminhar = (inicio: Aresta): Aresta[] => {
    const seq: Aresta[] = [inicio];
    let atual = inicio;
    for (;;) {
      const prox = (vizinhos.get(atual) ?? []).find((n) => !usadas.has(chave(atual, n)));
      if (!prox) break;
      usadas.add(chave(atual, prox));
      seq.push(prox);
      atual = prox;
    }
    return seq;
  };

  // Começa pelas pontas (grau 1) para não cortar linhas abertas ao meio.
  const ordem = [...vizinhos.keys()].sort(
    (a, b) => (vizinhos.get(a)!.length === 1 ? 0 : 1) - (vizinhos.get(b)!.length === 1 ? 0 : 1),
  );
  for (const a of ordem) {
    for (const n of vizinhos.get(a) ?? []) {
      if (usadas.has(chave(a, n))) continue;
      const seq = caminhar(a);
      if (seq.length > 3) linhas.push(seq.map((s) => pontoDe.get(s)!));
    }
  }
  return linhas;
}

const r1 = (n: number) => Math.round(n * 2) / 2;

/** Caminho suavizado por pontos médios (curvas quadráticas). */
export function suavizar(pts: Ponto[], fechar = false): string {
  if (pts.length < 2) return "";
  const meio = (a: Ponto, b: Ponto): Ponto => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let k = 1; k < pts.length - 1; k++) {
    const m = meio(pts[k], pts[k + 1]);
    d += `Q${r1(pts[k][0])} ${r1(pts[k][1])} ${r1(m[0])} ${r1(m[1])}`;
  }
  const ult = pts[pts.length - 1];
  d += `L${r1(ult[0])} ${r1(ult[1])}`;
  if (fechar) d += "Z";
  return d;
}

export type Curva = { d: string; mestra: boolean; nivel: number };

export const EQUIDISTANCIA = 100;

function gerarCurvas(): Curva[] {
  const v = amostrar();
  const curvas: Curva[] = [];
  for (let nivel = 300; nivel <= 1600; nivel += EQUIDISTANCIA) {
    for (const linha of curvasNoNivel(v, nivel)) {
      curvas.push({ d: suavizar(linha), mestra: nivel % 500 === 0, nivel });
    }
  }
  return curvas;
}

export const CURVAS: Curva[] = gerarCurvas();

export function caminhoGeo(linha: Ponto[], fechar = false): string {
  return suavizar(
    linha.map(([lon, lat]) => projetar(lon, lat)),
    fechar,
  );
}

/* ---------- tintas hipsométricas (pintadas em canvas no cliente) ---------- */

export const FAIXAS_HIPSOMETRICAS: Array<{ ate: number; cor: [number, number, number] }> = [
  { ate: 450, cor: [203, 224, 186] },
  { ate: 600, cor: [218, 233, 201] },
  { ate: 750, cor: [233, 238, 208] },
  { ate: 900, cor: [240, 233, 203] },
  { ate: 1100, cor: [233, 218, 186] },
  { ate: Infinity, cor: [222, 199, 166] },
];

export function pintarHipsometria(largura: number, altura: number): Uint8ClampedArray {
  const dados = new Uint8ClampedArray(largura * altura * 4);
  for (let y = 0; y < altura; y++) {
    for (let x = 0; x < largura; x++) {
      const [lon, lat] = desprojetar((x / largura) * LARGURA, (y / altura) * ALTURA);
      const h = altitude(lon, lat);
      const faixa = FAIXAS_HIPSOMETRICAS.find((f) => h < f.ate) ?? FAIXAS_HIPSOMETRICAS[0];
      const k = (y * largura + x) * 4;
      dados[k] = faixa.cor[0];
      dados[k + 1] = faixa.cor[1];
      dados[k + 2] = faixa.cor[2];
      dados[k + 3] = 255;
    }
  }
  return dados;
}

/* ---------- graticulado e distância ---------- */

export const MERIDIANOS = [-56, -54, -52, -50, -48, -46, -44, -42];
export const PARALELOS = [-12, -14, -16, -18, -20];

/** Distância em km pela fórmula de haversine. */
export function distanciaKm(a: { lon: number; lat: number }, b: { lon: number; lat: number }): number {
  const R = 6371;
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const s =
    Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
