// Radarul tonului: brandul (indigo) vs. creatorul (portocaliu) pe cele 6 axe. SVG simplu, fără bibliotecă.
// Etichetele axelor sunt text HTML (nu SVG), ca să rămână la 16 px indiferent de lățimea panoului.

import { fmtNumar } from "@/lib/engine/format";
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

const C = 100;
const R = 80;

function punct(i: number, n: number, val: number): [number, number] {
  const unghi = (-90 + (360 / n) * i) * (Math.PI / 180);
  return [C + R * val * Math.cos(unghi), C + R * val * Math.sin(unghi)];
}

const poligon = (valori: number[]) =>
  valori
    .map((v, i) => punct(i, valori.length, Math.min(1, Math.max(0, v))).map((x) => x.toFixed(2)).join(","))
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
  const rezumat = axe
    .map((a, i) => `${NUME_AXA[a]}: ${numeBrand} ${fmtNumar(brand[i] ?? 0, 2)}, ${numeCreator} ${fmtNumar(creator[i] ?? 0, 2)}`)
    .join("; ");

  return (
    <figure className={styles.radar}>
      <div className={styles.radarCadru}>
        <svg viewBox="0 0 200 200" className={styles.radarSvg} role="img" aria-label={`Radarul tonului. ${rezumat}`} focusable="false">
          {[0.25, 0.5, 0.75, 1].map((k) => (
            <polygon key={k} points={poligon(Array(n).fill(k))} className={styles.radarGrila} />
          ))}
          {axe.map((a, i) => {
            const [x, y] = punct(i, n, 1);
            return <line key={a} x1={C} y1={C} x2={x} y2={y} className={styles.radarGrila} />;
          })}
          <polygon points={poligon(brand)} className={styles.radarBrand} />
          <polygon points={poligon(creator)} className={styles.radarCreator} />
        </svg>
        {axe.map((a, i) => {
          const unghi = (-90 + (360 / n) * i) * (Math.PI / 180);
          const x = ((C + 96 * Math.cos(unghi)) / 200) * 100;
          const y = ((C + 96 * Math.sin(unghi)) / 200) * 100;
          return (
            <span key={a} className={styles.radarEticheta} style={{ left: `${x}%`, top: `${y}%` }}>
              {NUME_AXA[a]}
            </span>
          );
        })}
      </div>
      <figcaption className={styles.legenda}>
        <span className={styles.legendaItem}>
          <span className={`${styles.cheie} ${styles.cheieIndigo}`} aria-hidden="true" />
          {numeBrand} (brand)
        </span>
        <span className={styles.legendaItem}>
          <span className={`${styles.cheie} ${styles.cheiePortocaliu}`} aria-hidden="true" />
          {numeCreator} (creator)
        </span>
      </figcaption>
    </figure>
  );
}
