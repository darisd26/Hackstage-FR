// Semnătura vizuală (ecranul 5): bucla brandului (indigo) și bucla creatorului (portocaliu) se apropie și se suprapun,
// iar zona comună se umple portocaliu plin, cu scorul pe ea. Forma fiecărei bucle vine din tonul ei (6 axe),
// suprapunerea vine din scor. Se animă o singură dată, doar transform și opacity (vezi detaliu.module.css).

import { useId } from "react";
import { construiesteSemnatura } from "@/lib/semnatura/forma";
import styles from "./detaliu.module.css";

const LATIME = 480;
const INALTIME = 250;

export interface SemnaturaProps {
  /** tonul brandului, 6 valori 0–1 (radar.brand) */
  brand: number[];
  /** tonul creatorului, 6 valori 0–1 (radar.creator) */
  creator: number[];
  scor: number;
  numeBrand: string;
  numeCreator: string;
}

export function Semnatura({ brand, creator, scor, numeBrand, numeCreator }: SemnaturaProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const clipId = `clip-brand-${id}`;
  const s = construiesteSemnatura({ brand, creator, scor, latime: LATIME, inaltime: INALTIME });

  return (
    <figure className={styles.semnatura}>
      <svg
        viewBox={`0 0 ${LATIME} ${INALTIME}`}
        className={styles.semnaturaSvg}
        role="img"
        aria-label={`Semnătura potrivirii: bucla brandului ${numeBrand} și bucla creatorului ${numeCreator} se suprapun; zona comună arată ${scor}% potrivire.`}
        focusable="false"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={s.caleBrand} />
          </clipPath>
        </defs>
        <g className={styles.buclaBrand}>
          <path d={s.caleBrand} className={styles.formaBrand} />
        </g>
        <g className={styles.buclaCreator}>
          <path d={s.caleCreator} className={styles.formaCreator} />
        </g>
        {/* zona comună: creatorul decupat cu bucla brandului; apare după ce buclele ajung la loc */}
        <g className={styles.intersectie}>
          <path d={s.caleCreator} clipPath={`url(#${clipId})`} className={styles.formaIntersectie} />
        </g>
        <text x={s.centruIntersectie[0]} y={s.centruIntersectie[1]} textAnchor="middle" dominantBaseline="central" className={styles.scorSemnatura}>
          {scor}%
        </text>
      </svg>
      <figcaption className={styles.legendaSemnatura}>Brandul (indigo) · Creatorul (portocaliu) · Zona comună = potrivirea</figcaption>
    </figure>
  );
}
