"use client";

// Calculatorul de pe landing, în cuvinte simple: o singură întrebare (bugetul), o propoziție-verdict și trei
// comparații. Detaliile (ce creatori alege fiecare metodă) stau pliate, pentru cine vrea să verifice.
// Toate cifrele vin din lib/engine/simulator.ts, calculate pe server pentru fiecare prag al sliderului.

import Link from "next/link";
import { useState } from "react";
import { fmtEur, fmtK, fmtNumarFix } from "@/lib/engine/format";
import {
  BUGET_DEFAULT_EUR,
  BUGET_MAX_EUR,
  BUGET_MIN_EUR,
  BUGET_PAS_EUR,
  type RezultatSimulare,
} from "@/lib/engine/simulator";
import styles from "./landing.module.css";
import { VARIANTE_RETELE } from "./variante-retele";

const PRESETURI = [4000, 6000, 8000, 10000] as const;

const NUME_RETEA: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };

export interface SimulatorBugetProps {
  /** pe varianta de rețele, apoi pe buget */
  simulari: Record<string, Record<number, RezultatSimulare>>;
  numeBrand: string;
}

const eur1 = (x: number | null) => (x === null ? "—" : `${fmtNumarFix(x, 1)} €`);

/** Bara de comparație: lățimea relativă la cea mai mare dintre cele două valori. */
function Bare({
  naiv,
  ovrlap,
  textNaiv,
  textOvrlap,
}: {
  naiv: number;
  ovrlap: number;
  textNaiv: string;
  textOvrlap: string;
}) {
  const max = Math.max(naiv, ovrlap, 1);
  return (
    <div className={styles.bareComp}>
      <div className={styles.randComp}>
        <span className={styles.numeMetoda}>După urmăritori</span>
        <span className={styles.pistaComp}>
          <span className={styles.umplereNaiv} style={{ width: `${(naiv / max) * 100}%` }} />
        </span>
        <span className={`mono ${styles.valoareComp}`}>{textNaiv}</span>
      </div>
      <div className={styles.randComp}>
        <span className={styles.numeMetoda}>OVRlap</span>
        <span className={styles.pistaComp}>
          <span className={styles.umplereOvrlap} style={{ width: `${(ovrlap / max) * 100}%` }} />
        </span>
        <span className={`mono ${styles.valoareComp}`}>{textOvrlap}</span>
      </div>
    </div>
  );
}

