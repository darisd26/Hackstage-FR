// /exemplu · Un caz complet, pas cu pas, pe brandul fictiv Ecou Fest (brand-03), explicat pentru un patron
// care nu știe marketing. Toate cifrele vin din motorul real (potrivire + simulator), pe datele demo fixe.

import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import ui from "@/components/ui/ui.module.css";
import { ECOU_FEST } from "@/lib/engine/fixtures/brand-03";
import { fmtEur, fmtK, fmtNumarFix, listaRo } from "@/lib/engine/format";
import { potrivire } from "@/lib/engine/potrivire";
import { simuleazaBuget } from "@/lib/engine/simulator";
import { CREATORI } from "@/lib/engine/sursa-creatori";
import type { CreatorExclus, Semafor } from "@/lib/types";
import styles from "./exemplu.module.css";

export const metadata: Metadata = { title: "Exemplu complet · OVRlap" };

const PLATFORME: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };

const MOTIVE: Record<string, string> = {
  platforma: "Nu sunt pe TikTok",
  linie_rosie: "Vorbesc despre ce ai interzis",
  linia_lui_rosie: "Refuză ei produse ca al tău",
  exclusivitate: "Exclusivitate cu un competitor",
  buget: "Cer mai mult decât tot bugetul",
  geografie: "Prea puțin public în orașele tale",
};

const COMPONENTE = [
  { cheie: "A", nume: "Public", pondere: 30 },
  { cheie: "V", nume: "Valori și ton", pondere: 25 },
  { cheie: "P", nume: "Performanță", pondere: 20 },
  { cheie: "I", nume: "Încredere", pondere: 15 },
  { cheie: "B", nume: "Buget", pondere: 10 },
] as const;

const SEMAFOR: Record<Semafor, string> = { verde: "Fără risc", galben: "Atenție", rosu: "Risc" };

function Risc({ semafor, motiv }: { semafor: Semafor; motiv: string }) {
  return (
    <p className={styles.risc}>
      <span className={`${styles.punct} ${styles[`punct_${semafor}`]}`} aria-hidden="true" />
      <strong>{SEMAFOR[semafor]}</strong>
      <span>· {motiv}</span>
    </p>
  );
}

function Pas({ nr, titlu, children }: { nr: number; titlu: string; children: React.ReactNode }) {
  return (
    <section className={styles.pas} aria-labelledby={`pas-${nr}`} data-apare>
      <div className={styles.pasStanga}>
        <span className={`mono ${styles.pasNr}`}>Pasul {nr}</span>
        <h2 id={`pas-${nr}`} className={styles.pasTitlu}>
          {titlu}
        </h2>
      </div>
      <div className={styles.pasDreapta}>{children}</div>
    </section>
  );
}

