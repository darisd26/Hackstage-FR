"use client";

// Pașii AI-ului care se bifează în timp ce lucrează (anexe/09, „Susținere 3”; înlocuiește spinnerul).
// PROVIZORIU: build-plan spune că ecranul 2 → 3 folosește camera de control a lui Daris. Când componenta lui e gata,
// o punem aici în loc; primește aceleași evenimente (EvenimentProgres, anexe/18).

import type { EvenimentProgres, StarePas } from "@/lib/types";
import styles from "./intrare.module.css";

export interface PasAfisat {
  cheie: string;
  eticheta: string;
  stare: StarePas;
  mesaj: string | null;
}

const MARCAJ: Record<StarePas, string> = {
  asteapta: "",
  in_lucru: "",
  gata: "✓",
  reincerc: "↻",
  esuat: "!",
};

const STARE_TEXT: Record<StarePas, string> = {
  asteapta: "așteaptă",
  in_lucru: "în lucru",
  gata: "gata",
  reincerc: "reîncerc",
  esuat: "nu a mers",
};

/** Aplică un eveniment SSE peste lista de pași (după index). */
export function aplicaEveniment(pasi: PasAfisat[], e: EvenimentProgres): PasAfisat[] {
  const urm = pasi.slice();
  urm[e.index - 1] = { cheie: e.pas, eticheta: e.eticheta, stare: e.stare_pas, mesaj: e.mesaj ?? urm[e.index - 1]?.mesaj ?? null };
  return urm;
}

export function PasiAi({ pasi, titlu, children }: { pasi: PasAfisat[]; titlu: string; children?: React.ReactNode }) {
  return (
    <aside className={styles.panouPasi} aria-label={titlu}>
      <p className={`mono ${styles.eticheta}`}>{titlu}</p>
      <ol className={styles.listaPasi} aria-live="polite">
        {pasi.map((p) => (
          <li key={p.cheie} className={styles.pas} data-stare={p.stare}>
            <span className={styles.marcaj} aria-hidden="true">
              {MARCAJ[p.stare]}
            </span>
            <div>
              <p className={styles.pasTitlu}>
                {p.eticheta}
                <span className="sr-only">, {STARE_TEXT[p.stare]}</span>
              </p>
              {p.mesaj && <p className={styles.pasMesaj}>{p.mesaj}</p>}
            </div>
          </li>
        ))}
      </ol>
      {children}
    </aside>
  );
}
