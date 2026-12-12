"use client";

import { Badge, RiskLight } from "@/components/ui";
import { formatNumar } from "@/lib/analiza/format";
import type { CreatorLiveUi } from "./creatori";
import styles from "./control.module.css";

export interface ListaCreatoriProps {
  creatori: CreatorLiveUi[];
  selectat: string | null;
  laSelectie: (id: string) => void;
  dezactivat?: boolean;
}

/** Lista creatorilor live, ca grup de opțiuni (tastatura merge cu săgețile). Nu are butoane portocalii. */
export function ListaCreatori({ creatori, selectat, laSelectie, dezactivat = false }: ListaCreatoriProps) {
  return (
    <fieldset className={styles.lista} disabled={dezactivat}>
      <legend className={styles.listaTitlu}>Creatori live ({formatNumar(creatori.length)})</legend>
      {creatori.map((c) => (
        <label key={c.id} className={styles.optiune}>
          <input
            type="radio"
            name="creator-live"
            className={styles.optiuneInput}
            checked={selectat === c.id}
            onChange={() => laSelectie(c.id)}
          />
          <span className={styles.optiuneCard}>
            <span className={styles.avatar} aria-hidden="true">
              {c.initiale}
            </span>
            <span className={styles.optiuneCorp}>
              <span className={styles.optiuneNume}>{c.nume_afisat}</span>
              <span className={styles.optiuneHandle}>{c.handle}</span>
              <span className={styles.optiuneMeta}>
                {[
                  c.nisa_afisata,
                  c.oras,
                  c.platforma,
                  c.urmaritori !== null ? `${formatNumar(c.urmaritori)} urmăritori` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
              <span className={styles.optiuneStare}>
                {c.analizat ? <Badge varianta="indigo">Analizat</Badge> : <Badge>Neanalizat</Badge>}
              </span>
              {c.risc ? <RiskLight semafor={c.risc.semafor} motiv={c.risc.motiv} /> : null}
            </span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
