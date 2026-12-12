// Geometria semnăturii OVRlap: două bucle desenate din datele lor (6 raze, câte una pe axă de ton),
// care se suprapun cu atât mai mult cu cât scorul e mai mare. Funcții pure, fără DOM: le folosesc
// și panoul (SVG în pagină), și cardul de distribuit (SVG → canvas → PNG).

export type Punct = [number, number];

const fix = (x: number) => (Math.round(x * 100) / 100).toString();
const limiteaza = (x: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(x) ? x : min));

/** Raza pentru o valoare 0–1: nu coboară sub `rMin`, ca bucla să rămână rotunjită. */
export function razaPentru(valoare: number, rMin: number, rMax: number): number {
  return rMin + (rMax - rMin) * limiteaza(valoare, 0, 1);
}

/** Cele `n` puncte ale buclei: câte unul pe axă, primul sus, în sensul acelor de ceasornic. */
export function punctePeBucla(valori: number[], cx: number, cy: number, rMin: number, rMax: number): Punct[] {
  const n = valori.length;
  return valori.map((v, i) => {
    const unghi = (-90 + (360 / n) * i) * (Math.PI / 180);
    const r = razaPentru(v, rMin, rMax);
    return [cx + r * Math.cos(unghi), cy + r * Math.sin(unghi)];
  });
}

/**
 * Calea SVG a unei curbe închise și netede (Catmull-Rom → Bézier cubic) prin punctele buclei.
 * `valori` = 0–1 pe fiecare axă (6 pentru tonul de brand / creator). Aceleași intrări dau mereu aceeași cale.
 */
export function caleBucla(valori: number[], cx: number, cy: number, rMin: number, rMax: number): string {
  const p = punctePeBucla(valori, cx, cy, rMin, rMax);
  const n = p.length;
  if (n < 3) return "";
  let d = `M${fix(p[0]![0])},${fix(p[0]![1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n]!;
    const p1 = p[i]!;
    const p2 = p[(i + 1) % n]!;
    const p3 = p[(i + 2) % n]!;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${fix(c1x)},${fix(c1y)} ${fix(c2x)},${fix(c2y)} ${fix(p2[0])},${fix(p2[1])}`;
  }
  return d + "Z";
}

/**
 * Distanța dintre centrele buclelor, din scor (0–100): scor mare = centre mai aproape = suprapunere mai mare.
 * La scor 0 buclele se ating aproape de margini, la 100 sunt aproape una peste alta.
 */
export function distantaCentre(scor: number, rMax: number): number {
  const s = limiteaza(scor, 0, 100) / 100;
  return rMax * (1.25 - 0.95 * s);
}

export interface ParametriSemnatura {
  brand: number[];
  creator: number[];
  scor: number;
  /** lățimea și înălțimea desenului (unități SVG) */
  latime: number;
  inaltime: number;
  /** raza maximă a unei bucle; implicit 0,42 din înălțime */
  rMax?: number;
}

export interface Semnatura {
  latime: number;
  inaltime: number;
  rMin: number;
  rMax: number;
  distanta: number;
  centruBrand: Punct;
  centruCreator: Punct;
  caleBrand: string;
  caleCreator: string;
  /** mijlocul zonei comune, unde stă scorul */
  centruIntersectie: Punct;
}

/** Tot ce trebuie ca să se deseneze semnătura: două căi și poziția scorului. Brandul stânga, creatorul dreapta. */
export function construiesteSemnatura(p: ParametriSemnatura): Semnatura {
  const rMax = p.rMax ?? p.inaltime * 0.42;
  const rMin = rMax * 0.55;
  const distanta = distantaCentre(p.scor, rMax);
  const cy = p.inaltime / 2;
  const cx = p.latime / 2;
  const centruBrand: Punct = [cx - distanta / 2, cy];
  const centruCreator: Punct = [cx + distanta / 2, cy];
  return {
    latime: p.latime,
    inaltime: p.inaltime,
    rMin,
    rMax,
    distanta,
    centruBrand,
    centruCreator,
    caleBrand: caleBucla(p.brand, centruBrand[0], centruBrand[1], rMin, rMax),
    caleCreator: caleBucla(p.creator, centruCreator[0], centruCreator[1], rMin, rMax),
    centruIntersectie: [cx, cy],
  };
}
