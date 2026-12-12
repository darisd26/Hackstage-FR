"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { BadgeDateFictive } from "@/components/ui";
import type { StareJob } from "@/lib/types";
import { AnalizaCreator } from "./AnalizaCreator";
import { ListaCreatori } from "./ListaCreatori";
import type { CreatorLiveUi } from "./creatori";
import { SCENARII, creeazaSursaMock, optiuniMock, type ScenariuMock } from "./mock";
import { esteTerminal } from "./stare";
import styles from "./control.module.css";

export interface CameraControlProps {
  creatori: CreatorLiveUi[];
  /** De unde vine lista; „fisier” înseamnă că baza de date nu a răspuns. */
  sursa?: "baza" | "fisier";
  /** Doar în dezvoltare: rulează un scenariu din data/mock-sse.json în loc de un job real. */
  scenariuMock?: ScenariuMock | null;
}

export function CameraControl({ creatori, sursa = "baza", scenariuMock = null }: CameraControlProps) {
  const [selectat, setSelectat] = useState<string | null>(creatori[0]?.id ?? null);
  const [faza, setFaza] = useState<StareJob | null>(null);
  const contor = useRef(0);
  const laFaza = useCallback((f: StareJob | null) => setFaza(f), []);
  const ocupat = faza !== null && !esteTerminal(faza);

  const mock = useMemo(
    () => (scenariuMock ? { creeazaSursa: creeazaSursaMock(scenariuMock), ...optiuniMock(scenariuMock) } : null),
    // sursa nouă la fiecare creator selectat: scenariul pornește de la capăt
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scenariuMock, selectat],
  );

  return (
    <main className={styles.pagina}>
      <header className={styles.cap}>
        <div className={styles.titluri}>
          <Logo varianta="complet" inaltime={32} />
          <h1>Camera de control</h1>
          <p className={styles.subtitlu}>Alege un profil live și pornește analiza. Pașii se bifează pe rând, cât timp AI-ul lucrează.</p>
        </div>
        <BadgeDateFictive />
      </header>

      {sursa === "fisier" ? (
        <p className={styles.nota}>
          Baza de date nu a răspuns sau e goală, așa că arăt profilurile din fișierele de date. Analiza nu poate porni fără
          bază.
        </p>
      ) : null}

      {scenariuMock ? (
        <nav className={styles.mock} aria-label="Scenarii de dezvoltare">
          <p>
            Mod demonstrativ, scenariul „{scenariuMock}”. Nu se pornește niciun job real.
          </p>
          <ul className={styles.mockNav}>
            {SCENARII.map((s) => (
              <li key={s}>
                <a href={`?mock=${s}`} aria-current={s === scenariuMock ? "page" : undefined}>
                  {s}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {creatori.length === 0 ? (
        <p className={styles.nota}>Nu există profiluri live în baza de date.</p>
      ) : (
        <div className={styles.coloane}>
          <ListaCreatori creatori={creatori} selectat={selectat} laSelectie={setSelectat} dezactivat={ocupat} />
          {selectat ? (
            <AnalizaCreator
              key={`${selectat}-${scenariuMock ?? "real"}`}
              creatorId={selectat}
              laFaza={laFaza}
              porneste={mock ? async () => `job-mock-${++contor.current}` : undefined}
              creeazaSursa={mock?.creeazaSursa}
              pragLentMs={mock?.pragLentMs}
              pragCoadaMs={mock?.pragCoadaMs}
              maxIncercari={mock?.maxIncercari}
              intarzieMs={mock?.intarzieMs}
            />
          ) : null}
        </div>
      )}
    </main>
  );
}
