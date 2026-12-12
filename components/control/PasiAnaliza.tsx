"use client";

import type { ReactNode } from "react";
import { BadgeGeneratCuAI } from "@/components/ui";
import { formatNumar } from "@/lib/analiza/format";
import type { StareJob, StarePas } from "@/lib/types";
import type { StareConexiune } from "./conexiune";
import {
  PRAG_COADA_MS,
  PRAG_LENT_MS,
  coadaLenta,
  esteLent,
  esteTerminal,
  numarGata,
  pasCurent,
  pasEsuat,
  stareInitiala,
  type PasUi,
  type StareControl,
} from "./stare";
import { useProgresJob, type OptiuniProgres } from "./useProgresJob";
import styles from "./control.module.css";

const CUVANT: Record<StarePas, string> = {
  asteapta: "ÎN AȘTEPTARE",
  in_lucru: "ÎN LUCRU",
  gata: "GATA",
  reincerc: "REÎNCERC",
  esuat: "EȘUAT",
};

const CLASA_PAS: Record<StarePas, string> = {
  asteapta: styles.pasAsteapta,
  in_lucru: styles.pasInLucru,
  gata: styles.pasGata,
  reincerc: styles.pasReincerc,
  esuat: styles.pasEsuat,
};

const TITLU: Record<StareJob, string> = {
  in_coada: "În coadă",
  in_lucru: "Analiză în lucru",
  gata: "Analiză gata",
  esuat: "Analiza s-a oprit",
};

function Semn({ stare }: { stare: StarePas }): ReactNode {
  switch (stare) {
    case "gata":
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" className={styles.semnPlin} />
          <path d="M7 12.5l3.2 3.2L17 8.8" className={styles.tick} />
        </svg>
      );
    case "esuat":
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" className={styles.semnContur} />
          <path d="M8 8l8 8M16 8l-8 8" className={styles.cruce} />
        </svg>
      );
    case "in_lucru":
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" className={styles.semnContur} />
          <circle cx="12" cy="12" r="4" className={styles.puls} />
        </svg>
      );
    case "reincerc":
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" className={styles.semnContur} />
          <path d="M16.5 9.5A5 5 0 1 0 17 13M16.5 6v3.5H13" className={styles.cruce} />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" className={styles.semnGol} />
        </svg>
      );
  }
}

function Pas({ pas }: { pas: PasUi }) {
  const activ = pas.stare === "in_lucru" || pas.stare === "reincerc";
  // Mesajul pasului e text produs de AI doar la pașii care au folosit un model.
  const generat = pas.stare === "gata" && pas.model !== null && pas.mesaj !== null;
  return (
    <li className={`${styles.pas} ${CLASA_PAS[pas.stare]}`} aria-current={activ ? "step" : undefined}>
      <span className={styles.semn}>
        <Semn stare={pas.stare} />
      </span>
      <div className={styles.pasCorp}>
        <div className={styles.pasRand}>
          <span className={styles.pasEticheta}>{pas.eticheta}</span>
          <span className={styles.pasStare}>{CUVANT[pas.stare]}</span>
        </div>
        {pas.mesaj ? (
          <p className={styles.pasMesaj}>
            {pas.mesaj}
            {generat ? <BadgeGeneratCuAI /> : null}
          </p>
        ) : null}
      </div>
    </li>
  );
}

function Avertisment({
  eticheta,
  alerta,
  children,
}: {
  eticheta: string;
  alerta?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={styles.avertisment} role={alerta ? "alert" : "status"}>
      <span className={styles.avEticheta}>{eticheta}</span>
      <div className={styles.avText}>{children}</div>
    </div>
  );
}

export interface PasiAnalizaVizualProps {
  stare: StareControl;
  /** Ceasul local în ms, pentru pragurile de „AI lent” și „coadă lungă”. */
  acum: number;
  conexiune?: StareConexiune;
  /** Înainte de pornire: pașii apar în așteptare, fără mesaje de coadă. */
  inactiv?: boolean;
  pragLentMs?: number;
  pragCoadaMs?: number;
  hrefRaport?: string;
  laReincearca?: () => void;
}

