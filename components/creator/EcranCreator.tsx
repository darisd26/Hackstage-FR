"use client";

// Ecranul creatorului: formularul, analiza live (aceiași 6 pași ca în camera de control) și brandurile potrivite.
// Butoane portocalii: „Analizează” (AnalizaCreator) și „Opțiuni demo” (fix în colț, cerut explicit); „Caută profilul” rămâne secundar.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { AnalizaCreator } from "@/components/control/AnalizaCreator";
import { OptiuniDemo } from "@/components/intrare/OptiuniDemo";
import { BadgeDateFictive, BadgeGeneratCuAI, Button, Card, RiskLight, ScoreRing } from "@/components/ui";
import styles from "@/components/intrare/intrare.module.css";
import type { RezultatCreator } from "@/lib/creator/branduri-creator";
import { ETICHETE_NISA } from "@/lib/creator/nise";
import { fmtEur } from "@/lib/engine/format";
import type { Nisa } from "@/lib/engine/reper";
import type { StareJob } from "@/lib/types";
import cs from "./creator.module.css";

export interface ProfilLive {
  id: string;
  handle: string;
  nume: string;
  platforma: string;
  onorariu_eur: number;
  nisa: Nisa;
  oras: string;
}

export interface AnalizaAfisata {
  rezumat: string;
  valori: string[];
  nume: string;
  nisa: string;
  oras: string;
  onorariu_eur: number;
  nume_branduri: Record<string, string>;
  rezultat: RezultatCreator;
}

export interface EcranCreatorProps {
  profiluri: ProfilLive[];
  industrii: string[];
  nise: Nisa[];
  orase: string[];
  selectat: string | null;
  liniiInitiale: string[];
  onorariuInitial: string;
  numeInitial: string;
  nisaInitiala: Nisa | null;
  orasInitial: string;
  analiza: AnalizaAfisata | null;
}

const PLATFORME = [
  { cheie: "tiktok", eticheta: "TikTok" },
  { cheie: "instagram", eticheta: "Instagram" },
  { cheie: "youtube", eticheta: "YouTube" },
] as const;

type Cheie = (typeof PLATFORME)[number]["cheie"];

const normal = (h: string) => h.trim().toLowerCase().replace(/^@/, "");

