"use client";

// Butonul „Alege un brand demo” de pe start și fereastra mică cu cele 8 branduri fictive (anexe/25).
// <dialog> nativ: Esc, click pe fundal sau „Închide” îl închid; focusul revine pe buton.
import Link from "next/link";
import { useRef } from "react";
import { BadgeDateFictive, Button } from "@/components/ui";
import styles from "./intrare.module.css";
import es from "./exemple.module.css";

export interface ExempluStart {
  id: string;
  nume: string;
  industrie: string;
  detalii: string;
}

export function AlegeExemplu({ exemple }: { exemple: ExempluStart[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const inchide = () => ref.current?.close();

  return (
    <>
      <Button varianta="fantoma" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        Alege un brand demo
      </Button>
      <dialog
        ref={ref}
        className={es.dialog}
        aria-labelledby="titlu-exemple"
        onClick={(e) => {
          if (e.target === e.currentTarget) inchide();
        }}
      >
        <div className={es.interior}>
          <div className={es.cap}>
            <div>
              <h2 id="titlu-exemple" className={styles.titluSectiune}>
                Branduri demo
              </h2>
              <p className={styles.explicatie}>Opt branduri fictive, fiecare cu site-ul și brief-ul lui. Alege unul ca să pornești.</p>
            </div>
            <div className={es.actiuni}>
              <BadgeDateFictive />
              <Button varianta="fantoma" onClick={inchide}>
                Închide
              </Button>
            </div>
          </div>
          <ul className={styles.grilaExemple}>
            {exemple.map((b) => (
              <li key={b.id}>
                <Link href={`/brief?exemplu=${b.id}`} className={styles.exemplu}>
                  <span className={styles.exempluNume}>{b.nume}</span>
                  <span className={styles.exempluMeta}>{b.industrie}</span>
                  <span className={styles.exempluMeta}>{b.detalii}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