/** Partea desenată: primește starea și nu face nicio cerere. Se poate randa și pe server (teste). */
export function PasiAnalizaVizual({
  stare,
  acum,
  conexiune = { tip: "ok" },
  inactiv = false,
  pragLentMs = PRAG_LENT_MS,
  pragCoadaMs = PRAG_COADA_MS,
  hrefRaport,
  laReincearca,
}: PasiAnalizaVizualProps) {
  const terminat = esteTerminal(stare.faza);
  const total = stare.pasi.length;
  const gata = numarGata(stare);
  const curent = pasCurent(stare);
  const esuat = pasEsuat(stare);
  const lent = inactiv ? null : esteLent(stare, acum, pragLentMs);
  const coada = inactiv ? null : coadaLenta(stare, acum, pragCoadaMs);
  const titlu = inactiv ? "Gata de pornit" : TITLU[stare.faza];

  let anunt = "";
  if (!inactiv) {
    if (stare.faza === "gata") anunt = "Analiza e gata.";
    else if (stare.faza === "esuat") anunt = "Analiza s-a oprit.";
    else if (stare.faza === "in_coada") anunt = "Analiza e în coadă.";
    else if (curent) {
      anunt = `Pasul ${stare.pasi.indexOf(curent) + 1} din ${total}: ${curent.eticheta}, ${CUVANT[curent.stare].toLowerCase()}.`;
    }
  }

  return (
    <section className={styles.panou} aria-label="Progresul analizei" aria-busy={!inactiv && !terminat}>
      <header className={styles.panouCap}>
        <h2 className={styles.panouTitlu}>{titlu}</h2>
        <span className={styles.contor}>
          {formatNumar(gata)} din {formatNumar(total)} pași
        </span>
      </header>

      {conexiune.tip === "reconectare" ? (
        <Avertisment eticheta="CONEXIUNE">
          <p>
            Conexiunea cu serverul s-a întrerupt. Reconectez… (încercarea {formatNumar(conexiune.incercare)} din{" "}
            {formatNumar(conexiune.max)}). Pașii de mai jos rămân așa cum erau.
          </p>
        </Avertisment>
      ) : null}
      {conexiune.tip === "pierduta" ? (
        <Avertisment eticheta="CONEXIUNE" alerta>
          <p>Nu mă pot reconecta la server. Analiza poate continua în fundal, dar nu mai văd progresul.</p>
          {laReincearca ? (
            <button type="button" className={styles.butonSec} onClick={laReincearca}>
              Încearcă din nou
            </button>
          ) : null}
        </Avertisment>
      ) : null}
      {coada?.lenta ? (
        <Avertisment eticheta="ÎN COADĂ">
          <p>
            Analiza așteaptă de {formatNumar(coada.secunde)} de secunde un worker liber. Dacă worker-ul nu e pornit,
            analiza începe abia după ce îl pornești.
          </p>
        </Avertisment>
      ) : null}
      {lent?.lent ? (
        <Avertisment eticheta="AI LENT">
          <p>
            AI-ul răspunde mai lent decât de obicei
            {lent.pas ? `: pasul „${lent.pas.eticheta}”` : ""} durează de {formatNumar(lent.secunde)} de secunde. Mai
            aștept; dacă pasul expiră, îl reîncerc singur.
          </p>
        </Avertisment>
      ) : null}

      <ol className={styles.pasi}>
        {stare.pasi.map((p) => (
          <Pas key={p.cheie} pas={p} />
        ))}
      </ol>

      {stare.faza === "gata" ? (
        <div className={styles.rezultat}>
          <div className={styles.rezultatCap}>
            <strong>Raportul e gata.</strong>
            <BadgeGeneratCuAI />
          </div>
          {hrefRaport ? (
            <a className={styles.legatura} href={hrefRaport}>
              Vezi raportul
            </a>
          ) : null}
        </div>
      ) : null}
      {stare.faza === "esuat" ? (
        <div className={styles.rezultat} role="alert">
          <div className={styles.rezultatCap}>
            <strong>
              {esuat ? `Analiza s-a oprit la pasul „${esuat.eticheta}”.` : "Analiza a eșuat."}
            </strong>
          </div>
          <p className={styles.rezultatText}>{esuat?.mesaj ?? "Poți încerca din nou."}</p>
        </div>
      ) : null}

      <p className={styles.sr} role="status" aria-live="polite">
        {anunt}
      </p>
    </section>
  );
}

export interface PasiAnalizaProps extends OptiuniProgres {
  jobId: string;
  hrefRaport?: string;
  pragLentMs?: number;
  pragCoadaMs?: number;
}

/**
 * Componenta reutilizabilă: primește id-ul unui job (analiza unui creator), se leagă la SSE
 * (/api/jobs/[id]/events) și afișează pașii care se bifează pe rând.
 */
export function PasiAnaliza({ jobId, hrefRaport, pragLentMs, pragCoadaMs, ...optiuni }: PasiAnalizaProps) {
  const { stare, conexiune, acum, reincearca } = useProgresJob(jobId, optiuni);
  return (
    <PasiAnalizaVizual
      stare={stare}
      acum={acum}
      conexiune={conexiune}
      hrefRaport={hrefRaport}
      pragLentMs={pragLentMs}
      pragCoadaMs={pragCoadaMs}
      laReincearca={reincearca}
    />
  );
}

/** Starea de dinaintea pornirii, pentru ecranele care vor să arate pașii înainte de buton. */
export function PasiAnalizaInactiv() {
  return <PasiAnalizaVizual stare={stareInitiala("analiza_creator", 0)} acum={0} inactiv />;
}
