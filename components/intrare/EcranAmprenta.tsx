"use client";

// Ecranul 3 · Amprenta brandului (anexe/PLAN_DEZVOLTARE §2 pasul 2 și §7):
// ce a înțeles AI-ul, EDITABIL, cu sursa fiecărei trăsături și „Am presupus că…”; pașii AI se bifează în timp ce
// lucrează. La „Caută creatori”, amprenta corectată merge pe ecranul 4 (care o trimite la /api/match).
// Valorile se aleg doar din lista fixă de 30, liniile roșii doar din lista fixă de subiecte (anexe/03).
// Fișa patronului (P8) e nivelul 3: nu e aici.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Logo } from "@/components/brand/Logo";
import { Badge, BadgeDateFictive, BadgeGeneratCuAI, Button } from "@/components/ui";
import { citesteBriefCustom, salveazaAmprenta } from "@/lib/amprenta/sesiune";
import { fmtEur } from "@/lib/engine/format";
import {
  SUBIECTE_SENSIBILE,
  VALORI,
  type AmprentaBrand,
  type AxaTon,
  type EvenimentProgres,
  type GrupaVarsta,
  type SubiectSensibil,
  type SursaCampo,
  type Valoare,
} from "@/lib/types";
import { aplicaEveniment, PasiAi, type PasAfisat } from "./PasiAi";
import styles from "./intrare.module.css";

const PASI_INITIALI: PasAfisat[] = [
  { cheie: "citire_site", eticheta: "Citesc site-ul", stare: "asteapta", mesaj: null },
  { cheie: "public", eticheta: "Public", stare: "asteapta", mesaj: null },
  { cheie: "valori", eticheta: "Valori", stare: "asteapta", mesaj: null },
  { cheie: "linii_rosii", eticheta: "Linii roșii", stare: "asteapta", mesaj: null },
  { cheie: "potrivire", eticheta: "Caut creatori", stare: "asteapta", mesaj: null },
];

const SURSA: Record<SursaCampo, string> = {
  site: "din site",
  brief: "din brief",
  detalii: "din detaliile firmei",
  ambele: "din site și brief",
};

const AXE: { cheie: AxaTon; eticheta: string }[] = [
  { cheie: "umor", eticheta: "Umor" },
  { cheie: "seriozitate", eticheta: "Seriozitate" },
  { cheie: "energie", eticheta: "Energie" },
  { cheie: "eleganta", eticheta: "Eleganță" },
  { cheie: "autenticitate", eticheta: "Autenticitate" },
  { cheie: "controversa", eticheta: "Controversă" },
];

const GRUPE: GrupaVarsta[] = ["13-17", "18-24", "25-34", "35-44", "45+"];
const PLATFORME: { cheie: string; eticheta: string }[] = [
  { cheie: "tiktok", eticheta: "TikTok" },
  { cheie: "instagram", eticheta: "Instagram" },
  { cheie: "youtube", eticheta: "YouTube" },
];
const MAX_VALORI = 8;
/** După atât fără rezultat, ecranul spune că AI-ul e lent (PLAN_DEZVOLTARE §3: 15 s). */
const PRAG_LENT_MS = 15_000;
const LINII = SUBIECTE_SENSIBILE.filter((s) => s !== "altele");

type Stare = "lucru" | "gata" | "eroare";

export interface EcranAmprentaProps {
  brandId: string | null;
  url: string | null;
  custom?: boolean;
}

/** Citește un răspuns SSE (POST) și apelează `la` pentru fiecare eveniment. */
async function citesteSse(r: Response, la: (ev: string, date: unknown) => void) {
  const reader = r.body!.getReader();
  const dec = new TextDecoder();
  let tampon = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    tampon += dec.decode(value, { stream: true });
    let i: number;
    while ((i = tampon.indexOf("\n\n")) >= 0) {
      const bloc = tampon.slice(0, i);
      tampon = tampon.slice(i + 2);
      let ev = "message";
      let date = "";
      for (const linie of bloc.split("\n")) {
        if (linie.startsWith("event:")) ev = linie.slice(6).trim();
        else if (linie.startsWith("data:")) date += linie.slice(5).trim();
      }
      if (date) la(ev, JSON.parse(date));
    }
  }
}

