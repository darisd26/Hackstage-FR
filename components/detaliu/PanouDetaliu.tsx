"use client";

// Panoul de detaliu al creatorului (ecranul 5), lateral, deasupra top-ului.
// Antetul vine imediat din `creator` (același obiect ca pe card, deci același scor); restul după GET /api/creator/:id.

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Badge, BadgeDateFictive, Button, RiskLight, ScoreRing } from "@/components/ui";
import {
  fmtGrupa,
  fmtK,
  fmtMultiplicator,
  fmtNumar,
  fmtNumarFix,
  fmtProcent,
  numeLuna,
} from "@/lib/engine/format";
import { citesteAmprenta } from "@/lib/amprenta/sesiune";
import type { ExtraDetaliu } from "@/lib/engine/detaliu";
import type { DetaliuCreator, GrupaVarsta, Motivator, PotrivireCreator } from "@/lib/types";
import { CardPotrivire } from "./CardPotrivire";
import { ConceptInPanou } from "./ConceptInPanou";
import { CumColaborati } from "./CumColaborati";
import { Cost } from "./Cost";
import { GraficLunar } from "./GraficLunar";
import { Radar } from "./Radar";
import { RaportInPanou } from "./RaportInPanou";
import { Semnatura } from "./Semnatura";
import styles from "./detaliu.module.css";

const DURATA_IESIRE_MS = 120;
const GRUPE: GrupaVarsta[] = ["13-17", "18-24", "25-34", "35-44", "45+"];
const PLATFORME: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };
const NUME_MOTIVATOR: Record<Motivator, string> = {
  distractie: "Distracție",
  apartenenta: "Apartenență",
  economie: "Economie",
  statut: "Statut",
  curiozitate: "Curiozitate",
  siguranta: "Siguranță",
};

/** Ce întoarce ruta: contractul + `extra` (regulile „cum colaborați”, brandul, prețul nișei). */
type DetaliuPanou = DetaliuCreator & { extra?: ExtraDetaliu };

type Stare = { tip: "incarca" } | { tip: "eroare"; mesaj: string } | { tip: "gata"; detaliu: DetaliuPanou };

export interface PanouDetaliuProps {
  creator: PotrivireCreator;
  brandId: string;
  onInchide: () => void;
}

