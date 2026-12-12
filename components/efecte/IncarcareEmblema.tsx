// Animația de încărcare pentru conceptele de campanie (excepție decisă pe 12 decembrie 2026, vezi 03_design_ovrlap.md).
// Emblema OVRlap, plată: bucla brandului (indigo) și bucla creatorului (contur portocaliu) se suprapun și se
// distanțează ritmic, iar intersecția (potrivirea) se umple portocaliu. Toată emblema se rotește lent în 3D
// în jurul unei axe înclinate la 30°. Cu mișcare redusă rămâne logoul static, cu geometria lui obișnuită.

import { useId } from "react";
import styles from "./incarcare-emblema.module.css";

// Geometria logoului: r=30, centrele la 40 de unități una de alta.
const R = 30;
const CX_STANGA = 50;
const CX_DREAPTA = 90;
const CY = 40;

export function IncarcareEmblema({ marime = 160 }: { marime?: number }) {
  const id = `ie-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <div className={styles.cadru} style={{ width: marime }} aria-hidden="true">
      <div className={styles.axa}>
        <div className={styles.rotire}>
          <svg viewBox="0 0 140 80" className={styles.svg}>
            <defs>
              <clipPath id={id}>
                <circle cx={CX_STANGA} cy={CY} r={R} className={styles.brand} />
              </clipPath>
            </defs>
            <circle cx={CX_STANGA} cy={CY} r={R} fill="#3D348B" className={styles.brand} />
            <g clipPath={`url(#${id})`}>
              <circle cx={CX_DREAPTA} cy={CY} r={R} fill="#F35B04" className={styles.creator} />
            </g>
            <circle
              cx={CX_DREAPTA}
              cy={CY}
              r={R - 1}
              fill="none"
              stroke="#F35B04"
              strokeWidth={2}
              className={styles.creator}
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
