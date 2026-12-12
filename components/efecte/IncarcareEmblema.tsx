// Animația de încărcare pentru conceptele de campanie (excepție decisă pe 12 decembrie 2026, vezi 03_design_ovrlap.md).
// Când sunt depărtate, cele două bucle sunt sfere: brandul indigo, creatorul portocaliu, cu lumină și umbră.
// Pe măsură ce se apropie se aplatizează, iar la suprapunere devin emblema plată OVRlap: indigo, contur
// portocaliu și intersecția (potrivirea) plină portocaliu. Apoi se depărtează și redevin sfere.
// Fără rotire în 3D, deci cercurile rămân mereu rotunde și nu devin elipse.
// Cu mișcare redusă rămâne logoul static, plat, cu geometria lui obișnuită.

import { useId } from "react";
import styles from "./incarcare-emblema.module.css";

// Geometria logoului: r=30, centrele la 40 de unități una de alta.
const R = 30;
const CX_STANGA = 50;
const CX_DREAPTA = 90;
const CY = 40;

export function IncarcareEmblema({ marime = 160 }: { marime?: number }) {
  const baza = `ie-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const clip = `${baza}-clip`;
  const lumina = `${baza}-lumina`;
  return (
    <div className={styles.cadru} style={{ width: marime }} aria-hidden="true">
      <svg viewBox="0 0 140 80" className={styles.svg}>
        <defs>
          <clipPath id={clip}>
            <circle cx={CX_STANGA} cy={CY} r={R} className={styles.brand} />
          </clipPath>
          {/* lumina și umbra sferei: pată luminoasă sus-stânga, margine întunecată */}
          <radialGradient id={lumina} cx="50%" cy="50%" r="50%" fx="34%" fy="30%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.6} />
            <stop offset="42%" stopColor="#FFFFFF" stopOpacity={0} />
            <stop offset="78%" stopColor="#000000" stopOpacity={0.12} />
            <stop offset="100%" stopColor="#000000" stopOpacity={0.42} />
          </radialGradient>
        </defs>

        {/* brandul: cercul plat + volumul care dispare la suprapunere */}
        <circle cx={CX_STANGA} cy={CY} r={R} fill="#3D348B" className={styles.brand} />
        <circle cx={CX_STANGA} cy={CY} r={R} fill={`url(#${lumina})`} className={styles.volumBrand} />

        {/* intersecția (potrivirea), mereu portocalie */}
        <g clipPath={`url(#${clip})`}>
          <circle cx={CX_DREAPTA} cy={CY} r={R} fill="#F35B04" className={styles.creator} />
        </g>

        {/* creatorul: corpul sferei și volumul dispar la suprapunere, rămâne conturul */}
        <circle cx={CX_DREAPTA} cy={CY} r={R} fill="#F35B04" className={styles.corpCreator} />
        <circle cx={CX_DREAPTA} cy={CY} r={R} fill={`url(#${lumina})`} className={styles.volumCreator} />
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
  );
}
