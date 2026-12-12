// Emblema OVRlap în 3D ușor: straturi plane puse la adâncimi diferite într-o scenă CSS cu perspectivă.
// Bucla brandului (indigo) stă în spate, bucla creatorului (contur portocaliu) la mijloc, iar intersecția,
// singura zonă portocalie plină, vine cel mai în față. Scena plutește lent și se înclină după cursor
// (atributul data-inclinare, tratat de components/efecte/Efecte.tsx). Fără JavaScript sau cu mișcare redusă,
// rămâne o emblemă statică, corectă.

import styles from "./emblema3d.module.css";

type Props = {
  /** Etichetele mono de lângă bucle. */
  etichete?: boolean;
  className?: string;
};

// Geometria e cea a logoului (r=30, centre la 40 unități): două cercuri egale, decalate cu 4/3 din rază.
const R = 140;
const CX_STANGA = 250 - (R * 2) / 3;
const CX_DREAPTA = 250 + (R * 2) / 3;
const CY = 200;

export function Emblema3D({ etichete = true, className }: Props) {
  return (
    <div className={[styles.cadru, className].filter(Boolean).join(" ")} data-inclinare="16" aria-hidden="true">
      <div className={styles.plutire}>
        <div className={styles.scena}>
          {/* umbra de pe „podea” */}
          <div className={`${styles.strat} ${styles.umbra}`} />

          {/* inelele de ghidaj, cel mai în spate */}
          <svg className={`${styles.strat} ${styles.ghidaj}`} viewBox="0 0 500 400">
            <circle cx={250} cy={CY} r={236} />
            <circle cx={250} cy={CY} r={212} strokeDasharray="2 10" />
          </svg>

          {/* bucla brandului */}
          <svg className={`${styles.strat} ${styles.brand}`} viewBox="0 0 500 400">
            <defs>
              <radialGradient id="e3d-brand" cx="38%" cy="32%" r="80%">
                <stop offset="0%" stopColor="#8B80E8" />
                <stop offset="55%" stopColor="#4B41A6" />
                <stop offset="100%" stopColor="#2A2368" />
              </radialGradient>
            </defs>
            <circle cx={CX_STANGA} cy={CY} r={R} fill="url(#e3d-brand)" />
            <circle cx={CX_STANGA} cy={CY} r={R - 1} className={styles.muchie} />
          </svg>

          {/* bucla creatorului: doar contur și o perdea foarte fină, ca portocaliul să rămână puțin */}
          <svg className={`${styles.strat} ${styles.creator}`} viewBox="0 0 500 400">
            <circle cx={CX_DREAPTA} cy={CY} r={R} className={styles.perdea} />
            <circle cx={CX_DREAPTA} cy={CY} r={R - 1} className={styles.contur} />
          </svg>

          {/* intersecția = potrivirea, portocaliu plin, cel mai aproape de privitor */}
          <svg className={`${styles.strat} ${styles.lentila}`} viewBox="0 0 500 400">
            <defs>
              <clipPath id="e3d-lentila">
                <circle cx={CX_STANGA} cy={CY} r={R} />
              </clipPath>
              <radialGradient id="e3d-lumina" cx="40%" cy="30%" r="75%">
                <stop offset="0%" stopColor="#FF8A3D" />
                <stop offset="60%" stopColor="#F35B04" />
                <stop offset="100%" stopColor="#C94600" />
              </radialGradient>
            </defs>
            <circle cx={CX_DREAPTA} cy={CY} r={R} clipPath="url(#e3d-lentila)" fill="url(#e3d-lumina)" />
          </svg>

          {/* reflexia care urmărește cursorul */}
          <div className={`${styles.strat} ${styles.luciu}`} />

          {etichete && (
            <>
              <span className={`${styles.eticheta} ${styles.etBrand}`}>Brandul</span>
              <span className={`${styles.eticheta} ${styles.etCreator}`}>Creatorul</span>
              <span className={`${styles.eticheta} ${styles.etPotrivire}`}>Potrivirea</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
