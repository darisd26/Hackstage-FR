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
    // 1 · Ce face platforma
    case 0:
      return (
        <>
          <div className={styles.logo}>
            <Logo varianta="complet" peInchis inaltime={72} />
          </div>
          <p className={styles.eticheta}>01 · Ce face</p>
          <h1 className={styles.titluMediu}>
            Brandul lipește site-ul. În ~60 de secunde primește{" "}
            <span className={styles.cifra}>top 5 creatori</span>, explicați.
          </h1>
          <p className={styles.text}>
            Pentru fiecare: de ce se potrivește, cât costă o vizualizare, ce risc are și ce clip să-i ceară.
          </p>
          <p className={styles.sursa}>AI-ul înțelege, formula decide, codul explică.</p>
        </>
      );

    // 2 · Cum ajută
    case 1:
      return (
        <>
          <p className={styles.eticheta}>02 · Cum ajută</p>
          <h1 className={styles.titluMediu}>
            Din <span className={styles.cifra}>48 de ore</span> de căutat, într-un minut, cu cifre.
          </h1>
          <ul className={styles.lista}>
            <li>Alegi după public, valori și integritate, nu după urmăritori.</li>
            <li>Urmăritorii cumpărați sunt prinși înainte de plată, cu dovada.</li>
            <li>Știi vizualizările și costul pe vizualizare înainte de contract.</li>
          </ul>
          <p className={styles.sursa}>Azi: propunere în 24–48 h și 1.500–2.000 € pentru cercetare (MOCAPP)</p>
        </>
      );

    // 3 · Piața
    case 2:
      return (
        <>
          <p className={styles.eticheta}>03 · Piața</p>
          <h1 className={styles.titluMediu}>
            Influencer marketing în România, 2026: <span className={styles.cifra}>121 mil. €</span>
          </h1>
          <div className={styles.grila}>
            <div>
              <p className={styles.cifraMare}>10.000+</p>
              <p className={styles.etichetaCelula}>de companii fac campanii cu influenceri</p>
            </div>
            <div>
              <p className={styles.cifraMare}>30+</p>
              <p className={styles.etichetaCelula}>creatori într-o campanie, față de 6–8 acum 4 ani</p>
            </div>
            <div>
              <p className={styles.cifraMare}>3 din 4</p>
              <p className={styles.etichetaCelula}>postări plătite sunt la creatori mici</p>
            </div>
          </div>
          <p className={styles.text}>
            Suntem unealta de decizie dinaintea contractului, între marketplace-uri și agenții care iau 15–25%.
          </p>
          <p className={styles.sursa}>Surse: MOCAPP + HypeAuditor, studiul 2026; ZF</p>
        </>
      );

    // 4 · Ce aducem în plus
    case 3:
      return (
        <>
          <p className={styles.eticheta}>04 · Ce aducem în plus</p>
          <h1 className={styles.titluMediu}>
            Nu doar <em>cine</em>, ci și <span className={styles.cuvantCheie}>ce clip</span>.
          </h1>
          <ul className={styles.lista}>
            <li>Pornești de la site și produs, nu de la filtre.</li>
            <li>Fiecare scor vine cu motivul scris și cu cifrele lui.</li>
            <li>Trei concepte de clip, pe formatul care îi merge creatorului.</li>
            <li>Invers, pentru labeluri: artistul vostru, ce branduri să sune.</li>
          </ul>
          <p className={styles.sursa}>
            Urmează: conturi conectate prin API-urile oficiale și rezultatele campaniilor, care învață formula.
          </p>
        </>
      );

    // 5 · Cu ce ajutăm clientul final
    default:
      return (
        <>
          <p className={styles.eticheta}>05 · Pentru clientul final</p>
          <h1 className={styles.titluMediu}>
            Același buget, <span className={styles.cifra}>+20–50%</span> vizualizări utile.
          </h1>
          <ul className={styles.lista}>
            <li>Brandul plătește creatorul potrivit și știe dinainte ce primește.</li>
            <li>Creatorul mic e găsit pentru ce face bine, nu pentru urmăritori.</li>
            <li>Publicul vede reclame de la oameni în care are încredere.</li>
          </ul>
          <p className={styles.sursa}>
            Ipoteza noastră. La 30% din piață: ~11 mil. € pe an în vizualizări în plus pentru branduri.
          </p>
          <p className={styles.final}>OVRlap · parteneriate alese pe date, nu pe impresii · {adresaAfisata}</p>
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
