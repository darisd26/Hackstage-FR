"use client";

// Conceptul de campanie (P4) în panou. Nu se cere nimic până nu apasă omul „Arată conceptul” (butonul secundar, nu portocaliu).
// Stările: gol (buton) → se încarcă (schelet) → gata (3 concepte, când să postezi, KPI, „Generat cu AI”) sau eroare.

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BlocConcept } from "@/components/campanie/BlocConcept";
import { BadgeGeneratCuAI, Button } from "@/components/ui";
import { citesteAmprenta } from "@/lib/amprenta/sesiune";
import type { ConceptCampanie } from "@/lib/types";
import styles from "./detaliu.module.css";

type Stare =
  | { tip: "gol" }
  | { tip: "incarca" }
  | { tip: "eroare"; mesaj: string }
  | { tip: "gata"; concept: ConceptCampanie };

const MESAJ_503 =
  "Serviciul AI nu e pornit pe server (lipsește cheia API), iar pentru această pereche nu avem un concept pregătit din timp. Perechile din demo se încarcă fără AI; pentru aceasta cere ajutor echipei.";

export function ConceptInPanou({ brandId, creatorId }: { brandId: string; creatorId: string }) {
  const [stare, setStare] = useState<Stare>({ tip: "gol" });
  const control = useRef<AbortController | null>(null);

  useEffect(() => () => control.current?.abort(), []);

  const incarca = useCallback(async () => {
    control.current?.abort();
    const ac = new AbortController();
    control.current = ac;
    setStare({ tip: "incarca" });
    try {
      const r = await fetch("/api/campaign", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // brand din afara demo-ului: trimitem și amprenta lui din sesiune, altfel serverul nu îl cunoaște
        body: JSON.stringify({
          brand_id: brandId,
          creator_id: creatorId,
          amprenta: (() => {
            const s = citesteAmprenta();
            return s && s.id === brandId ? s : undefined;
          })(),
        }),
        signal: ac.signal,
      });
      const corp = await r.json().catch(() => null);
      if (!r.ok) {
        const mesaj = r.status === 503 ? MESAJ_503 : (corp?.mesaj as string | undefined) || "Conceptele nu s-au putut scrie acum.";
        setStare({ tip: "eroare", mesaj });
        return;
      }
      setStare({ tip: "gata", concept: corp as ConceptCampanie });
    } catch {
      if (ac.signal.aborted) return;
      setStare({ tip: "eroare", mesaj: "Nu am putut ajunge la server. Verifică conexiunea și încearcă din nou." });
    }
  }, [brandId, creatorId]);

  const href = `/campanie?brand=${encodeURIComponent(brandId)}&creator=${encodeURIComponent(creatorId)}`;

  return (
    <div className={styles.concept}>
      {stare.tip === "gol" && (
        <>
          <p className={styles.mut}>Trei idei de clip pentru perechea asta, scrise cu AI, cu hook, scenariu, sunet și când să postezi.</p>
          <div>
            <Button varianta="secundar" onClick={incarca}>
              Arată conceptul
            </Button>
          </div>
        </>
      )}

      {stare.tip === "incarca" && (
        <div className={styles.schelet} aria-busy="true" aria-label="Se scrie conceptul de campanie">
          <p className={styles.mut}>Se scriu conceptele…</p>
          {[0, 1].map((i) => (
            <div key={i} className={styles.sceletSectiune}>
              <div className={`${styles.sceletBloc} ${styles.sceletTitlu}`} />
              <div className={styles.sceletBloc} />
              <div className={`${styles.sceletBloc} ${styles.sceletScurt}`} />
            </div>
          ))}
        </div>
      )}

      {stare.tip === "eroare" && (
        <div className={styles.eroare} role="alert">
          <p>{stare.mesaj}</p>
          <Button varianta="secundar" onClick={incarca}>
            Încearcă din nou
          </Button>
        </div>
      )}

      {stare.tip === "gata" && (
        <>
          <div className={styles.conceptCap}>
            <BadgeGeneratCuAI />
            <Link href={href} className={styles.linkEcran}>
              Deschide pe tot ecranul
            </Link>
          </div>
          {stare.concept.concepte.map((c, i) => (
            <BlocConcept key={c.titlu} concept={c} numar={i + 1} index={i} />
          ))}
          <div className={styles.conceptInfo}>
            <h4 className={styles.subtitlu}>Când să postezi</h4>
            <p>{stare.concept.cand_sa_posteze}</p>
          </div>
          <div className={styles.conceptInfo}>
            <h4 className={styles.subtitlu}>KPI de urmărit</h4>
            <ul className={styles.kpi}>
              {stare.concept.kpi.map((k) => (
                <li key={k} className={`mono ${styles.kpiItem}`}>
                  {k}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
