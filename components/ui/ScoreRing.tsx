"use client";

import { useEffect, useState } from "react";
import styles from "./ui.module.css";

/** Durata numărătorii și a arcului. Trebuie să fie egală cu --durata-scor (900 ms) din globals.css. */
const DURATA_SCOR_MS = 900;

export interface ScoreRingProps {
  /** Scor între 0 și 100. */
  scor: number;
  /** Diametrul în px. Implicit 160. */
  marime?: number;
}

/**
 * Inelul scorului. Numără de la 0 la scor și umple arcul în același timp, la montare.
 * Cu prefers-reduced-motion arată direct valoarea finală.
 */
export function ScoreRing({ scor, marime = 160 }: ScoreRingProps) {
  const tinta = Math.min(100, Math.max(0, scor));
  const [afisat, setAfisat] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAfisat(tinta);
      return;
    }
    let cadru = 0;
    const inceput = performance.now();
    const pas = (acum: number) => {
      const t = Math.min(1, (acum - inceput) / DURATA_SCOR_MS);
      // ease-out (cubic), apropiat de --ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      setAfisat(tinta * eased);
      if (t < 1) cadru = requestAnimationFrame(pas);
    };
    cadru = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(cadru);
  }, [tinta]);

  const grosime = Math.round(marime * 0.07);
  const raza = (marime - grosime) / 2;
  const lungime = 2 * Math.PI * raza;
  const centru = marime / 2;
  const dimensiune = marime / 160;
  // Sub 100px eticheta „% MATCH” (14px mono, fixă) nu mai încape în cerc: rămâne doar „%”.
  const compact = marime < 100;

  return (
    <div
      className={styles.inel}
      style={{ width: marime, height: marime }}
      role="img"
      aria-label={`Scor de potrivire: ${Math.round(tinta)} din 100`}
    >
      <svg className={styles.svg} viewBox={`0 0 ${marime} ${marime}`} aria-hidden="true" focusable="false">
        <g transform={`rotate(-90 ${centru} ${centru})`}>
          <circle className={styles.fond} cx={centru} cy={centru} r={raza} strokeWidth={grosime} />
          <circle
            className={styles.arc}
            cx={centru}
            cy={centru}
            r={raza}
            strokeWidth={grosime}
            strokeDasharray={lungime}
            strokeDashoffset={lungime * (1 - afisat / 100)}
          />
        </g>
      </svg>
      <div className={styles.centru} aria-hidden="true">
        <span
          className={styles.numar}
          style={{ fontSize: `calc(var(--scor-mare) * ${dimensiune})` }}
        >
          {Math.round(afisat)}
        </span>
        <span className={styles.sufix}>{compact ? "%" : "% MATCH"}</span>
      </div>
    </div>
  );
}
