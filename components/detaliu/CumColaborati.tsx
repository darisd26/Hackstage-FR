// „Cum colaborați”: regulile scurte pentru brand, în trei grupe. Fiecare regulă are un marcaj text (CERE, EVITĂ, VERIFICĂ),
// nu doar culoare. Regulile vin calculate din date (lib/engine/colaborare.ts), fără AI.

import type { RegulaColaborare, TipRegula } from "@/lib/engine/colaborare";
import styles from "./detaliu.module.css";

const GRUPE: { tip: TipRegula; titlu: string; marcaj: string; gol: string }[] = [
  { tip: "cere", titlu: "Ce să-i ceri", marcaj: "CERE", gol: "Nicio recomandare de cerere pe baza datelor de acum." },
  { tip: "evita", titlu: "Ce să nu-i ceri", marcaj: "EVITĂ", gol: "Nimic de evitat în datele de acum." },
  { tip: "verifica", titlu: "Ce verifici înainte de contract", marcaj: "VERIFICĂ", gol: "Nimic de verificat în datele de acum." },
];

export function CumColaborati({ reguli }: { reguli: RegulaColaborare[] }) {
  return (
    <div className={styles.colaborare}>
      {GRUPE.map((g) => {
        const lista = reguli.filter((r) => r.tip === g.tip);
        return (
          <div key={g.tip} className={styles.grupaReguli}>
            <h4 className={styles.subtitlu}>{g.titlu}</h4>
            {lista.length === 0 ? (
              <p className={styles.mut}>{g.gol}</p>
            ) : (
              <ul className={styles.lista}>
                {lista.map((r) => (
                  <li key={r.text} className={styles.regula}>
                    <span className={`mono ${styles.marcaj} ${styles[`marcaj_${g.tip}`]}`}>{g.marcaj}</span>
                    <span className={styles.regulaCorp}>
                      <span>{r.text}</span>
                      <span className={styles.mut}>Sursa: {r.sursa}.</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
