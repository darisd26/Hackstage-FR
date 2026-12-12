"use client";

// Analiza AI a creatorului, din GET /api/creator/:id/raport: publicul, valorile, comentariile, riscurile,
// semnele bune, presa și verificarea finală. Totul e generat cu AI, deci secțiunea are badge-ul.
// Dacă raportul lipsește, restul panoului merge mai departe.

import { useEffect, useState } from "react";
import { BadgeGeneratCuAI, RiskLight, type RiskLightProps } from "@/components/ui";
import { fmtNumar } from "@/lib/engine/format";
import styles from "./detaliu.module.css";

type Semafor = RiskLightProps["semafor"];
type CheieProcent = "poz" | "intre" | "gen" | "crit" | "tox";

interface RiscRaport {
  tip: string;
  gravitate: string;
  text: string;
  citat?: string;
  sursa?: string;
}

/** Doar câmpurile din RaportAnaliza (lib/analiza/raport.ts) pe care le arată panoul. */
interface RaportPanou {
  amprenta?: { valori?: string[]; rezumat?: string } | null;
  public?: { descriere?: string } | null;
  comentarii?: { procente?: Partial<Record<CheieProcent, number>> } | null;
  riscuri?: RiscRaport[];
  semne_bune?: unknown[];
  nimic_in_presa?: boolean | null;
  verificare_finala?: { facuta: boolean; observatii: string[] };
  pasi_esuati?: string[];
}

type Stare = { tip: "incarca" } | { tip: "lipsa"; mesaj: string } | { tip: "gata"; raport: RaportPanou };

const NUME_PROCENT: Record<CheieProcent, string> = {
  poz: "Pozitive",
  intre: "Întrebări",
  gen: "Generale",
  crit: "Critice",
  tox: "Toxice",
};

function semaforDin(gravitate: string): Semafor {
  const g = gravitate.toLowerCase();
  if (g.startsWith("mare") || g.startsWith("ridic") || g.startsWith("crit")) return "rosu";
  if (g.startsWith("medi")) return "galben";
  return "verde";
}

function numeSursa(sursa: string): string {
  const [tip, nr] = sursa.split(":");
  if (tip === "clip" && nr) return `clipul ${nr}`;
  if (tip?.startsWith("coment") && nr) return `comentariul ${nr}`;
  if (tip === "presa") return "presa";
  return sursa;
}

function textSemn(s: unknown): string {
  if (typeof s === "string") return s;
  if (s && typeof s === "object") {
    const o = s as { text?: unknown; descriere?: unknown };
    if (typeof o.text === "string") return o.text;
    if (typeof o.descriere === "string") return o.descriere;
  }
  return "";
}

export function RaportInPanou({ creatorId }: { creatorId: string }) {
  const [stare, setStare] = useState<Stare>({ tip: "incarca" });

  useEffect(() => {
    const control = new AbortController();
    setStare({ tip: "incarca" });
    fetch(`/api/creator/${encodeURIComponent(creatorId)}/raport`, { signal: control.signal })
      .then(async (r) => {
        const corp = await r.json().catch(() => null);
        if (r.status === 404) throw new Error("Analiza AI pentru acest creator nu e încă gata.");
        if (!r.ok || !corp) throw new Error(corp?.eroare ?? "Nu am putut încărca analiza AI.");
        setStare({ tip: "gata", raport: corp as RaportPanou });
      })
      .catch((e: unknown) => {
        if (control.signal.aborted) return;
        setStare({ tip: "lipsa", mesaj: e instanceof Error ? e.message : "Nu am putut încărca analiza AI." });
      });
    return () => control.abort();
  }, [creatorId]);

  if (stare.tip === "incarca") {
    return <div className={styles.sceletBloc} aria-busy="true" aria-label="Se încarcă analiza AI" />;
  }
  if (stare.tip === "lipsa") return <p className={styles.mut}>{stare.mesaj}</p>;
  return <Raport r={stare.raport} />;
}

function Raport({ r }: { r: RaportPanou }) {
  const valori = r.amprenta?.valori ?? [];
  const riscuri = r.riscuri ?? [];
  const semne = (r.semne_bune ?? []).map(textSemn).filter((t) => t !== "");
  const procente = r.comentarii?.procente ?? {};
  const chei = (Object.keys(NUME_PROCENT) as CheieProcent[]).filter((k) => (procente[k] ?? 0) > 0);
  // procentele pot veni ca 0–1 sau 0–100
  const scara = chei.every((k) => (procente[k] ?? 0) <= 1) ? 100 : 1;
  const observatii = r.verificare_finala?.observatii ?? [];
  const pasiEsuati = r.pasi_esuati ?? [];

  return (
    <>
      <div>
        <BadgeGeneratCuAI />
      </div>

      {r.amprenta?.rezumat && <p>{r.amprenta.rezumat}</p>}

      {r.public?.descriere && (
        <>
          <h4 className={styles.subtitlu}>Publicul</h4>
          <p>{r.public.descriere}</p>
        </>
      )}

      {valori.length > 0 && (
        <>
          <h4 className={styles.subtitlu}>Valorile lui</h4>
          <p>{valori.join(", ")}</p>
        </>
      )}

      {chei.length > 0 && (
        <>
          <h4 className={styles.subtitlu}>Comentariile</h4>
          <ul className={styles.lista}>
            {chei.map((k) => (
              <li key={k} className={styles.randLista}>
                <span>{NUME_PROCENT[k]}</span>
                <span className="mono">{fmtNumar((procente[k] ?? 0) * scara, 0)}%</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <h4 className={styles.subtitlu}>Riscurile</h4>
      {riscuri.length === 0 ? (
        <p className={styles.mut}>Analiza nu a găsit riscuri în textele lui.</p>
      ) : (
        <ul className={styles.lista}>
          {riscuri.map((x, i) => (
            <li key={`${x.tip}-${i}`}>
              <RiskLight semafor={semaforDin(x.gravitate)} motiv={x.text} />
              {(x.citat || x.sursa) && (
                <p className={`mono ${styles.mut}`}>
                  {x.citat ? `„${x.citat}”` : ""}
                  {x.citat && x.sursa ? " · " : ""}
                  {x.sursa ? numeSursa(x.sursa) : ""}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      {semne.length > 0 && (
        <>
          <h4 className={styles.subtitlu}>Semnele bune</h4>
          <ul className={styles.lista}>
            {semne.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </>
      )}

      {r.nimic_in_presa === true && <p className={styles.mut}>În presă nu am găsit nimic despre el.</p>}
      {r.nimic_in_presa === false && <p className={styles.mut}>Apare în presă; ce contează e trecut la riscuri.</p>}

      {observatii.length > 0 && (
        <>
          <h4 className={styles.subtitlu}>Verificarea finală</h4>
          <ul className={styles.lista}>
            {observatii.map((o, i) => (
              <li key={i} className={styles.mut}>
                {o}
              </li>
            ))}
          </ul>
        </>
      )}

      {pasiEsuati.length > 0 && (
        <p className={styles.mut}>Unii pași ai analizei n-au mers ({pasiEsuati.join(", ")}), deci părțile lor lipsesc.</p>
      )}
    </>
  );
}