export function PanouDetaliu({ creator: c, brandId, onInchide }: PanouDetaliuProps) {
  const [stare, setStare] = useState<Stare>({ tip: "incarca" });
  const [incercare, setIncercare] = useState(0);
  const [faza, setFaza] = useState<"intra" | "vizibil" | "iese">("intra");
  const panou = useRef<HTMLElement>(null);
  const titluId = `detaliu-titlu-${c.creator_id}`;

  // intrare: un cadru după montare, ca tranziția să pornească
  useEffect(() => {
    const cadru = requestAnimationFrame(() => setFaza("vizibil"));
    return () => cancelAnimationFrame(cadru);
  }, []);

  const inchide = useCallback(() => {
    setFaza("iese");
    window.setTimeout(onInchide, DURATA_IESIRE_MS);
  }, [onInchide]);

  // scroll-ul paginii blocat cât e deschis; focusul intră în panou
  useEffect(() => {
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panou.current?.focus();
    return () => {
      document.body.style.overflow = anterior;
    };
  }, []);

  useEffect(() => {
    const laTasta = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") inchide();
    };
    document.addEventListener("keydown", laTasta);
    return () => document.removeEventListener("keydown", laTasta);
  }, [inchide]);

  // încărcarea detaliului
  useEffect(() => {
    const control = new AbortController();
    setStare({ tip: "incarca" });
    // Dacă top-ul s-a calculat pe amprenta corectată pe ecranul 3, trimitem aceeași amprentă (POST),
    // ca scorul din panou să fie cel de pe card. Altfel, amprenta fixă a brandului (GET).
    const salvata = citesteAmprenta();
    const url = `/api/creator/${encodeURIComponent(c.creator_id)}`;
    const cerere =
      salvata && salvata.id === brandId
        ? fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ amprenta: salvata }),
            signal: control.signal,
          })
        : fetch(`${url}?brand=${encodeURIComponent(brandId)}`, { signal: control.signal });
    cerere
      .then(async (r) => {
        const corp = await r.json().catch(() => null);
        if (!r.ok) throw new Error(corp?.eroare ?? "Nu am putut încărca detaliile.");
        setStare({ tip: "gata", detaliu: corp as DetaliuPanou });
      })
      .catch((e: unknown) => {
        if (control.signal.aborted) return;
        setStare({ tip: "eroare", mesaj: e instanceof Error ? e.message : "Nu am putut încărca detaliile." });
      });
    return () => control.abort();
  }, [c.creator_id, brandId, incercare]);

  // focusul rămâne în panou (Tab circular)
  const laTasta = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "Tab" || !panou.current) return;
    const elemente = panou.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
    if (elemente.length === 0) return;
    const prim = elemente[0]!;
    const ultim = elemente[elemente.length - 1]!;
    const activ = document.activeElement;
    if (e.shiftKey && (activ === prim || activ === panou.current)) {
      e.preventDefault();
      ultim.focus();
    } else if (!e.shiftKey && activ === ultim) {
      e.preventDefault();
      prim.focus();
    }
  };

  const d = stare.tip === "gata" ? stare.detaliu : null;
  const platforma = PLATFORME[c.platforma] ?? c.platforma;

  return createPortal(
    <div className={styles.fundal} data-faza={faza} onClick={inchide}>
      <aside
        ref={panou}
        className={styles.panou}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titluId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={laTasta}
      >
        <header className={styles.antet}>
          <div className={styles.antetRand}>
            <span className={styles.initiale} aria-hidden="true">
              {c.initiale}
            </span>
            <div className={styles.antetText}>
              <h2 id={titluId} className={styles.nume}>
                {c.nume_afisat}
              </h2>
              <p className={`mono ${styles.meta}`}>
                {c.handle} · {c.nisa} · {platforma} · {fmtK(c.urmaritori)} urmăritori
                {d?.creator.oras ? ` · ${d.creator.oras}` : ""}
              </p>
            </div>
            <Button varianta="fantoma" onClick={inchide}>
              Închide
            </Button>
          </div>
          <div className={styles.antetScor}>
            <ScoreRing scor={c.scor} marime={112} />
            <div className={styles.antetRisc}>
              <RiskLight semafor={c.semafor} motiv={c.semafor_motiv} />
              <BadgeDateFictive />
            </div>
          </div>
        </header>

        <div className={styles.corp}>
          {stare.tip === "incarca" && <Schelet />}

          {stare.tip === "eroare" && (
            <div className={styles.eroare} role="alert">
              <p>{stare.mesaj}</p>
              <Button varianta="secundar" onClick={() => setIncercare((n) => n + 1)}>
                Încearcă din nou
              </Button>
            </div>
          )}

          {d && <Continut d={d} p={c} brandId={brandId} />}
        </div>
      </aside>
    </div>,
    document.body,
  );
}

// ---------- schelet (fără spinner) ----------

function Schelet() {
  return (
    <div className={styles.schelet} aria-busy="true" aria-label="Se încarcă detaliile">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={styles.sceletSectiune}>
          <div className={`${styles.sceletBloc} ${styles.sceletTitlu}`} />
          <div className={styles.sceletBloc} />
          <div className={`${styles.sceletBloc} ${styles.sceletScurt}`} />
        </div>
      ))}
    </div>
  );
}

// ---------- conținutul, după răspuns ----------

function Sectiune({ titlu, children }: { titlu: string; children: React.ReactNode }) {
  return (
    <section className={styles.sectiune}>
      <h3 className={styles.titluSectiune}>{titlu}</h3>
      {children}
    </section>
  );
}

/** Bară dublă: ținta (indigo) și creatorul (portocaliu), pe aceeași scară 0–100. */
function BaraDubla({ eticheta, tinta, creator }: { eticheta: string; tinta: number; creator: number }) {
  return (
    <div className={styles.dubla}>
      <span className={styles.dublaEticheta}>{eticheta}</span>
      <div className={styles.dublaBare}>
        <div className={styles.pista}>
          <div className={styles.umplutIndigo} style={{ width: `${Math.min(100, tinta)}%` }} />
        </div>
        <div className={styles.pista}>
          <div className={styles.umplutPortocaliu} style={{ width: `${Math.min(100, creator)}%` }} />
        </div>
      </div>
      <span className={`mono ${styles.dublaCifre}`}>
        {fmtProcent(tinta, 0)} · {fmtProcent(creator, 0)}
      </span>
    </div>
  );
}

