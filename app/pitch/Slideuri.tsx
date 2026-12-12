"use client";

import { useCallback, useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { fmtEur, fmtK } from "@/lib/engine/format";
import styles from "./pitch.module.css";

const TOTAL = 6;

/** Cifrele exemplului din demo, calculate pe server de motor (vezi page.tsx). */
export interface CifreDemo {
  buget_eur: number;
  nume_brand: string;
  cost_ovrlap_eur: number | null;
  cost_naiv_eur: number | null;
  economie_procent: number | null;
  bani_risc_eur: number;
  numar_risc: number;
  public_ovrlap: number;
  public_naiv: number;
}

// Cei trei pași, în propoziții întregi.
const PASI = [
  { titlu: "Tu ne dai adresa site-ului.", text: "Aplicația înțelege singură ce vinzi și cui." },
  {
    titlu: "Noi verificăm fiecare creator.",
    text: "Vedem cine îl urmărește, dacă are urmăritori cumpărați și dacă tonul lui se potrivește.",
  },
  { titlu: "Tu primești cei mai potriviți 5.", text: "Afli cât costă, ce rezultat să aștepți și ce clipuri să ceri." },
] as const;

// Ponderile reale ale formulei (anexe/03), fiecare cu întrebarea ei.
const FACTORI = [
  { nume: "Publicul", pondere: 30, text: "Îl urmăresc clienții tăi?" },
  { nume: "Valori și ton", pondere: 25, text: "Vorbește ca brandul tău?" },
  { nume: "Performanța", pondere: 20, text: "Clipurile lui sunt văzute cu adevărat?" },
  { nume: "Încrederea", pondere: 15, text: "Are semne de urmăritori cumpărați?" },
  { nume: "Bugetul", pondere: 10, text: "Încape în banii tăi?" },
] as const;

// Două bucle suprapuse, ca fundal: indigo deschis (brandul) și portocaliu (creatorul).
// Opacitatea 0,12 e în CSS (.bucle).
function Bucle() {
  return (
    <svg className={styles.bucle} viewBox="0 0 800 600" aria-hidden="true" focusable="false">
      <circle cx="330" cy="300" r="230" fill="#6A5FD0" />
      <circle cx="470" cy="300" r="230" fill="#F35B04" />
    </svg>
  );
}

function Continut({ index, demoUrl, cifre }: { index: number; demoUrl: string; cifre: CifreDemo }) {
  const adresaAfisata = demoUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");

  switch (index) {
    // 1 · De ce facem asta
    case 0:
      return (
        <>
          <div className={styles.logo}>
            <Logo varianta="complet" peInchis inaltime={48} />
          </div>
          <p className={styles.eticheta}>01 · De ce facem asta</p>
          <h1 className={styles.titluMediu}>
            Firmele din România dau <span className={styles.cifra}>121 de milioane de euro</span> pe an pe influenceri.
          </h1>
          <div className={styles.grila}>
            <div>
              <p className={styles.cifraMare}>1 din 100</p>
              <p className={styles.etichetaCelula}>Doar o firmă din o sută lucrează cu influenceri în România.</p>
            </div>
            <div>
              <p className={styles.cifraMare}>1 din 8</p>
              <p className={styles.etichetaCelula}>În Marea Britanie, una din opt firme mici lucrează cu influenceri.</p>
            </div>
            <div>
              <p className={styles.cifraMare}>0,03%</p>
              <p className={styles.etichetaCelula}>Ambele țări dau aceeași parte din economie. Diferența este cine plătește.</p>
            </div>
          </div>
          <p className={styles.sursa}>Surse: MOCAPP + HypeAuditor 2025–2026 · INS · iwoca (UK) · Marketing Week</p>
        </>
      );

    // 2 · Ce face, în trei pași
    case 1:
      return (
        <>
          <p className={styles.eticheta}>02 · Ce face OVRlap</p>
          <h1 className={styles.titluMediu}>
            OVRlap găsește influencerii potriviți pentru afacerea ta <span className={styles.cifra}>într-un minut</span>.
          </h1>
          <ol className={styles.pasi}>
            {PASI.map((p, i) => (
              <li key={p.titlu} className={styles.pas}>
                <span className={styles.pasNumar}>{i + 1}</span>
                <p className={styles.pasTitlu}>{p.titlu}</p>
                <p className={styles.pasText}>{p.text}</p>
              </li>
            ))}
          </ol>
          <p className={styles.sursa}>Aplicația funcționează pe TikTok, Instagram și YouTube, pe una sau pe toate.</p>
        </>
      );

    // 3 · Cum alegem
    case 2:
      return (
        <>
          <p className={styles.eticheta}>03 · Cum alegem</p>
          <h1 className={styles.titluMediu}>
            Nu alegem după urmăritori. Ne uităm la <span className={styles.cuvantCheie}>oamenii</span> care îi urmăresc.
          </h1>
          <ul className={styles.factori}>
            {FACTORI.map((f) => (
              <li key={f.nume} className={styles.factor}>
                <span className={styles.factorPondere}>{f.pondere}%</span>
                <span className={styles.factorBara} aria-hidden="true">
                  <span style={{ width: `${(f.pondere / 30) * 100}%` }} />
                </span>
                <span className={styles.factorNume}>{f.nume}</span>
                <span className={styles.factorText}>{f.text}</span>
              </li>
            ))}
          </ul>
          <p className={styles.text}>De exemplu, un brand pentru seniori primește creatori urmăriți de oameni peste 45 de ani.</p>
          <p className={styles.sursa}>AI-ul înțelege textul. Formula calculează scorul. Tu vezi motivul fiecărei alegeri.</p>
        </>
      );

    // 4 · Același buget
    case 3: {
      const costO = cifre.cost_ovrlap_eur;
      const costN = cifre.cost_naiv_eur;
      return (
        <>
          <p className={styles.eticheta}>04 · Același buget</p>
          <h1 className={styles.titluMediu}>
            Cu aceiași {fmtEur(cifre.buget_eur)}, OVRlap ajunge la <span className={styles.cuvantCheie}>mai mulți</span>{" "}
            clienți potriviți.
          </h1>
          <div className={styles.grila}>
            <div>
              <p className={styles.cifraMare}>{costO !== null ? fmtEur(costO, 1) : "–"}</p>
              <p className={styles.etichetaCelula}>
                Atât costă 1.000 de oameni potriviți cu OVRlap. Alegerea după urmăritori costă{" "}
                {costN !== null ? fmtEur(costN, 1) : "–"}.
              </p>
            </div>
            <div>
              <p className={styles.cifraMare}>{fmtEur(cifre.bani_risc_eur)}</p>
              <p className={styles.etichetaCelula}>
                Acești bani nu mai ajung la {cifre.numar_risc === 1 ? "un cont" : `${cifre.numar_risc} conturi`} cu urmăritori
                suspecți.
              </p>
            </div>
            <div>
              <p className={styles.cifraMare}>~{fmtK(cifre.public_ovrlap)}</p>
              <p className={styles.etichetaCelula}>
                Atâția oameni din publicul tău văd campania. Alegerea după urmăritori ajunge la ~{fmtK(cifre.public_naiv)}.
              </p>
            </div>
          </div>
          <p className={styles.sursa}>
            Exemplul vine din demo: brandul {cifre.nume_brand}, doar TikTok, creatori fictivi. Formula și calculele sunt reale.
          </p>
        </>
      );
    }

    // 5 · Cine câștigă
    case 4:
      return (
        <>
          <p className={styles.eticheta}>05 · Cine câștigă</p>
          <h1 className={styles.titluMediu}>
            Estimăm că OVRlap poate aduce <span className={styles.cifra}>2.000–3.000 de firme</span> care azi nu cred în
            influenceri.
          </h1>
          <div className={styles.grila}>
            <div>
              <p className={styles.cifraMare}>Firmele</p>
              <p className={styles.etichetaCelula}>Ele plătesc doar pentru oameni potriviți și știu dinainte ce primesc.</p>
            </div>
            <div>
              <p className={styles.cifraMare}>Creatorii</p>
              <p className={styles.etichetaCelula}>
                Ei primesc bani noi, de la firme care nu plăteau. Creatorii mici sunt găsiți pentru ce fac bine.
              </p>
            </div>
            <div>
              <p className={styles.cifraMare}>Agențiile</p>
              <p className={styles.etichetaCelula}>Ele fac propunerea într-un minut, nu în 24–48 de ore, și primesc clienți noi.</p>
            </div>
          </div>
          <p className={styles.sursa}>
            Estimarea noastră, realistă: +30–50% firme mici în 2–3 ani, adică ~6–10 mil. € pe an în plus în piață.
          </p>
        </>
      );

    // 6 · Ce urmează
    default:
      return (
        <>
          <p className={styles.eticheta}>06 · Ce urmează</p>
          <h1 className={styles.titluMediu}>
            Cifrele vor deveni <span className={styles.cifra}>verificate</span>, iar formula va învăța din fiecare campanie.
          </h1>
          <ul className={styles.lista}>
            <li>Creatorii își vor conecta conturile prin API-urile oficiale TikTok, Instagram și YouTube.</li>
            <li>Rezultatele fiecărei campanii încheiate vor face estimările mai precise.</li>
            <li>Agențiile vor putea folosi OVRlap ca unealtă pentru clienții lor.</li>
          </ul>
          <p className={styles.final}>OVRlap · parteneriate alese pe date, nu pe impresii · {adresaAfisata}</p>
        </>
      );
  }
}

export function Slideuri({ start, demoUrl, cifre }: { start: number; demoUrl: string; cifre: CifreDemo }) {
  const [index, setIndex] = useState(() => Math.min(Math.max(start - 1, 0), TOTAL - 1));

  const inainte = useCallback(() => setIndex((i) => Math.min(i + 1, TOTAL - 1)), []);
  const inapoi = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);

  // Slide-ul curent rămâne în ?s=, ca un refresh să nu întoarcă la început.
  useEffect(() => {
    window.history.replaceState(null, "", `?s=${index + 1}`);
  }, [index]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        inainte();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        inapoi();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inainte, inapoi]);

  return (
    <main className={styles.pagina}>
      <section key={index} className={styles.slide} aria-live="polite">
        <Bucle />
        <Continut index={index} demoUrl={demoUrl} cifre={cifre} />
      </section>

      <nav className={styles.comenzi} aria-label="Navigare între slide-uri">
        <button
          type="button"
          className={styles.buton}
          onClick={inapoi}
          disabled={index === 0}
          aria-label="Slide-ul anterior"
        >
          ←
        </button>
        <span className={styles.contor}>
          {index + 1} / {TOTAL}
        </span>
        <button
          type="button"
          className={styles.buton}
          onClick={inainte}
          disabled={index === TOTAL - 1}
          aria-label="Slide-ul următor"
        >
          →
        </button>
      </nav>
    </main>
  );
}
