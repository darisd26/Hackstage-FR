"use client";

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

const PRESETURI = [4000, 8000, 10000, 15000] as const;

export interface SimulatorBugetProps {
  simulari: Record<number, RezultatSimulare>;
  numeBrand: string;
}

export function SimulatorBuget({ simulari, numeBrand }: SimulatorBugetProps) {
  const [buget, setBuget] = useState<number>(BUGET_DEFAULT_EUR);
  const r = simulari[buget] ?? simulari[BUGET_DEFAULT_EUR]!;

  const procentPlus =
    r.delta.procent_vizualizari_sigure !== null && r.delta.procent_vizualizari_sigure > 0
      ? `+${r.delta.procent_vizualizari_sigure}%`
      : r.delta.vizualizari_sigure_in_plus > 0
        ? `+${fmtK(r.delta.vizualizari_sigure_in_plus)}`
        : "0%";

  const economieCpm =
    r.delta.economie_cpm_procent !== null && r.delta.economie_cpm_procent > 0
      ? `-${r.delta.economie_cpm_procent}%`
      : null;

  return (
    <section id="simulator" className={styles.simulatorSectiune} aria-labelledby="titlu-simulator">
      <div className={styles.simulatorAntet}>
        <div>
          <p className={`mono ${styles.etichetaDeschisa}`}>Demo interactiv · Testul de buget</p>
          <h2 id="titlu-simulator" className={styles.simulatorTitlu}>
            Alegere după urmăritori vs. <span className={styles.accentPortocaliu}>OVRlap</span>
          </h2>
          <p className={styles.simulatorSubtitlu}>
            Mișcă bugetul pentru <strong>{numeBrand}</strong> și vezi în timp real câți bani se pierd pe conturi cu risc
            sau nepotrivite atunci când alegi doar după numărul de urmăritori.
          </p>
        </div>

        <div className={styles.controlBuget}>
          <div className={styles.controlCap}>
            <label htmlFor="slider-buget" className={`mono ${styles.etichetaDeschisa}`}>
              Buget campanie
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
            aria-label="Bugetul campaniei în euro"
          />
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

      {/* 3 cifre de impact calculate direct din motor */}
      <div className={styles.baraImpact} aria-live="polite">
        <div className={styles.statImpact}>
          <span className={`mono ${styles.statEticheta}`}>Vizualizări sigure în plus</span>
          <strong className={`mono ${styles.statValoareVerde}`}>
            {r.delta.vizualizari_sigure_in_plus > 0 ? `+${fmtK(r.delta.vizualizari_sigure_in_plus)}` : fmtK(r.ovrlap.vizualizari_sigure)}
          </strong>
          <span className={styles.statNota}>
            {r.delta.vizualizari_sigure_in_plus > 0
              ? `${procentPlus} față de alegerea după urmăritori`
              : "100% din vizualizări pe conturi verificate"}
          </span>
        </div>

        <div className={styles.statImpact}>
          <span className={`mono ${styles.statEticheta}`}>Bani feriți de risc 🔴 / excluși</span>
          <strong className={`mono ${styles.statValoarePortocaliu}`}>
            {fmtEur(r.delta.bani_feriti_de_risc_eur)}
          </strong>
          <span className={styles.statNota}>
            {r.naiv.numar_risc > 0
              ? `${r.naiv.numar_risc} ${r.naiv.numar_risc === 1 ? "creator problematic evitat" : "creatori problematici evitați"} înainte de plată`
              : "Niciun creator cu risc în acest prag"}
          </span>
        </div>

        <div className={styles.statImpact}>
          <span className={`mono ${styles.statEticheta}`}>Cost / 1.000 vizualizări sigure</span>
          <strong className={`mono ${styles.statValoareAlb}`}>
            {r.ovrlap.cpm_sigur_eur !== null ? `${fmtNumarFix(r.ovrlap.cpm_sigur_eur, 1)} €` : "—"}
            {economieCpm && <span className={styles.tagEconomie}>{economieCpm}</span>}
          </strong>
          <span className={styles.statNota}>
            {r.naiv.cpm_sigur_eur !== null
              ? `față de ${fmtNumarFix(r.naiv.cpm_sigur_eur, 1)} € la alegerea după urmăritori`
              : "calculat din vizualizările estimate"}
          </span>
        </div>
      </div>

      {/* Comparația față în față */}
      <div className={styles.comparatie}>
        {/* Coloana stângă: Naiv */}
        <article className={`${styles.coloana} ${styles.coloanaNaiv}`}>
          <header className={styles.coloanaCap}>
            <div>
              <span className={`mono ${styles.tagRosu}`}>Cum aleg brandurile azi</span>
              <h3 className={styles.coloanaTitlu}>Top după numărul de urmăritori</h3>
            </div>
            <div className={styles.coloanaTotal}>
              <span className={`mono ${styles.cifraColoana}`}>{fmtEur(r.naiv.total_eur)}</span>
              <span className={`mono ${styles.cifraSub}`}>
                {fmtK(r.naiv.vizualizari_sigure)} viz. sigure
              </span>
            </div>
          </header>

          {r.naiv.bani_pe_risc_eur > 0 && (
            <p className={styles.alertaNaiv}>
              <span className={styles.punctRosu} aria-hidden="true" />
              <span>
                <strong>{fmtEur(r.naiv.bani_pe_risc_eur)}</strong> din buget merg pe conturi cu semne de urmăritori
                cumpărați sau excluse de filtrele brandului.
              </span>
            </p>
          )}

          <ul className={styles.listaCreatori}>
            {r.naiv.creatori.map((c) => (
              <li key={c.creator_id} className={`${styles.randCreator} ${c.e_risc ? styles.randRisc : ""}`}>
                <div className={styles.randTop}>
                  <div>
                    <strong className={styles.numeCreator}>{c.nume_afisat}</strong>{" "}
                    <span className={`mono ${styles.handleCreator}`}>{c.handle}</span>
                  </div>
                  <span className={`mono ${styles.pretCreator}`}>{fmtEur(c.onorariu_eur)}</span>
                </div>
                <p className={`mono ${styles.metaCreator}`}>
                  {fmtK(c.urmaritori)} urmăritori · ~{fmtK(c.vizualizari)} viz. · scor {c.scor}/100
                </p>
                {c.problema && (
                  <p className={c.e_risc ? styles.problemaRosu : styles.problemaGalben}>
                    {c.e_risc ? "Risc: " : "Atenție: "}
                    {c.problema}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </article>

        {/* Coloana dreaptă: OVRlap */}
        <article className={`${styles.coloana} ${styles.coloanaOvrlap}`}>
          <header className={styles.coloanaCap}>
            <div>
              <span className={`mono ${styles.tagVerde}`}>Cum alege OVRlap</span>
              <h3 className={styles.coloanaTitlu}>Combinație pe public, valori și integritate</h3>
            </div>
            <div className={styles.coloanaTotal}>
              <span className={`mono ${styles.cifraColoana}`}>{fmtEur(r.ovrlap.total_eur)}</span>
              <span className={`mono ${styles.cifraSubVerde}`}>
                {fmtK(r.ovrlap.vizualizari_sigure)} viz. sigure
              </span>
            </div>
          </header>

          <p className={styles.alertaOvrlap}>
            <span className={styles.punctVerde} aria-hidden="true" />
            <span>
              <strong>0 € pe conturi cu risc roșu</strong> · scor mediu{" "}
              <span className="mono">{r.ovrlap.scor_mediu}/100</span>
              {r.delta.buget_economisit_eur > 0
                ? ` · economisești ${fmtEur(r.delta.buget_economisit_eur)} din buget`
                : ""}
              {r.ovrlap.include_micro ? " · include micro-creator performant." : "."}
            </span>
          </p>

          <ul className={styles.listaCreatori}>
            {r.ovrlap.creatori.map((c) => (
              <li key={c.creator_id} className={styles.randCreator}>
                <div className={styles.randTop}>
                  <div>
                    <strong className={styles.numeCreator}>{c.nume_afisat}</strong>{" "}
                    <span className={`mono ${styles.handleCreator}`}>{c.handle}</span>
                  </div>
                  <div className={styles.randDreapta}>
                    <span className={`mono ${styles.pillScor}`}>{c.scor}</span>
                    <span className={`mono ${styles.pretCreator}`}>{fmtEur(c.onorariu_eur)}</span>
                  </div>
                </div>
                <p className={`mono ${styles.metaCreator}`}>
                  {fmtK(c.urmaritori)} urmăritori · ~{fmtK(c.vizualizari)} viz.
                  {c.ce_ii_merge ? ` · îi merge: ${c.ce_ii_merge}` : ""}
                </p>
              </li>
            ))}
          </ul>
        </article>
      </div>

      <footer className={styles.simulatorSubsol}>
        <p className={styles.simulatorNota}>
          Cifre calculate live pe datele fictive ale brandului {numeBrand} (35 de creatori). Nicio cifră nu e inventată de AI.
        </p>
        <div className={styles.simulatorLinkuri}>
          <Link href="/potrivire" className={styles.linkDeschis}>
            Vezi analiza completă Ecou Fest →
          </Link>
        </div>
      </footer>
    </section>
  );
}