export default function Exemplu() {
  const b = ECOU_FEST;
  const rez = potrivire(b, CREATORI);
  const sim = simuleazaBuget(b, CREATORI, b.buget_eur);
  const platforma = PLATFORME[b.platforma_principala] ?? b.platforma_principala;

  // Cine iese din start, grupat pe motiv
  const grupuri = new Map<string, CreatorExclus[]>();
  for (const e of rez.exclusi) grupuri.set(e.motiv, [...(grupuri.get(e.motiv) ?? []), e]);

  const semnalati = rez.semnalati ?? [];
  const atentie = rez.top.filter((c) => c.semafor === "galben");
  const combinatie = rez.combinatie.creatori.map((id) => {
    const c = CREATORI.find((x) => x.id === id)!;
    const card = rez.top.find((t) => t.creator_id === id);
    const sc = sim.ovrlap.creatori.find((x) => x.creator_id === id);
    return { id, handle: c.handle, nume: c.nume_afisat, urmaritori: c.urmaritori, scor: card?.scor ?? sc?.scor, onorariu: sc?.onorariu_eur ?? card?.onorariu_eur ?? 0, viz: sc?.vizualizari ?? card?.predictie.vizualizari ?? 0 };
  });

  const ageStr = Object.entries(b.public_tinta.varsta)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `${v}% ${k} ani`)
    .join(", ");

  return (
    <div className={styles.pagina}>
      <header className={`${styles.bara} bara-plutitoare`}>
        <Link href="/" aria-label="OVRlap, înapoi la prima pagină">
          <Logo inaltime={28} />
        </Link>
        <span className={styles.badgeFictiv}>Date fictive pentru demo</span>
      </header>

      {/* Intro */}
      <section className={styles.intro}>
        <div className={styles.container}>
          <p className={`mono ${styles.eticheta}`}>Exemplu complet, pas cu pas · brand fictiv</p>
          <h1 className={styles.titlu}>
            Un festival din Timișoara are {fmtEur(b.buget_eur)} pentru {platforma}.{" "}
            <em className={styles.italic}>Uite ce face OVRlap pentru el.</em>
          </h1>
          <p className={styles.lead}>
            Ecou Fest vinde {b.produs}. Vrea ca tinerii din Timișoara, Cluj și București să afle de el și să-și cumpere
            abonament. Proprietarul nu știe pe cine să aleagă dintre {rez.creatori_analizati} de creatori. Iată, pe rând, ce
            se întâmplă.
          </p>

          {/* Rezumatul în 4 cifre */}
          <ul className={styles.rezumat}>
            <li>
              <span className={`mono ${styles.rezCifra}`}>{rez.creatori_analizati}</span>
              <span>creatori analizați</span>
            </li>
            <li>
              <span className={`mono ${styles.rezCifra}`}>{rez.exclusi.length}</span>
              <span>scoși din start, cu motiv</span>
            </li>
            <li>
              <span className={`mono ${styles.rezCifra}`}>{rez.combinatie.creatori.length}</span>
              <span>aleși, pentru {fmtEur(rez.combinatie.total_eur)}</span>
            </li>
            <li>
              <span className={`mono ${styles.rezCifra} ${styles.rezAccent}`}>~{fmtK(rez.combinatie.vizualizari_estimate)}</span>
              <span>vizualizări estimate</span>
            </li>
          </ul>
        </div>
      </section>

      <div className={styles.container}>
        <Pas nr={1} titlu="Ce ne-a spus brandul">
          <p className={styles.text}>
            În aplicație, patronul lipește adresa site-ului și scrie câteva rânduri. AI-ul le transformă în date clare,
            pe care patronul le poate corecta înainte de orice calcul.
          </p>
          <dl className={styles.fisa}>
            <div>
              <dt>Ce vinde</dt>
              <dd>{b.produs}</dd>
            </div>
            <div>
              <dt>Cui</dt>
              <dd>
                {ageStr}; {b.public_tinta.gen.F}% fete, {b.public_tinta.gen.B}% băieți
              </dd>
            </div>
            <div>
              <dt>Unde</dt>
              <dd>{listaRo(b.public_tinta.orase)}</dd>
            </div>
            <div>
              <dt>Pe ce rețea</dt>
              <dd>{platforma}</dd>
            </div>
            <div>
              <dt>Buget</dt>
              <dd>{fmtEur(b.buget_eur)}</dd>
            </div>
            <div>
              <dt>Valori</dt>
              <dd>{listaRo(b.valori)}</dd>
            </div>
            <div>
              <dt>Nu vrea să apară lângă</dt>
              <dd>{listaRo(b.linii_rosii)}</dd>
            </div>
            <div>
              <dt>Concurent</dt>
              <dd>{listaRo(b.competitori)}</dd>
            </div>
          </dl>
        </Pas>

        <Pas nr={2} titlu={`Cine iese din start: ${rez.exclusi.length} din ${rez.creatori_analizati}`}>
          <p className={styles.text}>
            Înainte să dăm vreun scor, scoatem creatorii care nu pot funcționa deloc pentru acest brand. Nu ascundem pe
            nimeni: fiecare are motivul scris.
          </p>
          <div className={styles.grupuri}>
            {[...grupuri.entries()].map(([motiv, lista]) => (
              <article key={motiv} className={styles.grup}>
                <div className={styles.grupCap}>
                  <h3 className={styles.grupTitlu}>{MOTIVE[motiv] ?? motiv}</h3>
                  <span className={`mono ${styles.grupNr}`}>{lista.length}</span>
                </div>
                <ul className={styles.grupLista}>
                  {lista.slice(0, motiv === "platforma" ? 4 : 6).map((e) => (
                    <li key={e.creator_id}>
                      <span className="mono">{e.handle}</span> · {e.text}
                    </li>
                  ))}
                  {motiv === "platforma" && lista.length > 4 && <li>și încă {lista.length - 4}</li>}
                </ul>
              </article>
            ))}
          </div>
        </Pas>

        <Pas nr={3} titlu="Cine e semnalat">
          <p className={styles.text}>
            Unii creatori trec de filtre, dar au probleme pe care trebuie să le știi înainte să plătești.
          </p>
          <div className={styles.semnalati}>
            {semnalati.map((c) => (
              <article key={c.creator_id} className={`${styles.cardSemnal} ${styles.cardRosu}`}>
                <h3 className={styles.semnalNume}>
                  {c.nume_afisat} <span className="mono">{c.handle}</span>
                </h3>
                <p className={`mono ${styles.semnalMeta}`}>
                  {fmtK(c.urmaritori)} urmăritori · scor {c.scor}/100
                </p>
                <Risc semafor={c.semafor} motiv={c.semafor_motiv} />
                <p className={styles.semnalConcluzie}>
                  Ales după urmăritori, ar fi părut o afacere bună. De fapt, mare parte din public pare cumpărat.
                </p>
              </article>
            ))}
            {atentie.map((c) => (
              <article key={c.creator_id} className={`${styles.cardSemnal} ${styles.cardGalben}`}>
                <h3 className={styles.semnalNume}>
                  {c.nume_afisat} <span className="mono">{c.handle}</span>
                </h3>
                <p className={`mono ${styles.semnalMeta}`}>
                  {fmtK(c.urmaritori)} urmăritori · scor {c.scor}/100
                </p>
                <Risc semafor={c.semafor} motiv={c.semafor_motiv} />
                <p className={styles.semnalConcluzie}>
                  Rămâne în listă, dar scorul scade cu 10%. Publicul lui tocmai a văzut o reclamă la concurență.
                </p>
              </article>
            ))}
          </div>
        </Pas>

        <Pas nr={4} titlu="Top 5 și de ce">
          <p className={styles.text}>
            Fiecare creator rămas primește un scor din 100. Bara arată din ce e făcut: cu cât e mai plină o bucată, cu
            atât creatorul stă mai bine la acel factor.
          </p>
          <ol className={styles.top}>
            {rez.top.map((c, i) => (
              <li key={c.creator_id} className={`${styles.cardTop} card-3d`} data-inclinare="3">
                <div className={styles.topCap}>
                  <span className={`mono ${styles.topLoc}`}>{i + 1}</span>
                  <div>
                    <h3 className={styles.topNume}>{c.nume_afisat}</h3>
                    <p className={`mono ${styles.topMeta}`}>
                      {c.handle} · {fmtK(c.urmaritori)} urmăritori · {c.nisa}
                    </p>
                  </div>
                  <span className={`mono ${styles.topScor}`}>
                    {c.scor}
                    <small>/100</small>
                  </span>
                </div>

                <div className={styles.componente} aria-label="Din ce e făcut scorul">
                  {COMPONENTE.map((k) => (
                    <div key={k.cheie} className={styles.componenta}>
                      <span className={styles.compNume}>{k.nume}</span>
                      <span className={styles.compPista}>
                        <span style={{ width: `${Math.round(c.componente[k.cheie] * 100)}%` }} />
                      </span>
                    </div>
                  ))}
                </div>

                <p className={styles.deCe}>{c.de_ce}</p>
                <Risc semafor={c.semafor} motiv={c.semafor_motiv} />
                <p className={`mono ${styles.topBani}`}>
                  {fmtEur(c.onorariu_eur)}
                  {c.predictie.vizualizari !== null && c.predictie.min !== null && c.predictie.max !== null
                    ? ` · ~${fmtK(c.predictie.vizualizari)} vizualizări (între ${fmtK(c.predictie.min)} și ${fmtK(c.predictie.max)})`
                    : " · vizualizări ascunse"}
                </p>
              </li>
            ))}
          </ol>
        </Pas>

        <Pas nr={5} titlu="Combinația care încape în buget">
          <p className={styles.text}>
            Nu alegem doar „cei mai buni”. Căutăm grupul de creatori care aduce cele mai multe vizualizări bune pe banii
            tăi, cu cel puțin un creator mic, dar foarte potrivit.
          </p>
          <ul className={styles.combinatie}>
            {combinatie.map((c) => (
              <li key={c.id} className={styles.randComb}>
                <span className={styles.combNume}>
                  {c.nume} <span className="mono">{c.handle}</span>
                </span>
                <span className={`mono ${styles.combMeta}`}>~{fmtK(c.viz)} viz.</span>
                <span className={`mono ${styles.combPret}`}>{fmtEur(c.onorariu)}</span>
              </li>
            ))}
            <li className={`${styles.randComb} ${styles.randTotal}`}>
              <span className={styles.combNume}>Total</span>
              <span className={`mono ${styles.combMeta}`}>~{fmtK(rez.combinatie.vizualizari_estimate)} viz.</span>
              <span className={`mono ${styles.combPret}`}>{fmtEur(rez.combinatie.total_eur)}</span>
            </li>
          </ul>
          <p className={styles.notaMica}>{rez.buget_mesaj}</p>
        </Pas>

        <Pas nr={6} titlu="Ce câștigă față de alegerea după urmăritori">
          <p className={styles.text}>
            Același buget, {fmtEur(b.buget_eur)}. În stânga, ce se întâmplă dacă alegi cei mai urmăriți creatori care
            încap în bani. În dreapta, alegerea OVRlap.
          </p>
          <div className={styles.versus}>
            <article className={styles.colNaiv}>
              <h3 className={styles.colTitlu}>După urmăritori</h3>
              <ul className={styles.colLista}>
                {sim.naiv.creatori.map((c) => (
                  <li key={c.creator_id}>
                    <span>{c.nume_afisat}</span>
                    <span className="mono">{fmtEur(c.onorariu_eur)}</span>
                    {c.problema && <em className={c.e_risc ? styles.probRosu : styles.probGalben}>{c.problema}</em>}
                  </li>
                ))}
              </ul>
            </article>
            <article className={styles.colOvrlap}>
              <h3 className={styles.colTitlu}>OVRlap</h3>
              <ul className={styles.colLista}>
                {sim.ovrlap.creatori.map((c) => (
                  <li key={c.creator_id}>
                    <span>{c.nume_afisat}</span>
                    <span className="mono">{fmtEur(c.onorariu_eur)}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <table className={styles.tabel}>
            <thead>
              <tr>
                <th scope="col" />
                <th scope="col">După urmăritori</th>
                <th scope="col">OVRlap</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Bani cheltuiți</th>
                <td className="mono">{fmtEur(sim.naiv.total_eur)}</td>
                <td className="mono">{fmtEur(sim.ovrlap.total_eur)}</td>
              </tr>
              <tr>
                <th scope="row">Bani pe conturi cu probleme</th>
                <td className="mono">{fmtEur(sim.naiv.bani_pe_risc_eur)}</td>
                <td className="mono">{fmtEur(0)}</td>
              </tr>
              <tr>
                <th scope="row">Vizualizări de la oameni din publicul tău</th>
                <td className="mono">~{fmtK(sim.naiv.vizualizari_public)}</td>
                <td className="mono">~{fmtK(sim.ovrlap.vizualizari_public)}</td>
              </tr>
              <tr>
                <th scope="row">Cost pentru 1.000 dintre ei</th>
                <td className="mono">{eur1(sim.naiv.cost_1000_public_eur)}</td>
                <td className={`mono ${styles.celulaBuna}`}>{eur1(sim.ovrlap.cost_1000_public_eur)}</td>
              </tr>
            </tbody>
          </table>
          <p className={styles.notaMica}>
            „Publicul tău” = estimarea vizualizărilor de la oameni cu vârsta și genul țintei: vizualizări × cât din
            publicul creatorului seamănă cu ținta. E o estimare, nu o măsurătoare.
          </p>
        </Pas>

        <Pas nr={7} titlu="Ce primește patronul la final">
          <ul className={styles.livrabile}>
            <li>Lista cu 5 creatori, fiecare explicat într-o frază, cu cifre.</li>
            <li>Lista celor scoși și a celor semnalați, cu motivul fiecăruia.</li>
            <li>Prețul, vizualizările estimate și combinația care încape în buget.</li>
            <li>3 idei de clip pentru creatorul ales, pe stilul lui, gata de trimis.</li>
          </ul>
        </Pas>

        <section className={styles.final} data-apare>
          <h2 className={styles.finalTitlu}>Vrei același lucru pentru firma ta?</h2>
          <p className={styles.finalText}>Durează cam un minut. Ai nevoie doar de adresa site-ului și de câteva rânduri.</p>
          <div className={styles.finalButoane}>
            <Link href="/brief" className={`${ui.buton} ${ui.principal}`}>
              Caută influenceri pentru firma mea →
            </Link>
            <Link href="/potrivire" className={styles.linkSecundar}>
              Deschide acest exemplu în aplicație
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function eur1(x: number | null) {
  return x === null ? "—" : `${fmtNumarFix(x, 1)} €`;
}