// `p` = cardul de pe ecran (aceleași texte și același scor ca pe card); `d` = restul detaliului, de la API.
// Ordinea: semnătura → de ce → cum colaborați → cost → audiența → radarul → integritatea → campanii → clipuri → conceptul → cardul.
function Continut({ d, p, brandId }: { d: DetaliuPanou; p: PotrivireCreator; brandId: string }) {
  const arataFormate = d.ce_ii_merge.length > 1;
  const arataMotivatori = Object.values(d.audienta.motivatori).some((v) => v > 0);
  const numeBrand = d.extra?.brand.nume ?? "Brandul";
  const platformeText = Object.entries(d.creator.platforme)
    .filter(([, n]) => n !== null)
    .map(([k, n]) => `${PLATFORME[k] ?? k} ${fmtK(n as number)}`)
    .join(" · ");

  return (
    <>
      <Semnatura brand={d.radar.brand} creator={d.radar.creator} scor={p.scor} numeBrand={numeBrand} numeCreator={p.nume_afisat} />

      {/* platforma principală e deja în antet; rândul apare doar dacă aduce ceva nou */}
      {(d.creator.bio || d.creator.agentie || platformeText.includes(" · ")) && (
        <div className={styles.infoCreator}>
          {d.creator.bio && <p>{d.creator.bio}</p>}
          <p className={styles.mut}>
            {platformeText}
            {d.creator.agentie ? ` · Agenție: ${d.creator.agentie}` : ""}
          </p>
        </div>
      )}

      <Sectiune titlu="De ce se potrivește">
        <p>{p.de_ce}</p>
        {p.atentie && p.atentie !== p.semafor_motiv && (
          <p>
            <strong>Atenție.</strong> {p.atentie}
          </p>
        )}
        {arataFormate && (
          <ul className={styles.lista} aria-label="Formatele lui, față de media vizualizărilor">
            {d.ce_ii_merge.map((f) => (
              <li key={f.format} className={styles.randLista}>
                <span>
                  {f.format} ({f.clipuri} {f.clipuri === 1 ? "clip" : "clipuri"})
                </span>
                <span className="mono">{fmtMultiplicator(f.multiplicator)}</span>
              </li>
            ))}
          </ul>
        )}
      </Sectiune>

      {d.extra && (
        <Sectiune titlu="Cum colaborați">
          <CumColaborati reguli={d.extra.colaborare} />
        </Sectiune>
      )}

      <Sectiune titlu="Costul">
        <Cost card={p} cpmNisa={d.extra?.cpm_nisa ?? null} />
      </Sectiune>

      <Sectiune titlu="Audiența față de ținta ta">
        <div className={styles.legenda}>
          <span className={styles.legendaItem}>
            <span className={`${styles.cheie} ${styles.cheieIndigo}`} aria-hidden="true" />
            Ținta ta
          </span>
          <span className={styles.legendaItem}>
            <span className={`${styles.cheie} ${styles.cheiePortocaliu}`} aria-hidden="true" />
            Audiența creatorului
          </span>
        </div>
        <div className={styles.dubleGrup}>
          {GRUPE.map((g) => (
            <BaraDubla key={g} eticheta={`${fmtGrupa(g)} ani`} tinta={d.audienta.varsta.tinta[g] ?? 0} creator={d.audienta.varsta.creator[g] ?? 0} />
          ))}
          <BaraDubla eticheta="Bărbați" tinta={d.audienta.gen.tinta.B} creator={d.audienta.gen.creator.B} />
          <BaraDubla eticheta="Femei" tinta={d.audienta.gen.tinta.F} creator={d.audienta.gen.creator.F} />
        </div>
        <h4 className={styles.subtitlu}>Orașele audienței</h4>
        <ul className={styles.lista}>
          {d.audienta.orase.map((o) => (
            <li key={o.oras} className={styles.randLista}>
              <span>
                {o.oras} {o.in_tinta && <Badge varianta="indigo">în țintă</Badge>}
              </span>
              <span className="mono">{fmtProcent(o.procent, 0)}</span>
            </li>
          ))}
        </ul>
      </Sectiune>

      {arataMotivatori && (
        <Sectiune titlu="Ce îl mișcă pe public">
          <ul className={styles.lista}>
            {(Object.keys(NUME_MOTIVATOR) as Motivator[]).map((m) => (
              <li key={m} className={styles.motivator}>
                <span>{NUME_MOTIVATOR[m]}</span>
                <div className={styles.pista}>
                  <div className={styles.umplutIndigo} style={{ width: `${Math.min(100, d.audienta.motivatori[m] * 100)}%` }} />
                </div>
                <span className="mono">{fmtNumar(d.audienta.motivatori[m] * 100, 0)}%</span>
              </li>
            ))}
          </ul>
        </Sectiune>
      )}

      <Sectiune titlu="Tonul: brandul față de creator">
        <Radar axe={d.radar.axe} brand={d.radar.brand} creator={d.radar.creator} numeBrand="Brandul" numeCreator={p.nume_afisat} />
      </Sectiune>

      <Sectiune titlu="Integritatea urmăritorilor">
        <p>
          Indice de semne: <span className="mono">{fmtNumarFix(d.integritate.S, 2)}</span> din 1 (0 = niciun semn).{" "}
          {p.semne.length === 0 && "Niciun semn găsit în date."}
        </p>
        {p.semne.length > 0 && (
          <ul className={styles.lista} aria-label="Semnele găsite">
            {p.semne.map((s) => (
              <li key={s.cod} className={styles.semn}>
                <span className={`mono ${styles.codSemn}`}>{s.cod.toUpperCase()}</span>
                <span>{s.text}</span>
                <span className={`mono ${styles.semnVal}`}>{fmtNumarFix(s.valoare, 2)}</span>
              </li>
            ))}
          </ul>
        )}
        <GraficLunar valori={d.integritate.urmaritori_lunari} />
      </Sectiune>

      <Sectiune titlu="Campaniile anterioare">
        {d.campanii.length === 0 ? (
          <p className={styles.mut}>Nu are campanii anterioare în date.</p>
        ) : (
          <ul className={styles.lista}>
            {d.campanii.map((k) => (
              <li key={`${k.brand}-${k.data}`} className={styles.randLista}>
                <span>
                  {k.brand}, {numeLuna(k.data, 2026)} · {k.la_timp ? "la timp" : "cu întârziere"}
                </span>
                <span className="mono">
                  {k.vizualizari > 0 ? `${fmtK(k.vizualizari)} · ${fmtMultiplicator(k.fata_de_media_lui)} față de media lui` : "vizualizări necunoscute"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Sectiune>

      <Sectiune titlu="Clipurile">
        <ul className={styles.clipuri}>
          {d.clipuri.map((k) => (
            <li key={k.id} className={styles.clip}>
              <div className={styles.clipCap}>
                <span className={styles.clipFormat}>{k.format}</span>
                {k.sponsorizat && <Badge varianta="neutru">sponsorizat</Badge>}
                <span className={`mono ${styles.mut}`}>{k.data}</span>
              </div>
              <p className={styles.clipDescriere}>{k.descriere}</p>
              <p className={`mono ${styles.clipCifre}`}>
                {k.vizualizari > 0 ? `${fmtK(k.vizualizari)} vizualizări · ${fmtMultiplicator(k.performanta)}` : "vizualizări ascunse"}
                {k.hook.tip !== "necunoscut" && ` · hook: ${k.hook.tip} (${fmtNumar(k.hook.nota, 1)})`}
              </p>
            </li>
          ))}
        </ul>
      </Sectiune>

      {d.fisa.length > 0 && (
        <Sectiune titlu="Fișa creatorului">
          <ul className={styles.lista}>
            {d.fisa.map((f) => (
              <li key={f.categorie} className={styles.fisa}>
                <div className={styles.randLista}>
                  <strong>{f.nume}</strong>
                  <span className="mono">{fmtNumar(f.nota, 1)}</span>
                </div>
                <p className={styles.mut}>{f.motiv}</p>
              </li>
            ))}
          </ul>
        </Sectiune>
      )}

      <Sectiune titlu="Ce a găsit analiza">
        <RaportInPanou creatorId={p.creator_id} />
      </Sectiune>

      <Sectiune titlu="Conceptul de campanie">
        <ConceptInPanou brandId={brandId} creatorId={p.creator_id} />
      </Sectiune>

      <Sectiune titlu="Cardul de potrivire">
        <CardPotrivire
          brandId={brandId}
          creatorId={p.creator_id}
          numeBrand={numeBrand}
          numeCreator={p.nume_afisat}
          scor={p.scor}
          deCe={p.de_ce}
          tonBrand={d.radar.brand}
          tonCreator={d.radar.creator}
        />
      </Sectiune>
    </>
  );
}
