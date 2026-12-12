// Radarul tonului: brandul (indigo) vs. creatorul (portocaliu) pe cele 6 axe. SVG simplu, fără bibliotecă.
// Etichetele axelor sunt text HTML (nu SVG), ca să rămână la 16 px indiferent de lățimea panoului.
// Stilurile de grilă și de serii sunt inline, ca regulile din design (contur 2 px, umplere ≤ 0,15) să nu depindă de CSS.

import { fmtNumarFix } from "@/lib/engine/format";
import type { AxaTon } from "@/lib/types";
import styles from "./detaliu.module.css";

const NUME_AXA: Record<AxaTon, string> = {
  umor: "Umor",
  seriozitate: "Seriozitate",
  energie: "Energie",
  eleganta: "Eleganță",
  autenticitate: "Autenticitate",
  controversa: "Controversă",
};

// Geometria din viewBox 200×200. Etichetele stau centrate pe raza RE; cu RE = 78, cea mai lungă etichetă („Autenticitate”, 16 px)
// încape în cadru și la ~330 px lățime (panoul pe telefon).
const C = 100;
const R = 64;
const RE = R + 14; // raza la care stau etichetele

const STIL_GRILA = {
  fill: "none",
  stroke: "#d9d9e0",
  strokeWidth: "1px",
  vectorEffect: "non-scaling-stroke",
} as const;

const STIL_BRAND = {
  fill: "var(--indigo)",
  fillOpacity: 0.15,
  stroke: "var(--indigo)",
  strokeWidth: "2px",
  vectorEffect: "non-scaling-stroke",
} as const;

const STIL_CREATOR = {
  fill: "var(--portocaliu)",
  fillOpacity: 0.15,
  stroke: "var(--portocaliu)",
  strokeWidth: "2px",
  vectorEffect: "non-scaling-stroke",
} as const;

function punct(i: number, n: number, raza: number, val: number): [number, number] {
  const unghi = (-90 + (360 / n) * i) * (Math.PI / 180);
  return [C + raza * val * Math.cos(unghi), C + raza * val * Math.sin(unghi)];
}

const poligon = (valori: number[]) =>
  valori
    .map((v, i) => punct(i, valori.length, R, Math.min(1, Math.max(0, v))).map((x) => x.toFixed(2)).join(","))
    .join(" ");

export interface RadarProps {
  axe: AxaTon[];
  brand: number[];
  creator: number[];
  numeBrand: string;
  numeCreator: string;
}

export function Radar({ axe, brand, creator, numeBrand, numeCreator }: RadarProps) {
  const n = axe.length;
  const medie =
    n > 0 ? axe.reduce((s, _, i) => s + Math.abs((brand[i] ?? 0) - (creator[i] ?? 0)), 0) / n : 0;
  const rezumat = axe
    .map((a, i) => `${NUME_AXA[a]}: ${numeBrand} ${fmtNumarFix(brand[i] ?? 0, 2)}, ${numeCreator} ${fmtNumarFix(creator[i] ?? 0, 2)}`)
    .join("; ");

  return (
    <figure className={styles.radar}>
      <div className={styles.radarCadru} style={{ width: "min(100%, 440px)" }}>
        <svg viewBox="0 0 200 200" className={styles.radarSvg} role="img" aria-label={`Radarul tonului, diferența medie ${fmtNumarFix(medie, 2)}. ${rezumat}`} focusable="false">
          {[0.25, 0.5, 0.75, 1].map((k) => (
            <polygon key={k} points={poligon(Array(n).fill(k))} style={STIL_GRILA} />
          ))}
          {axe.map((a, i) => {
            const [x, y] = punct(i, n, R, 1);
            return <line key={a} x1={C} y1={C} x2={x} y2={y} style={STIL_GRILA} />;
          })}
          <polygon points={poligon(brand)} style={STIL_BRAND} />
          <polygon points={poligon(creator)} style={STIL_CREATOR} />
        </svg>
        {axe.map((a, i) => {
          const [x, y] = punct(i, n, RE, 1);
          return (
            <span key={a} className={styles.radarEticheta} style={{ left: `${(x / 200) * 100}%`, top: `${(y / 200) * 100}%` }}>
              {NUME_AXA[a]}
            </span>
          );
        })}
      </div>
      <figcaption className={styles.legenda}>
        <span className={styles.legendaItem}>
          <span className={styles.cheie} style={{ background: "var(--indigo)" }} aria-hidden="true" />
          Brandul
        </span>
        <span className={styles.legendaItem}>
          <span className={styles.cheie} style={{ background: "var(--portocaliu)" }} aria-hidden="true" />
          {numeCreator}
        </span>
      </figcaption>
    </figure>
  );
}