export function EcranCreator({
  profiluri,
  industrii,
  nise,
  orase,
  selectat,
  liniiInitiale,
  onorariuInitial,
  numeInitial,
  nisaInitiala,
  orasInitial,
  analiza,
}: EcranCreatorProps) {
  const router = useRouter();
  const ales = profiluri.find((p) => p.id === selectat) ?? null;

  const [handles, setHandles] = useState<Record<Cheie, string>>(() => ({
    tiktok: ales?.platforma === "tiktok" ? ales.handle : "",
    instagram: ales?.platforma === "instagram" ? ales.handle : "",
    youtube: ales?.platforma === "youtube" ? ales.handle : "",
  }));
  const [nume, setNume] = useState(numeInitial || ales?.nume || "");
  const [nisa, setNisa] = useState<Nisa | null>(nisaInitiala ?? ales?.nisa ?? null);
  const [oras, setOras] = useState(orasInitial || ales?.oras || "");
  const [onorariu, setOnorariu] = useState(onorariuInitial);
  const [linii, setLinii] = useState<string[]>(liniiInitiale);
  const [acord, setAcord] = useState(ales !== null);
  const [eroare, setEroare] = useState<string | null>(null);

  const laFaza = useCallback(
    (f: StareJob | null) => {
      if (f === "gata") router.refresh();
    },
    [router],
  );

  function alegeExemplu(p: ProfilLive) {
    const cheie = (PLATFORME.some((x) => x.cheie === p.platforma) ? p.platforma : "tiktok") as Cheie;
    setHandles({ tiktok: "", instagram: "", youtube: "", [cheie]: p.handle });
    setNume(p.nume);
    setNisa(p.nisa);
    setOras(p.oras);
    if (!onorariu) setOnorariu(String(p.onorariu_eur));
    setEroare(null);
  }

  function comutaLinie(l: string) {
    setLinii((v) => (v.includes(l) ? v.filter((x) => x !== l) : [...v, l]));
  }

  function cauta() {
    setEroare(null);
    const scrise = Object.values(handles).map(normal).filter(Boolean);
    if (scrise.length === 0) return setEroare("Scrie cel puțin un handle.");
    if (!acord) return setEroare("Bifează acordul pentru analiză.");
    const gasit = profiluri.find((p) => scrise.includes(normal(p.handle)));
    if (!gasit) {
      return setEroare("În demo putem analiza doar profilurile fictive din „Opțiuni demo”. În produs îți conectezi contul.");
    }
    const q = new URLSearchParams({ id: gasit.id });
    const suma = Number(onorariu.replace(/\./g, "").replace(",", "."));
    if (onorariu.trim() && Number.isFinite(suma) && suma > 0) q.set("onorariu", String(Math.round(suma)));
    if (nume.trim()) q.set("nume", nume.trim());
    if (nisa) q.set("nisa", nisa);
    if (oras) q.set("oras", oras);
    for (const l of linii) q.append("linie", l);
    router.push(`/creator?${q.toString()}`);
  }

  return (
    <main className={styles.ecran}>
      <header className={styles.bara}>
        <Link href="/" aria-label="OVRlap, înapoi la start">
          <Logo inaltime={32} />
        </Link>
        <BadgeDateFictive />
      </header>

      <div className={styles.antet}>
        <p className={`mono ${styles.eticheta}`}>Sunt creator</p>
        <h1 className={styles.titluPagina}>Cu ce branduri ai putea lucra</h1>
        <p className={styles.explicatie}>
          Scrii cine ești, handle-urile tale, ce nu promovezi și cât ceri pe clip. AI-ul îți citește profilul o singură dată, apoi
          formula te compară cu fiecare brand, la fel cum te vede brandul.
        </p>
      </div>

      <form
        className={styles.formular}
        onSubmit={(ev) => {
          ev.preventDefault();
          cauta();
        }}
      >
        <div className={cs.identitate}>
          <div className={styles.camp}>
            <label className={styles.label} htmlFor="nume">
              Numele tău
            </label>
            <input
              id="nume"
              className={styles.input}
              type="text"
              autoComplete="name"
              maxLength={60}
              placeholder="cum vrei să apari pe card"
              value={nume}
              onChange={(e) => setNume(e.target.value)}
            />
          </div>
          <div className={styles.camp}>
            <label className={styles.label} htmlFor="oras">
              Orașul tău
            </label>
            <select id="oras" className={styles.select} value={oras} onChange={(e) => setOras(e.target.value)}>
              <option value="">Alege orașul</option>
              {orase.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset className={`${styles.camp} ${cs.grup}`}>
          <legend className={styles.label}>Nișa ta</legend>
          <div className={styles.chipuri}>
            {nise.map((n) => (
              <button key={n} type="button" className={styles.chip} aria-pressed={nisa === n} onClick={() => setNisa(n)}>
                {ETICHETE_NISA[n]}
              </button>
            ))}
          </div>
        </fieldset>

        <div className={cs.handluri}>
          {PLATFORME.map((p) => (
            <div key={p.cheie} className={styles.camp}>
              <label className={styles.label} htmlFor={`h-${p.cheie}`}>
                Handle pe {p.eticheta}
              </label>
              <input
                id={`h-${p.cheie}`}
                className={styles.input}
                type="text"
                placeholder="@handle"
                value={handles[p.cheie]}
                onChange={(e) => setHandles((v) => ({ ...v, [p.cheie]: e.target.value }))}
              />
            </div>
          ))}
        </div>

        <div className={styles.camp}>
          <label className={styles.label} htmlFor="onorariu">
            Onorariul tău pe clip (€)
          </label>
          <input
            id="onorariu"
            className={styles.input}
            type="text"
            inputMode="numeric"
            placeholder="ex. 700"
            value={onorariu}
            onChange={(e) => setOnorariu(e.target.value)}
          />
        </div>

        <fieldset className={`${styles.camp} ${cs.bife}`}>
          <legend className={styles.label}>Industrii pe care nu le promovezi</legend>
          {industrii.map((l) => (
            <label key={l} className={cs.bifa}>
              <input type="checkbox" checked={linii.includes(l)} onChange={() => comutaLinie(l)} /> {l}
            </label>
          ))}
        </fieldset>

        <label className={cs.bifa}>
          <input type="checkbox" checked={acord} onChange={(e) => setAcord(e.target.checked)} /> Sunt de acord să-mi fie
          analizat profilul public.
        </label>
        <p className={styles.explicatie}>În produs îți conectezi contul prin API-ul oficial al platformei.</p>

        <div className={styles.subsol}>
          {eroare ? (
            <p className={styles.eroare} role="alert">
              {eroare}
            </p>
          ) : null}
          <Button type="submit" varianta="secundar">
            Caută profilul
          </Button>
        </div>
      </form>

      {ales ? (
        <section className={cs.sectiune} aria-labelledby="titlu-analiza">
          <h2 id="titlu-analiza" className={styles.titluSectiune}>
            Analiza pentru {ales.handle}
          </h2>
          <AnalizaCreator key={ales.id} creatorId={ales.id} hrefRaport={() => "#branduri"} laFaza={laFaza} />
        </section>
      ) : null}

      {ales && !analiza ? (
        <p className={`${styles.explicatie} ${cs.sectiune}`}>
          Profilul nu e încă analizat. Apasă „Analizează”; brandurile apar aici când analiza e gata.
        </p>
      ) : null}

      {ales && analiza ? <Branduri analiza={analiza} /> : null}

      <OptiuniDemo
        titlu="Profiluri demo"
        explicatie="Cinci creatori fictivi, analizați live. Alege unul și completăm formularul."
        optiuni={profiluri.map((p) => ({
          id: p.id,
          titlu: p.handle,
          detalii: `${p.nume} · ${ETICHETE_NISA[p.nisa]} · ${p.oras}`,
        }))}
        ales={selectat}
        laAlegere={(id) => {
          const p = profiluri.find((x) => x.id === id);
          if (p) alegeExemplu(p);
        }}
      />
    </main>
  );
}

function Branduri({ analiza }: { analiza: AnalizaAfisata }) {
  const { rezultat, nume_branduri: nume } = analiza;
  return (
    <section id="branduri" className={cs.sectiune} aria-labelledby="titlu-branduri">
      <Card className={cs.amprenta}>
        <div className={cs.brandCap}>
          <p className={`mono ${styles.eticheta}`}>Amprenta ta</p>
          <BadgeGeneratCuAI />
        </div>
        <p className={cs.meta}>
          {analiza.nume} · {analiza.nisa} · {analiza.oras}
        </p>
        <p className={cs.text}>{analiza.rezumat}</p>
        <p className={cs.meta}>
          Valori: {analiza.valori.join(", ")} · Onorariu folosit: {fmtEur(analiza.onorariu_eur)}
        </p>
      </Card>

      <h2 id="titlu-branduri" className={styles.titluSectiune}>
        Brandurile care ți se potrivesc
      </h2>
      {rezultat.potrivite.length === 0 ? (
        <p className={styles.explicatie}>Niciun brand nu trece de filtre. Vezi mai jos de ce.</p>
      ) : (
        <ul className={cs.grila}>
          {rezultat.potrivite.map((p) => (
            <li key={p.brand_id}>
              <Card className={cs.brand}>
                <div className={cs.brandCap}>
                  <ScoreRing scor={p.card.scor} marime={72} />
                  <div>
                    <h3 className={cs.brandNume}>{nume[p.brand_id] ?? p.brand_id}</h3>
                    <p className={cs.meta}>{p.industrie}</p>
                  </div>
                </div>
                <RiskLight semafor={p.card.semafor} motiv={p.card.semafor_motiv} />
                <p className={cs.text}>{p.card.de_ce}</p>
                {p.card.atentie ? (
                  <p className={cs.text}>
                    <span className={`mono ${styles.eticheta}`}>Atenție</span> {p.card.atentie}
                  </p>
                ) : null}
                <p className={`mono ${cs.cifre}`}>
                  Onorariu {fmtEur(p.card.onorariu_eur)}
                  {p.card.cost_pe_vizualizare_eur !== null
                    ? ` · ${fmtEur(p.card.cost_pe_vizualizare_eur, 3)} pe vizualizare`
                    : ""}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {rezultat.exclusi.length > 0 ? (
        <>
          <h3 className={styles.titluSectiune}>Branduri care nu se potrivesc</h3>
          <ul className={cs.exclusi}>
            {rezultat.exclusi.map((e) => (
              <li key={e.brand_id} className={cs.exclus}>
                <strong>{nume[e.brand_id] ?? e.brand_id}</strong>
                <span className={cs.meta}>{e.industrie}</span>
                <span>{e.text}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