export function SimulatorBuget({ simulari, numeBrand }: SimulatorBugetProps) {
  const [buget, setBuget] = useState<number>(BUGET_DEFAULT_EUR);
  const [varianta, setVarianta] = useState<string>(VARIANTE_RETELE[0].cheie);
  const harta = simulari[varianta] ?? simulari[VARIANTE_RETELE[0].cheie]!;
  const r = harta[buget] ?? harta[BUGET_DEFAULT_EUR]!;
  // câți creatori aleși de OVRlap postează pe fiecare rețea
  const peRetele = Object.entries(
    r.ovrlap.creatori.reduce<Record<string, number>>((acc, c) => ({ ...acc, [c.platforma]: (acc[c.platforma] ?? 0) + 1 }), {}),
  ).map(([p, n]) => `${n} pe ${NUME_RETEA[p] ?? p}`);

  const costN = r.naiv.cost_1000_public_eur;
  const costO = r.ovrlap.cost_1000_public_eur;
  const econ = r.delta.economie_cost_public_procent;
  const ramas = buget - r.ovrlap.total_eur;
  // Restul contează doar dacă e cel puțin 10% din buget; 50 € din 6.000 € doar ar încurca.
  const ramasMult = ramas >= buget * 0.1;
  const maiMulti = r.delta.vizualizari_public_in_plus;

  return (
    <section id="simulator" className={styles.simulatorSectiune} aria-labelledby="titlu-simulator">
      <div className={styles.simulatorAntet}>
        <div>
          <p className={`mono ${styles.etichetaDeschisa}`}>Calculator · exemplu pe {numeBrand}</p>
          <h2 id="titlu-simulator" className={styles.simulatorTitlu}>
            Cât primești pentru <span className={styles.accentPortocaliu}>banii tăi</span>?
          </h2>
          <p className={styles.simulatorSubtitlu}>
            {numeBrand} e un festival din Timișoara care vinde abonamente tinerilor de 18–26 de ani. Alege bugetul și
            rețelele, apoi compară două feluri de a alege influencerii: după numărul de urmăritori sau cu OVRlap.
          </p>
        </div>

        <div className={styles.controlBuget}>
          <div className={styles.controlCap}>
            <label htmlFor="slider-buget" className={styles.intrebareBuget}>
              Cât vrei să cheltui pe influenceri?
            </label>
            <span className={`mono ${styles.bugetCifra}`}>{fmtEur(buget)}</span>
          </div>
          <input
            id="slider-buget"
            type="range"
            min={BUGET_MIN_EUR}
            max={BUGET_MAX_EUR}
            step={BUGET_PAS_EUR}
            value={buget}
            onChange={(e) => setBuget(Number(e.target.value))}
            className={styles.slider}
          />
          <p className={styles.intrebareRetele} id="eticheta-retele-calc">
            Pe ce rețele?
          </p>
          <div className={styles.preseturi} role="group" aria-labelledby="eticheta-retele-calc">
            {VARIANTE_RETELE.map((v) => (
              <button
                key={v.cheie}
                type="button"
                className={styles.preset}
                aria-pressed={varianta === v.cheie}
                onClick={() => setVarianta(v.cheie)}
              >
                {v.eticheta}
              </button>
            ))}
          </div>
          <p className={styles.intrebareRetele}>Bugete rapide</p>
          <div className={styles.preseturi} role="group" aria-label="Bugete rapide">
            {PRESETURI.map((p) => (
              <button
                key={p}
                type="button"
                className={styles.preset}
                aria-pressed={buget === p}
                onClick={() => setBuget(p)}
              >
                {fmtEur(p)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Verdictul, într-o propoziție */}
      <p className={styles.verdict} aria-live="polite">
        Cu OVRlap, 1.000 de vizualizări de la oameni din publicul tău costă{" "}
        <strong className={styles.verdictBun}>{eur1(costO)}</strong>
        {costN !== null && (
          <>
            {" "}
            în loc de <strong>{eur1(costN)}</strong>
          </>
        )}
        .
        {r.naiv.bani_pe_risc_eur > 0 && (
          <>
            {" "}
            Alegerea după urmăritori ar fi dat <strong>{fmtEur(r.naiv.bani_pe_risc_eur)}</strong> pe{" "}
            {r.naiv.numar_risc === 1 ? "un cont cu probleme" : `${r.naiv.numar_risc} conturi cu probleme`}.
          </>
        )}
        {varianta !== "tiktok" && peRetele.length > 0 && <> OVRlap pune {peRetele.join(", ")}.</>}
        {ramasMult && (
          <>
            {" "}
            Și îți rămân <strong>{fmtEur(ramas)}</strong>: ne oprim la {r.ovrlap.creatori.length} creatori, cât ai cerut,
            și nu cheltuim bani doar ca să-i cheltuim.
          </>
        )}
      </p>

      {/* Trei comparații, fiecare cu explicația ei */}
      <div className={styles.baraImpact}>
        <article className={styles.statImpact}>
          <div className={styles.statCap}>
            <h3 className={styles.statTitlu}>Cât plătești ca să te vadă 1.000 de oameni potriviți</h3>
            {econ !== null && econ > 0 && <span className={`mono ${styles.tagEconomie}`}>−{econ}%</span>}
          </div>
          <Bare naiv={costN ?? 0} ovrlap={costO ?? 0} textNaiv={eur1(costN)} textOvrlap={eur1(costO)} />
          <p className={styles.statNota}>Mai puțin e mai bine. „Potriviți” = au vârsta și genul clienților tăi.</p>
        </article>

        <article className={styles.statImpact}>
          <div className={styles.statCap}>
            <h3 className={styles.statTitlu}>Bani dați pe conturi cu probleme</h3>
          </div>
          <Bare
            naiv={r.naiv.bani_pe_risc_eur}
            ovrlap={0}
            textNaiv={fmtEur(r.naiv.bani_pe_risc_eur)}
            textOvrlap={fmtEur(0)}
          />
          <p className={styles.statNota}>
            Conturi cu semne de urmăritori cumpărați sau care încalcă regulile tale (de exemplu reclame la pariuri).
          </p>
        </article>

        <article className={styles.statImpact}>
          <div className={styles.statCap}>
            <h3 className={styles.statTitlu}>Vizualizări de la oameni din publicul tău</h3>
          </div>
          <Bare
            naiv={r.naiv.vizualizari_public}
            ovrlap={r.ovrlap.vizualizari_public}
            textNaiv={`~${fmtK(r.naiv.vizualizari_public)}`}
            textOvrlap={`~${fmtK(r.ovrlap.vizualizari_public)}`}
          />
          <p className={styles.statNota}>
            {maiMulti >= 0
              ? `Cu ${fmtK(maiMulti)} mai mulți, pentru ${fmtEur(r.ovrlap.total_eur)} față de ${fmtEur(r.naiv.total_eur)}.`
              : `Aici, alegerea după urmăritori ajunge la mai mulți oameni, dar cheltuie ${fmtEur(r.naiv.total_eur)} în loc de ${fmtEur(r.ovrlap.total_eur)}.`}
          </p>
        </article>
      </div>

      {/* Detaliile, pentru cine vrea să verifice */}
      <details className={styles.detaliiCalc}>
        <summary className={styles.detaliiSumar}>Vezi ce creatori alege fiecare metodă și de ce</summary>

        <div className={styles.comparatie}>
          <article className={`${styles.coloana} ${styles.coloanaNaiv}`}>
            <header className={styles.coloanaCap}>
              <div>
                <span className={`mono ${styles.tagRosu}`}>Cum aleg multe firme azi</span>
                <h3 className={styles.coloanaTitlu}>Cei mai urmăriți creatori care încap în buget</h3>
              </div>
              <span className={`mono ${styles.cifraColoana}`}>{fmtEur(r.naiv.total_eur)}</span>
            </header>
            <ul className={styles.listaCreatori}>
              {r.naiv.creatori.map((c) => (
                <li key={c.creator_id} className={`${styles.randCreator} ${c.e_risc ? styles.randRisc : ""}`}>
                  <div className={styles.randTop}>
                    <strong className={styles.numeCreator}>{c.nume_afisat}</strong>
                    <span className={`mono ${styles.pretCreator}`}>{fmtEur(c.onorariu_eur)}</span>
                  </div>
                  <p className={`mono ${styles.metaCreator}`}>
                    {NUME_RETEA[c.platforma] ?? c.platforma} · {fmtK(c.urmaritori)} urmăritori ·{" "}
                    {Math.round(c.potrivire_public * 100)}% public potrivit
                  </p>
                  {c.problema && (
                    <p className={c.e_risc ? styles.problemaRosu : styles.problemaGalben}>
                      {c.e_risc ? "Problemă: " : "Atenție: "}
                      {c.problema}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </article>

          <article className={`${styles.coloana} ${styles.coloanaOvrlap}`}>
            <header className={styles.coloanaCap}>
              <div>
                <span className={`mono ${styles.tagVerde}`}>Cum alege OVRlap</span>
                <h3 className={styles.coloanaTitlu}>Public potrivit, conturi verificate, preț corect</h3>
              </div>
              <span className={`mono ${styles.cifraColoana}`}>{fmtEur(r.ovrlap.total_eur)}</span>
            </header>
            <ul className={styles.listaCreatori}>
              {r.ovrlap.creatori.map((c) => (
                <li key={c.creator_id} className={styles.randCreator}>
                  <div className={styles.randTop}>
                    <strong className={styles.numeCreator}>{c.nume_afisat}</strong>
                    <span className={`mono ${styles.pretCreator}`}>{fmtEur(c.onorariu_eur)}</span>
                  </div>
                  <p className={`mono ${styles.metaCreator}`}>
                    {NUME_RETEA[c.platforma] ?? c.platforma} · {fmtK(c.urmaritori)} urmăritori ·{" "}
                    {Math.round(c.potrivire_public * 100)}% public potrivit · scor{" "}
                    {c.scor}/100
                  </p>
                  {c.ce_ii_merge && <p className={styles.metaCreator}>Îi merge cel mai bine: {c.ce_ii_merge}</p>}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </details>

      <footer className={styles.simulatorSubsol}>
        <p className={styles.simulatorNota}>
          Cum calculăm: vizualizările estimate din istoricul fiecărui creator × cât din publicul lui are vârsta și genul
          clienților tăi. Date fictive pentru demo; nicio cifră nu e scrisă de AI.
        </p>
        <div className={styles.simulatorLinkuri}>
          <Link href="/exemplu" className={styles.linkDeschis}>
            Vezi exemplul complet, pas cu pas →
          </Link>
        </div>
      </footer>
    </section>
  );
}
