// Urmăritorii pe 12 luni, bare indigo. Saltul suspect (cea mai mare creștere dintr-o lună, de cel puțin 20%) e marcat
// portocaliu, cu cifra lui scrisă. Barele pornesc de la 0, ca înălțimea să nu exagereze.

import { fmtK, fmtProcent } from "@/lib/engine/format";
import styles from "./detaliu.module.css";

export const PRAG_SALT_PROCENT = 20;

export function saltSuspect(valori: number[]): { index: number; procent: number } | null {
  let best: { index: number; procent: number } | null = null;
  for (let i = 1; i < valori.length; i++) {
    const inainte = valori[i - 1]!;
    if (inainte <= 0) continue;
    const procent = ((valori[i]! - inainte) / inainte) * 100;
    if (procent >= PRAG_SALT_PROCENT && (!best || procent > best.procent)) best = { index: i, procent };
  }
  return best;
}

export function GraficLunar({ valori }: { valori: number[] }) {
  if (valori.length === 0) return null;
  const max = Math.max(...valori, 1);
  const salt = saltSuspect(valori);
  const rezumat = `Urmăritori pe ${valori.length} luni, de la ${fmtK(valori[0]!)} la ${fmtK(valori[valori.length - 1]!)}${
    salt ? `; salt de +${fmtProcent(salt.procent, 0)} în luna ${salt.index + 1}` : ""
  }.`;

  return (
    <figure className={styles.lunar}>
      <div className={styles.lunarBare} role="img" aria-label={rezumat}>
        {valori.map((v, i) => {
          const marcat = salt?.index === i;
          return (
            <div key={i} className={styles.lunarCol}>
              {marcat && salt && <span className={`mono ${styles.lunarSalt}`}>+{fmtProcent(salt.procent, 0)}</span>}
              <div
                className={`${styles.lunarBara} ${marcat ? styles.lunarBaraSalt : ""}`}
                style={{ height: `${Math.max(2, (v / max) * 100)}%` }}
              />
            </div>
          );
        })}
      </div>
      <figcaption className={styles.lunarAxa}>
        <span>acum {valori.length} luni: {fmtK(valori[0]!)}</span>
        <span>acum: {fmtK(valori[valori.length - 1]!)}</span>
      </figcaption>
      {salt && (
        <p className={styles.legendaItem}>
          <span className={`${styles.cheie} ${styles.cheiePortocaliu}`} aria-hidden="true" />
          Salt suspect: de la {fmtK(valori[salt.index - 1]!)} la {fmtK(valori[salt.index]!)} într-o lună.
        </p>
      )}
    </figure>
  );
}
