// Cardul unui creator pe ecranul 4: inelul de scor, semaforul cu motiv, „de ce”, barele A/V/P/I/B,
// predicția cu interval, costul și valorile comune. Datele vin gata calculate de motor (RezultatPotrivire).

import type { CSSProperties } from "react";
import { ButonDetalii } from "@/components/detaliu/ButonDetalii";
import { Badge, Card, RiskLight, ScoreBar, ScoreRing } from "@/components/ui";
import { fmtEur, fmtK, fmtNumar, fmtNumarFix, fmtProcent } from "@/lib/engine/format";
import type { PotrivireCreator } from "@/lib/types";
import { ButonConcept } from "./ButonConcept";
import styles from "./top5.module.css";

const COMPONENTE = [
  { cheie: "A", eticheta: "Audiență" },
  { cheie: "V", eticheta: "Valori" },
  { cheie: "P", eticheta: "Performanță" },
  { cheie: "I", eticheta: "Integritate" },
  { cheie: "B", eticheta: "Buget" },
] as const;

const PLATFORME: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };

export interface CardCreatorProps {
  creator: PotrivireCreator;
  /** brandul pentru care s-a calculat potrivirea (detaliul și conceptul se cer pe pereche) */
  brandId: string;
  /** locul în listă (1 = primul); null la semnalați */
  loc: number | null;
  /** ordinea de apariție pe ecran (cardurile apar la 40 ms unul de altul) */
  index: number;
  /** doar cardul cu singurul buton portocaliu de pe ecran */
  /** arată butonul „Fă conceptul de campanie” */
  cuButonPrincipal?: boolean;
  /** culoarea lui: portocaliu doar la primul creator cu risc scăzut */
  variantaConcept?: "principal" | "secundar";
}

export function CardCreator({
  creator: c,
  brandId,
  loc,
  index,
  cuButonPrincipal = false,
  variantaConcept = "principal",
}: CardCreatorProps) {
  const p = c.predictie;
  const platforma = PLATFORME[c.platforma] ?? c.platforma;

  return (
    <article className={styles.aparitie} style={{ "--i": index } as CSSProperties} aria-label={`${c.nume_afisat}, scor ${c.scor}`}>
      <Card className={`${styles.card} card-3d`} data-inclinare="2.5">
        <div className={styles.coloanaScor}>
          {loc !== null && <span className={`mono ${styles.loc}`}>{String(loc).padStart(2, "0")}</span>}
          <ScoreRing scor={c.scor} marime={136} />
        </div>

        <div className={styles.coloanaMijloc}>
          <header className={styles.identitate}>
            <span className={styles.initiale} aria-hidden="true">
              {c.initiale}
            </span>
            <div>
              <h3 className={styles.nume}>{c.nume_afisat}</h3>
              <p className={`mono ${styles.meta}`}>
                {c.handle} · {c.nisa} · {platforma} · {fmtK(c.urmaritori)} urmăritori
                {c.er !== null ? ` · ER ${fmtProcent(c.er)}` : " · like-uri ascunse"}
              </p>
            </div>
          </header>

          <RiskLight semafor={c.semafor} motiv={c.semafor_motiv} />

          <p className={styles.deCe}>{c.de_ce}</p>

          {c.atentie && c.atentie !== c.semafor_motiv && (
            <p className={styles.atentie}>
              <span className={`mono ${styles.eticheta}`}>Atenție</span> {c.atentie}
            </p>
          )}

          {c.semne.length > 0 && (
            <ul className={styles.semne} aria-label="Semnele găsite">
              {c.semne.map((s) => (
                <li key={s.cod}>{s.text}</li>
              ))}
            </ul>
          )}

          <div className={styles.bare}>
            {COMPONENTE.map((k, i) => (
              <ScoreBar key={k.cheie} eticheta={k.eticheta} valoare={c.componente[k.cheie]} intarziere={i} />
            ))}
          </div>

          {c.valori_comune.length > 0 && (
            <div className={styles.valori}>
              <span className={`mono ${styles.eticheta}`}>Valori comune</span>
              <div className={styles.listaBadge}>
                {c.valori_comune.map((v) => (
                  <Badge key={v} varianta="indigo">
                    {v}
                  </Badge>
                ))}
              </div>
            </div>
          )}

        </div>

        <aside className={styles.coloanaDreapta}>
          <dl className={styles.cifre}>
            <div>
              <dt className={`mono ${styles.eticheta}`}>Vizualizări estimate</dt>
              <dd className={`mono ${styles.cifraMare}`}>
                {p.vizualizari !== null ? `~${fmtK(p.vizualizari)}` : "necunoscut"}
              </dd>
              {p.min !== null && p.max !== null && (
                <dd className={`mono ${styles.cifraMica}`}>
                  {fmtK(p.min)}–{fmtK(p.max)} (± {fmtNumar(p.interval_procent)}%)
                </dd>
              )}
            </div>
            <div>
              <dt className={`mono ${styles.eticheta}`}>Onorariu</dt>
              <dd className={`mono ${styles.cifraMedie}`}>{fmtEur(c.onorariu_eur)}</dd>
            </div>
            <div>
              <dt className={`mono ${styles.eticheta}`}>Cost</dt>
              <dd className={`mono ${styles.cifraMica}`}>
                {c.cost_pe_vizualizare_eur !== null ? `${fmtNumarFix(c.cost_pe_vizualizare_eur, 3)} € / vizualizare` : "necunoscut"}
              </dd>
              {c.cost_la_1000_eur !== null && (
                <dd className={`mono ${styles.cifraMica}`}>{fmtNumarFix(c.cost_la_1000_eur, 1)} € la 1.000</dd>
              )}
            </div>
          </dl>

          <div className={styles.actiuni}>
            {cuButonPrincipal && <ButonConcept brandId={brandId} creatorId={c.creator_id} retea={c.platforma} varianta={variantaConcept} />}
            <ButonDetalii creator={c} brandId={brandId} />
          </div>
        </aside>
      </Card>
    </article>
  );
}
