"use client";

// „Ce înseamnă potrivit pentru afacerea ta?”: alegi un tip de afacere și vezi ce factori cântăresc cel mai mult.
// Exemplele sunt ILUSTRATIVE (regulile motorului, explicate pe cazuri tipice), nu rezultate din datele demo.

import { useState } from "react";
import styles from "./landing.module.css";

type Exemplu = {
  id: string;
  eticheta: string;
  afacere: string;
  publicul: string;
  reguli: { factor: string; text: string }[];
  greseala: string;
};

const EXEMPLE: Exemplu[] = [
  {
    id: "seniori",
    eticheta: "Produse pentru seniori",
    afacere: "Magazin online cu produse pentru sănătate și mobilitate",
    publicul: "oameni de peste 55 de ani și copiii lor, care cumpără pentru ei",
    reguli: [
      {
        factor: "Vârsta publicului",
        text: "Căutăm creatori la care o parte mare din public are peste 45 de ani. Un creator cu public de 18–24 de ani nu ajută, oricât de mare ar fi.",
      },
      {
        factor: "Tonul",
        text: "Calm, serios, de încredere. Un creator cu glume vulgare scade la potrivirea de ton, chiar dacă are public potrivit.",
      },
      {
        factor: "Recomandările lui vând?",
        text: "Comparăm vizualizările clipurilor lui sponsorizate cu ale celor obișnuite. Dacă oamenii sar peste reclamele lui, recomandarea nu vinde, oricât de mult public ar avea.",
      },
    ],
    greseala: "Alegi cel mai cunoscut influencer de pe TikTok. Te văd 500.000 de adolescenți, dar niciunul nu-ți cumpără produsul.",
  },
  {
    id: "cosmetice",
    eticheta: "Cosmetice pentru tinere",
    afacere: "Brand nou de îngrijire a tenului, vândut online",
    publicul: "fete și femei de 16–28 de ani din orașele mari",
    reguli: [
      {
        factor: "Genul și vârsta",
        text: "Contează ce procent din public sunt femei de 16–28 de ani. Un creator cu 80% public masculin pierde puncte mari la audiență.",
      },
      {
        factor: "Autenticitatea",
        text: "Dacă brandul tău vorbește sincer, fără filtre exagerate, creatorii cu ton autentic urcă la potrivirea de valori și ton, iar cei foarte „lucioși” coboară.",
      },
      {
        factor: "Subiectele interzise",
        text: "Dacă nu vrei să apari lângă diete extreme, creatorii care vorbesc despre ele sunt scoși din start, cu motivul scris.",
      },
    ],
    greseala: "Plătești o vedetă de fitness cu public mai ales masculin. Ai multe vizualizări, dar nu de la clientele tale.",
  },
  {
    id: "local",
    eticheta: "Afacere locală",
    afacere: "Restaurant sau magazin într-un singur oraș, de exemplu Cluj",
    publicul: "oameni din Cluj și din împrejurimi",
    reguli: [
      {
        factor: "Orașul publicului",
        text: "Dacă sub 20% din publicul creatorului e în orașul tău, iese din listă. Nu plătești pentru oameni care nu pot ajunge la tine.",
      },
      {
        factor: "Micro-creatorii",
        text: "Un creator local cu 30.000 de urmăritori poate aduce mai mulți clienți decât unul național cu 500.000, la un preț de câteva ori mai mic.",
      },
      {
        factor: "Costul pe om potrivit",
        text: "Comparăm cât plătești pentru 1.000 de vizualizări de la oameni din orașul tău, nu pentru vizualizări în general.",
      },
    ],
    greseala: "Lucrezi cu un influencer din București pentru un restaurant din Cluj. Doar 5% din publicul lui poate veni să mănânce la tine.",
  },
  {
    id: "bautura",
    eticheta: "Băutură sau produs de larg consum",
    afacere: "Băutură energizantă vândută online și în magazine",
    publicul: "tineri de 18–30 de ani, activi",
    reguli: [
      {
        factor: "Concurența",
        text: "Dacă un creator a făcut reclamă la un competitor în ultimele 3 luni, primești un avertisment. Dacă are exclusivitate cu el, e scos din listă.",
      },
      {
        factor: "Ce nu vrea creatorul",
        text: "Unii creatori refuză anumite produse, de exemplu energizantele. Îi scoatem din start, ca să nu pierzi timp cu negocieri.",
      },
      {
        factor: "Urmăritori reali",
        text: "La nișele mari sunt mai multe conturi cu urmăritori cumpărați. Verificăm 6 semne și ți le arătăm cu cifre.",
      },
    ],
    greseala: "Alegi un creator care a lăudat alt energizant luna trecută. Publicul lui nu te mai crede.",
  },
];

export function ExempleAfaceri() {
  const [ales, setAles] = useState(EXEMPLE[0]!.id);
  const ex = EXEMPLE.find((e) => e.id === ales) ?? EXEMPLE[0]!;

  return (
    <div className={styles.exempleAfaceri}>
      <div className={styles.taburi} role="tablist" aria-label="Tipuri de afaceri">
        {EXEMPLE.map((e) => (
          <button
            key={e.id}
            type="button"
            role="tab"
            id={`tab-${e.id}`}
            aria-selected={ales === e.id}
            aria-controls="panou-afacere"
            className={styles.tab}
            onClick={() => setAles(e.id)}
          >
            {e.eticheta}
          </button>
        ))}
      </div>

      <div
        id="panou-afacere"
        role="tabpanel"
        aria-labelledby={`tab-${ex.id}`}
        className={`${styles.panouAfacere} card-3d`}
        data-inclinare="3"
        key={ex.id}
      >
        <div className={styles.afacereCap}>
          <p className={`mono ${styles.eticheta}`}>Exemplu ilustrativ</p>
          <h3 className={styles.afacereTitlu}>{ex.afacere}</h3>
          <p className={styles.afacerePublic}>
            Clienții tăi: <strong>{ex.publicul}</strong>
          </p>
        </div>

        <ol className={styles.reguli}>
          {ex.reguli.map((r, i) => (
            <li key={r.factor} className={styles.regula} style={{ ["--i" as string]: i }}>
              <span className={`mono ${styles.regulaNr}`}>{i + 1}</span>
              <div>
                <h4 className={styles.regulaFactor}>{r.factor}</h4>
                <p className={styles.regulaDesc}>{r.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <p className={styles.greseala}>
          <span className={styles.greselaEticheta}>Greșeala obișnuită</span>
          {ex.greseala}
        </p>
      </div>
    </div>
  );
}
