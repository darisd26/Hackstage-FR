"use client";

import { useCallback, useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import styles from "./pitch.module.css";

const TOTAL = 5;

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

function Continut({ index, demoUrl }: { index: number; demoUrl: string }) {
  const adresaAfisata = demoUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");

  switch (index) {
    case 0:
      return (
        <>
          <h1 className={styles.titlu}>
            <span className={styles.cifra}>8.000 €</span> alese după numărul de urmăritori.
          </h1>
          <p className={styles.text}>
            Aproape jumătate dintre marketeri spun că cea mai grea parte e să găsească creatorul potrivit.
          </p>
          <p className={styles.sursa}>Sursa: EMARKETER</p>
        </>
      );

    case 1:
      return (
        <>
          <div className={styles.logo}>
            <Logo varianta="complet" peInchis inaltime={96} />
          </div>
          <h1 className={styles.titlu}>Amprenta brandului × amprenta creatorului.</h1>
          <p className={styles.text}>
            Potrivim după public, valori și integritate, nu după urmăritori.
          </p>
        </>
      );

    case 2:
      return (
        <>
          <h1 className={styles.titlu}>
            Nu doar <em>cine</em>, ci și <span className={styles.cuvantCheie}>ce clip</span>.
          </h1>
          <p className={styles.text}>
            Și invers, pentru echipele de parteneriate ale labelurilor: artistul vostru, ce branduri să sune.
          </p>
        </>
      );

    case 3:
      return (
        <>
          <h1 className={styles.titlu}>
            Piața de influencer marketing din România, în 2026:{" "}
            <span className={styles.cifra}>121 mil. €</span>
          </h1>
          <ul className={styles.lista}>
            <li>Selecția durează minute, nu săptămâni.</li>
            <li>Bugetul merge pe audiența reală.</li>
            <li>Fraudele sunt prinse înainte de plată.</li>
          </ul>
          <p className={styles.sursa}>Surse: MOCAPP, HypeAuditor</p>
        </>
      );

    default:
      return (
        <>
          <h1 className={styles.titlu}>OVRlap: parteneriate alese pe date, nu pe impresii.</h1>
          <p className={styles.text}>
            Ce urmează: conturile conectate prin API-urile oficiale, rezultatele campaniilor care învață formula,
            un pilot cu un roster.
          </p>
          <p className={styles.adresa}>{adresaAfisata}</p>
        </>
      );
  }
}

export function Slideuri({ start, demoUrl }: { start: number; demoUrl: string }) {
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
        <Continut index={index} demoUrl={demoUrl} />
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
