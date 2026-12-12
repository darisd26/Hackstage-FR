import type { CSSProperties } from "react";
import { Card } from "@/components/ui";
import type { ConceptCampanie } from "@/lib/types";
import styles from "./campanie.module.css";

type Concept = ConceptCampanie["concepte"][number];

/** Cadrele vin uneori cu „Cadru 1:” în față; numărul e deja desenat lângă text. */
function faraPrefix(cadru: string): string {
  return cadru.replace(/^Cadru(ul)? \d+:\s*/i, "");
}

export function BlocConcept({ concept, numar, index }: { concept: Concept; numar: number; index: number }) {
  return (
    <Card className={`${styles.concept} ${styles.aparitie}`} style={{ "--i": index } as CSSProperties}>
      <article aria-labelledby={`concept-${numar}`} className={styles.conceptGrila}>
        <div className={styles.conceptStanga}>
          <p className={`mono ${styles.eticheta}`}>
            Concept {numar} · {concept.format}
          </p>
          <h3 id={`concept-${numar}`} className={styles.titluConcept}>
            {concept.titlu}
          </h3>

          <div className={styles.hook}>
            <p className={`mono ${styles.eticheta}`}>Hook, primele 2 secunde</p>
            <p className={styles.hookText}>{concept.hook_2_secunde}</p>
          </div>

          <dl className={styles.detalii}>
            <div>
              <dt>CTA</dt>
              <dd>{concept.cta}</dd>
            </div>
            <div>
              <dt>Sunet</dt>
              <dd>{concept.sunet}</dd>
            </div>
            <div>
              <dt>Hashtaguri</dt>
              <dd className={styles.hashtaguri}>
                {concept.hashtaguri.map((h) => (
                  <span key={h} className={`mono ${styles.hashtag}`}>
                    {h}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        <div className={styles.conceptDreapta}>
          <h4 className={`mono ${styles.eticheta}`}>Scenariu în 4 cadre</h4>
          <ol className={styles.cadre}>
            {concept.scenariu_4_cadre.map((cadru, i) => (
              <li key={i} className={styles.cadru}>
                <span className={`mono ${styles.numarCadru}`} aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <span className={styles.doarCititor}>Cadrul {i + 1}: </span>
                  {faraPrefix(cadru)}
                </span>
              </li>
            ))}
          </ol>
          <div className={styles.deCe}>
            <p className={`mono ${styles.eticheta}`}>De ce merge</p>
            <p>{concept.de_ce_merge}</p>
          </div>
        </div>
      </article>
    </Card>
  );
}