export function EcranAmprenta({ brandId, url, custom = false }: EcranAmprentaProps) {
  const router = useRouter();
  const [pasi, setPasi] = useState<PasAfisat[]>(PASI_INITIALI);
  const [stare, setStare] = useState<Stare>("lucru");
  const [lent, setLent] = useState(false);
  const [eroare, setEroare] = useState<string | null>(null);
  const [amprenta, setAmprenta] = useState<AmprentaBrand | null>(null);
  const [oraseText, setOraseText] = useState("");
  const pornit = useRef(false);

  const porneste = useCallback(async () => {
    setPasi(PASI_INITIALI);
    setStare("lucru");
    setLent(false);
    setEroare(null);
    setAmprenta(null);
    const ceas = window.setTimeout(() => setLent(true), PRAG_LENT_MS);
    try {
      const briefCustom = !brandId ? citesteBriefCustom() : null;
      const corpCerere = brandId
        ? { brand_id: brandId }
        : {
            url: url ?? briefCustom?.url,
            produs: briefCustom?.produs,
            detalii: briefCustom?.detalii,
            brief: briefCustom?.brief,
          };
      const r = await fetch("/api/brand-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpCerere),
      });
      if (!r.ok || !r.body) {
        const corp = (await r.json().catch(() => null)) as { mesaj?: string } | null;
        throw new Error(corp?.mesaj ?? "Jobul de brand nu a pornit.");
      }
      let rezultat: AmprentaBrand | null = null;
      let mesajEroare: string | null = null;
      await citesteSse(r, (ev, date) => {
        if (ev === "progres") setPasi((p) => aplicaEveniment(p, date as EvenimentProgres));
        else if (ev === "rezultat") rezultat = (date as { amprenta: AmprentaBrand | null }).amprenta;
        else if (ev === "eroare") mesajEroare = (date as { mesaj?: string }).mesaj ?? "Jobul de brand a eșuat.";
      });
      if (!rezultat) throw new Error(mesajEroare ?? "AI-ul nu a întors amprenta.");
      const a: AmprentaBrand = rezultat;
      setAmprenta(a);
      setOraseText(a.public_tinta.orase.join(", "));
      setStare("gata");
    } catch (e) {
      setEroare(e instanceof Error ? e.message : "Ceva nu a mers.");
      setStare("eroare");
    } finally {
      window.clearTimeout(ceas);
      setLent(false);
    }
  }, [brandId, url, custom]);

  useEffect(() => {
    if (pornit.current) return; // o singură pornire (și în dezvoltare, unde efectele rulează de două ori)
    pornit.current = true;
    void porneste();
  }, [porneste]);

  const schimba = (f: (a: AmprentaBrand) => AmprentaBrand) => setAmprenta((a) => (a ? f(a) : a));

  function comutaValoare(v: Valoare) {
    schimba((a) => {
      const are = a.valori.includes(v);
      if (!are && a.valori.length >= MAX_VALORI) return a;
      return { ...a, valori: are ? a.valori.filter((x) => x !== v) : [...a.valori, v] };
    });
  }

  function comutaLinie(s: SubiectSensibil) {
    schimba((a) => ({
      ...a,
      linii_rosii: a.linii_rosii.includes(s) ? a.linii_rosii.filter((x) => x !== s) : [...a.linii_rosii, s],
    }));
  }

  function cautaCreatori() {
    if (!amprenta) return;
    const orase = oraseText
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean);
    const finala: AmprentaBrand = { ...amprenta, public_tinta: { ...amprenta.public_tinta, orase } };
    salveazaAmprenta(finala);
    router.push("/potrivire");
  }

  const titluPasi = stare === "gata" ? "Ce a făcut AI-ul" : "AI-ul lucrează";

  return (
    <main className={styles.ecran}>
      <header className={`${styles.bara} bara-plutitoare`}>
        <Link href="/" aria-label="OVRlap, înapoi la start">
          <Logo inaltime={32} />
        </Link>
        <BadgeDateFictive />
      </header>

      <div className={styles.antet}>
        <p className={`mono ${styles.eticheta}`}>Pasul 2 din 3 · Amprenta brandului</p>
        <h1 className={styles.titluPagina}>{amprenta ? `Ce am înțeles despre ${amprenta.nume}` : "Citim site-ul și brief-ul"}</h1>
        <p className={styles.explicatie}>
          Verifică ce a înțeles AI-ul și corectează orice înainte de potrivire. Formula compară amprenta asta cu creatorii.
        </p>
      </div>

      <div className={styles.amprentaGrila}>
        <PasiAi pasi={pasi} titlu={titluPasi}>
          {lent && stare === "lucru" && (
            <p className={styles.notaPasi} role="status">
              AI-ul răspunde mai greu acum. Așteaptă câteva secunde sau{" "}
              <a href="/amprenta?brand=brand-03">uite exemplul Ecou Fest</a>.
            </p>
          )}
        </PasiAi>

        <div className={styles.amprenta}>
          {stare === "lucru" && !amprenta && (
            <div className={styles.goala} role="status">
              Amprenta apare aici imediat ce AI-ul termină pașii din stânga.
            </div>
          )}

          {stare === "eroare" && (
            <div className={styles.goala} role="alert">
              <div className={styles.antet}>
                <p className={styles.eroare}>{eroare}</p>
                <p className={styles.explicatie}>AI-ul nu răspunde acum. Poți încerca din nou sau poți vedea exemplul salvat.</p>
                <div className={styles.butoane} style={{ justifyContent: "center" }}>
                  <Button varianta="secundar" onClick={() => void porneste()}>
                    Încearcă din nou
                  </Button>
                  <a className={styles.link} href="/amprenta?brand=brand-03">
                    Uite exemplul Ecou Fest
                  </a>
                </div>
              </div>
            </div>
          )}

          {amprenta && (
            <>
              <section className={styles.bloc} aria-labelledby="t-brand">
                <div className={styles.blocCap}>
                  <h2 id="t-brand" className={styles.blocTitlu}>
                    {amprenta.nume}
                  </h2>
                  {amprenta.generat_cu_ai && <BadgeGeneratCuAI />}
                </div>
                <p className={styles.explicatie}>
                  {amprenta.industrie} · {amprenta.produs}
                </p>
                <p className={styles.explicatie}>{amprenta.rezumat}</p>
              </section>

              <section className={styles.bloc} aria-labelledby="t-public">
                <div className={styles.blocCap}>
                  <h2 id="t-public" className={styles.blocTitlu}>
                    Publicul țintă
                  </h2>
                  <span className={styles.sursa}>{SURSA[amprenta.surse.public_tinta]}</span>
                </div>
                <div className={styles.doiPeRand}>
                  <div className={styles.distributie} aria-label="Vârsta publicului țintă">
                    {GRUPE.filter((g) => amprenta.public_tinta.varsta[g] > 0).map((g) => (
                      <div key={g} className={styles.randDistributie}>
                        <span className="mono">{g.replace("-", "–")} ani</span>
                        <span className={styles.pista}>
                          <span className={styles.umplere} style={{ "--p": amprenta.public_tinta.varsta[g] / 100 } as CSSProperties} />
                        </span>
                        <span className={styles.valoareMono}>{amprenta.public_tinta.varsta[g]}%</span>
                      </div>
                    ))}
                    <div className={styles.randDistributie}>
                      <span>Gen</span>
                      <span className="mono" style={{ gridColumn: "2 / -1" }}>
                        {amprenta.public_tinta.gen.F}% femei · {amprenta.public_tinta.gen.B}% bărbați
                      </span>
                    </div>
                  </div>
                  <div className={styles.camp}>
                    <label className={styles.label} htmlFor="orase">
                      Orașe țintă
                    </label>
                    <input
                      id="orase"
                      className={styles.input}
                      value={oraseText}
                      onChange={(e) => setOraseText(e.target.value)}
                      placeholder="Timișoara, Cluj, București"
                    />
                    <p className={styles.explicatie}>Separate prin virgulă. Gol = toată țara.</p>
                  </div>
                </div>
              </section>

              <section className={styles.bloc} aria-labelledby="t-valori">
                <div className={styles.blocCap}>
                  <h2 id="t-valori" className={styles.blocTitlu}>
                    Valori{" "}
                    <span className={`mono ${styles.sursa}`}>
                      {amprenta.valori.length}/{MAX_VALORI}
                    </span>
                  </h2>
                  <span className={styles.sursa}>{SURSA[amprenta.surse.valori]}</span>
                </div>
                <p className={styles.explicatie}>Din lista fixă de 30. Bifează ce te descrie, cel mult {MAX_VALORI}.</p>
                <div className={styles.chipuri} style={{ margin: 0 }} role="group" aria-label="Valorile brandului">
                  {VALORI.map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={styles.chip}
                      aria-pressed={amprenta.valori.includes(v)}
                      onClick={() => comutaValoare(v)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </section>

              <section className={styles.bloc} aria-labelledby="t-ton">
                <div className={styles.blocCap}>
                  <h2 id="t-ton" className={styles.blocTitlu}>
                    Tonul
                  </h2>
                  <span className={styles.sursa}>{SURSA[amprenta.surse.ton]}</span>
                </div>
                <div className={styles.distributie}>
                  {AXE.map((x) => (
                    <div key={x.cheie} className={styles.randDistributie}>
                      <span>{x.eticheta}</span>
                      <span className={styles.pista}>
                        <span className={styles.umplere} style={{ "--p": amprenta.ton[x.cheie] } as CSSProperties} />
                      </span>
                      <span className={styles.valoareMono}>{amprenta.ton[x.cheie].toFixed(1).replace(".", ",")}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className={styles.bloc} aria-labelledby="t-linii">
                <div className={styles.blocCap}>
                  <h2 id="t-linii" className={styles.blocTitlu}>
                    Linii roșii
                  </h2>
                  <span className={styles.sursa}>din brief</span>
                </div>
                <p className={styles.explicatie}>Creatorii care postează despre astea sunt excluși, cu dovada.</p>
                <div className={styles.chipuri} style={{ margin: 0 }} role="group" aria-label="Liniile roșii ale brandului">
                  {LINII.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={styles.chip}
                      aria-pressed={amprenta.linii_rosii.includes(s)}
                      onClick={() => comutaLinie(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </section>

              <section className={styles.bloc} aria-labelledby="t-campanie">
                <div className={styles.blocCap}>
                  <h2 id="t-campanie" className={styles.blocTitlu}>
                    Campania
                  </h2>
                  <span className={styles.sursa}>{SURSA[amprenta.surse.buget_eur]}</span>
                </div>
                <div className={styles.doiPeRand}>
                  <div className={styles.camp}>
                    <label className={styles.label} htmlFor="buget">
                      Buget (€)
                    </label>
                    <input
                      id="buget"
                      className={`${styles.input} mono`}
                      type="number"
                      min={0}
                      step={500}
                      value={amprenta.buget_eur}
                      onChange={(e) => schimba((a) => ({ ...a, buget_eur: Math.max(0, Math.round(Number(e.target.value) || 0)) }))}
                    />
                  </div>
                  <div className={styles.camp}>
                    <span className={styles.label} id="eticheta-retele">
                      Pe ce rețele (una sau mai multe)
                    </span>
                    <div className={styles.chipuri} style={{ margin: 0 }} role="group" aria-labelledby="eticheta-retele">
                      {PLATFORME.map((p) => {
                        const alese = amprenta.platforme.length ? amprenta.platforme : [amprenta.platforma_principala];
                        const bifat = alese.includes(p.cheie);
                        return (
                          <button
                            key={p.cheie}
                            type="button"
                            className={styles.chip}
                            aria-pressed={bifat}
                            onClick={() =>
                              schimba((a) => {
                                const curente = a.platforme.length ? a.platforme : [a.platforma_principala];
                                const noi = bifat ? curente.filter((x) => x !== p.cheie) : [...curente, p.cheie];
                                // măcar o rețea rămâne aleasă; prima din listă e cea principală
                                if (noi.length === 0) return a;
                                const ordonate = PLATFORME.map((x) => x.cheie).filter((x) => noi.includes(x));
                                const principala = ordonate.includes(a.platforma_principala) ? a.platforma_principala : ordonate[0]!;
                                return { ...a, platforme: ordonate, platforma_principala: principala };
                              })
                            }
                          >
                            {p.eticheta}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <p className={styles.explicatie}>
                  Obiectiv: {amprenta.obiectiv} · {amprenta.cati_creatori.min}–{amprenta.cati_creatori.max} creatori
                  {amprenta.perioada ? ` · ${amprenta.perioada}` : ""}
                  {amprenta.competitori.length ? ` · competitori: ${amprenta.competitori.join(", ")}` : ""}
                </p>
              </section>

              {amprenta.presupuneri.length > 0 && (
                <section className={styles.bloc} aria-labelledby="t-presupuneri">
                  <h2 id="t-presupuneri" className={styles.blocTitlu}>
                    Am presupus că…
                  </h2>
                  <ul className={styles.presupuneri}>
                    {amprenta.presupuneri.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </section>
              )}

              <div className={styles.actiuneFinala}>
                <p className={styles.explicatie}>
                  <Badge varianta="indigo">{amprenta.valori.length} valori</Badge>{" "}
                  <Badge varianta="indigo">buget {fmtEur(amprenta.buget_eur)}</Badge>
                </p>
                <Button varianta="principal" onClick={cautaCreatori} disabled={amprenta.valori.length === 0}>
                  Caută creatori
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
