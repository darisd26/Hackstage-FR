"use client";

import { useEffect, useState, type CSSProperties } from "react";
import styles from "./ui.module.css";

export interface ScoreBarProps {
  /** Eticheta componentei, ex. „Audiență”. */
  eticheta: string;
  /** Valoare între 0 și 1. */
  valoare: number;
  /** Indexul barei: întârzierea umplerii este index × --pas-bare. */
  intarziere?: number;
}

export function ScoreBar({ eticheta, valoare, intarziere = 0 }: ScoreBarProps) {
  const fractie = Math.min(1, Math.max(0, valoare));
  const procent = Math.round(fractie * 100);
  const [animat, setAnimat] = useState(false);

  // Umplerea pornește o singură dată, la montare, după un cadru (ca 0 să fie desenat întâi).
  useEffect(() => {
    const cadru = requestAnimationFrame(() => setAnimat(true));
    return () => cancelAnimationFrame(cadru);
  }, []);

  const stil: CSSProperties = {
    transform: `scaleX(${animat ? fractie : 0})`,
    transitionDelay: `calc(${Math.max(0, intarziere)} * var(--pas-bare))`,
  };

  return (
    <div className={styles.scoreBar}>
      <div className={styles.capat}>
        <span className={styles.eticheta}>{eticheta}</span>
        <span className={styles.valoare}>{procent}</span>
      </div>
      <div
        className={styles.pista}
        role="meter"
        aria-label={eticheta}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={procent}
        aria-valuetext={`${procent}%`}
      >
        <div className={styles.umplere} style={stil} />
      </div>
    </div>
  );
}
