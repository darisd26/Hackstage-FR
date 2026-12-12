"use client";
// Ecranul 6 · conceptul de campanie (P4). Cere POST /api/campaign la intrare și desenează stările:
// se încarcă (text scurt + blocuri schelet, fără spinner), AI lent (după 8 s), eroare cu „Încearcă din nou”, gata.

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { BadgeDateFictive, BadgeGeneratCuAI, Button, Card } from "@/components/ui";
import { citesteAmprenta } from "@/lib/amprenta/sesiune";
import type { ConceptCampanie } from "@/lib/types";
import { BlocConcept } from "./BlocConcept";
import { textConcepte } from "./text-concept";
import styles from "./campanie.module.css";

const PRAG_LENT_MS = 8000;

export interface EcranCampanieProps {
  brand_id: string;
  creator_id: string;
  numeBrand: string;
  handleCreator: string;
  platforma: string;
  /** cheia rețelei (tiktok | instagram | youtube) trimisă la server */
  retea?: string;
}

type Stare =
  | { tip: "incarca" }
  | { tip: "eroare"; mesaj: string }
  | { tip: "gata"; concept: ConceptCampanie };

async function copiaza(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const t = document.createElement("textarea");
      t.value = text;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(t);
      return ok;
    } catch {
      return false;
    }
  }
}

export function EcranCampanie({ brand_id, creator_id, numeBrand, handleCreator, platforma, retea }: EcranCampanieProps) {
  const [stare, setStare] = useState<Stare>({ tip: "incarca" });
  const [lent, setLent] = useState(false);
  const [copiat, setCopiat] = useState<"nu" | "da" | "esec">("nu");
  const [incercare, setIncercare] = useState(0);
  const timerCopiat = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [numeAfisat, setNumeAfisat] = useState(numeBrand || "Brandul tău");

  useEffect(() => {
    const ac = new AbortController();
    const timerLent = setTimeout(() => setLent(true), PRAG_LENT_MS);
    // brand din afara demo-ului: amprenta lui e în sesiunea browserului și o trimitem serverului
    const salvata = citesteAmprenta();
    const amprenta = salvata && salvata.id === brand_id ? salvata : undefined;
    if (amprenta && !numeBrand) setNumeAfisat(amprenta.nume);
    (async () => {
      try {
        const r = await fetch("/api/campaign", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ brand_id, creator_id, retea, amprenta }),
          signal: ac.signal,
        });
        const corp = await r.json().catch(() => null);
        if (!r.ok) {
          const mesaj =
            r.status === 503
              ? "Serviciul AI nu e pornit pentru această pereche. Încearcă perechea din demo sau cere ajutor echipei."
              : (corp?.mesaj as string | undefined) || "Conceptele nu s-au putut scrie acum.";
          setStare({ tip: "eroare", mesaj });
          return;
        }
        setStare({ tip: "gata", concept: corp as ConceptCampanie });
      } catch (e) {
        if (ac.signal.aborted) return;
        setStare({ tip: "eroare", mesaj: "Nu am putut ajunge la server. Verifică conexiunea și încearcă din nou." });
      } finally {
        clearTimeout(timerLent);
      }
    })();
    return () => {
      ac.abort();
      clearTimeout(timerLent);
    };
  }, [brand_id, creator_id, incercare]);

  useEffect(() => () => clearTimeout(timerCopiat.current), []);

  const reincearca = useCallback(() => {
    setStare({ tip: "incarca" });
    setLent(false);
    setIncercare((n) => n + 1);
  }, []);

  const titluCopiere = `${numeAfisat} × ${handleCreator}`;
  const copiaza3 = useCallback(async () => {
    if (stare.tip !== "gata") return;
    const ok = await copiaza(textConcepte(stare.concept, titluCopiere));
    setCopiat(ok ? "da" : "esec");
    clearTimeout(timerCopiat.current);
    timerCopiat.current = setTimeout(() => setCopiat("nu"), 2500);
  }, [stare, titluCopiere]);

  const gata = stare.tip === "gata" ? stare.concept : null;

  return (
    <main className={styles.ecran}>
      <header className={`${styles.bara} bara-plutitoare`}>
        <Logo inaltime={32} />
        <BadgeDateFictive />
      </header>

      <Link href="/potrivire" className={styles.inapoi}>
        <span aria-hidden="true">←</span> Înapoi la top 5
      </Link>

      <section className={styles.antet} aria-labelledby="titlu-campanie">
        <div className={styles.antetText}>
          <p className={`mono ${styles.eticheta}`}>Conceptul de campanie</p>
          <h1 id="titlu-campanie" className={styles.titlu}>
            {numeAfisat} <span className={styles.x}>×</span> {handleCreator}
          </h1>
          <p className={styles.meta}>
            Trei idei de clip pentru {platforma}, scrise pe tonul creatorului și în limitele brandului.
          </p>
          <div className={styles.randBadge}>
            <BadgeGeneratCuAI />
          </div>
        </div>
        <div className={styles.actiune}>
          <Button varianta="principal" onClick={copiaza3} disabled={!gata}>
            {copiat === "da" ? "Copiat" : "Copiază conceptul"}
          </Button>
          <p className={styles.stareCopiere} role="status" aria-live="polite">
            {copiat === "da" && "Textul celor 3 concepte e în clipboard."}
            {copiat === "esec" && "Nu am putut copia. Selectează textul și copiază-l manual."}
          </p>
        </div>
      </section>

      {stare.tip === "incarca" && (
        <section aria-busy="true" aria-live="polite" className={styles.aparitie}>
          <p className={styles.stareText}>Scriu conceptele…</p>
          {lent && <p className={`${styles.stareText} ${styles.lent}`}>Durează mai mult decât de obicei…</p>}
          <div className={styles.lista} aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <Card key={i} className={styles.schelet}>
                <div className={styles.barSchelet} style={{ width: "30%" }} />
                <div className={styles.barSchelet} style={{ width: "60%", height: 32 }} />
                <div className={styles.barSchelet} style={{ width: "90%", height: 56 }} />
                <div className={styles.barSchelet} style={{ width: "75%" }} />
              </Card>
            ))}
          </div>
        </section>
      )}

      {stare.tip === "eroare" && (
        <section className={`${styles.eroare} ${styles.aparitie}`} role="alert">
          <h2 className={styles.titluEroare}>Conceptele nu s-au scris</h2>
          <p>{stare.mesaj}</p>
          <div className={styles.randButoane}>
            <Button varianta="secundar" onClick={reincearca}>
              Încearcă din nou
            </Button>
            <Link href="/potrivire" className={styles.legaturaFantoma}>
              Înapoi la top 5
            </Link>
          </div>
        </section>
      )}

      {gata && (
        <>
          <section aria-label="Cele 3 concepte" className={styles.sectiune}>
            <ol className={styles.lista}>
              {gata.concepte.map((c, i) => (
                <li key={i}>
                  <BlocConcept concept={c} numar={i + 1} index={i} />
                </li>
              ))}
            </ol>
          </section>

          <section className={`${styles.final} ${styles.aparitie}`} style={{ ["--i" as string]: 3 }}>
            <Card className={styles.cardFinal}>
              <h2 className={styles.titluFinal}>Când să postezi</h2>
              <p>{gata.cand_sa_posteze}</p>
            </Card>
            <Card className={styles.cardFinal}>
              <h2 className={styles.titluFinal}>Ce urmărim (KPI)</h2>
              <ul className={styles.kpi}>
                {gata.kpi.map((k) => (
                  <li key={k}>{k}</li>
                ))}
              </ul>
            </Card>
          </section>
        </>
      )}
    </main>
  );
}
