"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import type { StareJob } from "@/lib/types";
import type { CreeazaSursa } from "./conexiune";
import { PasiAnalizaVizual } from "./PasiAnaliza";
import { pornesteAnaliza } from "./sursa";
import { esteTerminal, stareInitiala } from "./stare";
import { useProgresJob } from "./useProgresJob";
import styles from "./control.module.css";

export interface AnalizaCreatorProps {
  creatorId: string;
  /** Linkul spre raport, după ce analiza e gata. */
  hrefRaport?: (creatorId: string) => string;
  /** Pornește jobul și întoarce id-ul lui. Implicit: POST /api/jobs. */
  porneste?: (creatorId: string) => Promise<string>;
  creeazaSursa?: CreeazaSursa;
  pragLentMs?: number;
  pragCoadaMs?: number;
  maxIncercari?: number;
  intarzieMs?: (incercare: number) => number;
  /** Starea jobului (null înainte de pornire), ca ecranul să știe dacă e ocupat. */
  laFaza?: (faza: StareJob | null) => void;
}

/**
 * Butonul „Analizează” (singurul portocaliu de pe ecran) + pașii care se bifează.
 * Un ecran care o folosește nu mai pune alt buton principal.
 */
export function AnalizaCreator({
  creatorId,
  hrefRaport = (id) => `/potrivire?creator=${encodeURIComponent(id)}`,
  porneste = pornesteAnaliza,
  creeazaSursa,
  pragLentMs,
  pragCoadaMs,
  maxIncercari,
  intarzieMs,
  laFaza,
}: AnalizaCreatorProps) {
  const [jobId, setJobId] = useState<string | null>(null);
  const [pornesc, setPornesc] = useState(false);
  const [eroare, setEroare] = useState<string | null>(null);

  const { stare, conexiune, acum, reincearca } = useProgresJob(jobId, { creeazaSursa, maxIncercari, intarzieMs });
  const activ = jobId !== null && !esteTerminal(stare.faza);
  const gata = jobId !== null && stare.faza === "gata";

  useEffect(() => {
    laFaza?.(jobId ? stare.faza : null);
  }, [jobId, stare.faza, laFaza]);

  async function apasa() {
    setEroare(null);
    setPornesc(true);
    try {
      setJobId(await porneste(creatorId));
    } catch (e) {
      setEroare(e instanceof Error ? e.message : "Nu am putut porni analiza. Încearcă din nou.");
    } finally {
      setPornesc(false);
    }
  }

  const eticheta = pornesc
    ? "Pornesc…"
    : activ
      ? "Analizez…"
      : gata
        ? "Analiză gata"
        : jobId
          ? "Analizează din nou"
          : "Analizează";

  return (
    <div className={styles.analiza}>
      <div className={styles.actiuni}>
        <Button varianta="principal" onClick={apasa} disabled={pornesc || activ || gata}>
          {eticheta}
        </Button>
        {eroare ? (
          <p className={styles.eroare} role="alert">
            <span className={styles.eroareEticheta}>EROARE</span> {eroare}
          </p>
        ) : null}
      </div>
      {jobId ? (
        <PasiAnalizaVizual
          stare={stare}
          acum={acum}
          conexiune={conexiune}
          pragLentMs={pragLentMs}
          pragCoadaMs={pragCoadaMs}
          hrefRaport={hrefRaport(creatorId)}
          laReincearca={reincearca}
        />
      ) : (
        <PasiAnalizaVizual stare={stareInitiala("analiza_creator", 0)} acum={0} inactiv />
      )}
    </div>
  );
}
