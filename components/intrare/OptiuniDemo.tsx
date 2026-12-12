"use client";

// Butonul portocaliu „Opțiuni demo”, fix în colțul din dreapta jos, și fereastra cu opțiunile fictive.
// Folosit pe /brief (cele 8 branduri, anexe/25) și pe /creator (profilurile c31–c35, anexe/26).
// <dialog> nativ: Esc, click pe fundal sau „Închide” îl închid; focusul revine pe buton.
import { useId, useRef } from "react";
import { BadgeDateFictive, Button } from "@/components/ui";
import styles from "./intrare.module.css";
import es from "./exemple.module.css";
import od from "./optiuni-demo.module.css";

export interface OptiuneDemo {
  id: string;
  titlu: string;
  detalii?: string;
}

export interface OptiuniDemoProps {
  titlu: string;
  explicatie: string;
  optiuni: OptiuneDemo[];
  ales?: string | null;
  laAlegere: (id: string) => void;
}

export function OptiuniDemo({ titlu, explicatie, optiuni, ales = null, laAlegere }: OptiuniDemoProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const idTitlu = useId();
  const inchide = () => ref.current?.close();

  return (
    <>
      {/* spațiu la capătul paginii, ca butonul fix să nu acopere ultimul rând */}
      <div className={od.spatiu} aria-hidden="true" />
      <Button varianta="principal" className={od.flotant} aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        Opțiuni demo
      </Button>
      <dialog
        ref={ref}
        className={es.dialog}
        aria-labelledby={idTitlu}
        onClick={(e) => {
          if (e.target === e.currentTarget) inchide();
        }}
      >
        <div className={es.interior}>
          <div className={es.cap}>
            <div>
              <h2 id={idTitlu} className={styles.titluSectiune}>
                {titlu}
              </h2>
              <p className={styles.explicatie}>{explicatie}</p>
            </div>
            <div className={es.actiuni}>
              <BadgeDateFictive />
              <Button varianta="fantoma" onClick={inchide}>
                Închide
              </Button>
            </div>
          </div>
          <ul className={styles.grilaExemple}>
            {optiuni.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  className={`${styles.exemplu} ${od.optiune}`}
                  aria-pressed={ales === o.id}
                  onClick={() => {
                    laAlegere(o.id);
                    inchide();
                  }}
                >
                  <span className={styles.exempluNume}>{o.titlu}</span>
                  {o.detalii ? <span className={styles.exempluMeta}>{o.detalii}</span> : null}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
