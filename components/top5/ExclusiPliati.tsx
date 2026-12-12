"use client";

// Creatorii excluși (Susținere 4 din anexe/09): fiecare apare întâi deschis, cu dovada, apoi se pliază pe un rând
// pe care motivul rămâne vizibil. Se poate redeschide. Cu prefers-reduced-motion pornește direct pliat.

import { useEffect, useState } from "react";
import type { CreatorExclus, MotivExclus } from "@/lib/types";
import styles from "./top5.module.css";

const MOTIV: Record<MotivExclus, string> = {
  platforma: "Platformă",
  linie_rosie: "Linie roșie",
  linia_lui_rosie: "Linia lui roșie",
  exclusivitate: "Exclusivitate",
  buget: "Buget",
  geografie: "Geografie",
};

/** cât stă deschis înainte să se plieze: după ce apar cardurile și numără scorurile */
const PLIERE_DUPA_MS = 1400;

function RandExclus({ e, deschisInitial }: { e: CreatorExclus; deschisInitial: boolean }) {
  const [deschis, setDeschis] = useState(deschisInitial);

  useEffect(() => {
    if (!deschisInitial) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDeschis(false);
      return;
    }
    const t = window.setTimeout(() => setDeschis(false), PLIERE_DUPA_MS);
    return () => window.clearTimeout(t);
  }, [deschisInitial]);

  return (
    <li className={styles.exclus}>
      <button
        type="button"
        className={styles.exclusCap}
        aria-expanded={deschis}
        onClick={() => setDeschis((d) => !d)}
      >
        <span className={`mono ${styles.exclusHandle}`}>{e.handle}</span>
        <span className={`mono ${styles.exclusMotiv}`}>{MOTIV[e.motiv]}</span>
        <span className={styles.exclusText}>{e.text}</span>
      </button>
      <div className={styles.pliabil} data-deschis={deschis}>
        <div className={styles.pliabilInterior}>
          <p className={styles.dovada}>
            <span className={`mono ${styles.eticheta}`}>Dovada</span> „{e.dovada}”
          </p>
        </div>
      </div>
    </li>
  );
}

export function ExclusiPliati({ exclusi }: { exclusi: CreatorExclus[] }) {
  if (exclusi.length === 0) return null;
  return (
    <section className={styles.sectiune} aria-labelledby="titlu-exclusi">
      <h2 id="titlu-exclusi" className={styles.titluSectiune}>
        Excluși <span className={`mono ${styles.numar}`}>{exclusi.length}</span>
      </h2>
      <p className={styles.explicatie}>Nu trec de filtrele dure. Se vede doar primul filtru care pică.</p>
      <ul className={styles.listaExclusi}>
        {exclusi.map((e, i) => (
          <RandExclus key={e.creator_id} e={e} deschisInitial={i < 3} />
        ))}
      </ul>
    </section>
  );
}
