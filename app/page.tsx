// Ecranul 1 · Landing page OVRlap, scris pentru un patron care nu știe marketing:
// ce primești (hero) → de ce alegerea după urmăritori te costă → cum lucrăm în 3 pași → calculatorul →
// ce înseamnă „potrivit” pentru afacerea ta → toți factorii, în detaliu → exemplul complet → întrebări.
// Efectele (apariție, înclinare 3D) vin din components/efecte/Efecte.tsx.

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Emblema3D } from "@/components/efecte/Emblema3D";
import { ExempleAfaceri } from "@/components/landing/ExempleAfaceri";
import { SimulatorBuget } from "@/components/landing/SimulatorBuget";
import { VARIANTE_RETELE } from "@/components/landing/variante-retele";
import styles from "@/components/landing/landing.module.css";
import ui from "@/components/ui/ui.module.css";
import { BRANDURI } from "@/data/branduri";
import { ECOU_FEST } from "@/lib/engine/fixtures/brand-03";
import { precalculeazaSimulari } from "@/lib/engine/simulator";
import { CREATORI } from "@/lib/engine/sursa-creatori";

const PLATFORME: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };

// Titlu care intră cuvânt cu cuvânt; spațiile rămân în HTML, deci textul se citește normal.
function Cuvinte({ text, deLa = 0 }: { text: string; deLa?: number }) {
  return (
    <>
      {text.split(" ").map((c, i) => (
        <span key={`${c}-${i}`}>
          <span className="cuv" style={{ ["--i" as string]: deLa + i }}>
            <span>{c}</span>
          </span>{" "}
        </span>
      ))}
    </>
  );
}

const REPERE = [
  { cifra: "~60 sec", text: "de la adresa site-ului la listă" },
  { cifra: "0 €", text: "pe conturi cu urmăritori cumpărați" },
  { cifra: "1 scor din 100", text: "explicat în cuvinte, cu cifre" },
  { cifra: "3 idei de clip", text: "pe stilul fiecărui creator" },
] as const;

const PROBLEME = [
  {
    titlu: "Mulți urmăritori nu înseamnă clienți.",
    text: "Un influencer urmărit de un milion de adolescenți nu vinde un produs pentru oameni de 60 de ani. Contează cine îl urmărește, nu câți.",
  },
  {
    titlu: "Unii urmăritori sunt cumpărați.",
    text: "Se văd după semne: creșteri bruște fără niciun clip viral, vizualizări puține față de urmăritori, comentarii goale de tip „🔥🔥”.",
  },
  {
    titlu: "Prețul singur nu spune nimic.",
    text: "2.000 € pot fi o afacere bună sau bani aruncați. Contează cât plătești pentru fiecare om potrivit care chiar te vede.",
  },
] as const;

const PASI = [
  {
    nr: "1",
    titlu: "Ne spui ce vinzi și cui",
    text: "Lipești adresa site-ului și scrii, în cuvintele tale, ce vrei să promovezi, pentru cine, pe ce rețele (TikTok, Instagram, YouTube sau toate), ce buget ai și lângă ce nu vrei să apari.",
    tag: "Durează 2 minute",
  },
  {
    nr: "2",
    titlu: "Comparăm publicul tău cu al fiecărui creator",
    text: "Vârstă, gen, orașe, valori și ton. Verificăm și dacă urmăritorii sunt reali și dacă reclamele lui chiar sunt urmărite.",
    tag: "Tu poți corecta orice",
  },
  {
    nr: "3",
    titlu: "Primești lista, prețul și ideea de clip",
    text: "Top 5 creatori, fiecare explicat într-o frază cu cifre, cât te costă, câți oameni te văd și 3 idei de clip pe stilul lui.",
    tag: "Gata de trimis creatorului",
  },
] as const;

// Factorii, grupați exact ca în formulă (anexe/03). Ponderile sunt cele reale.
const FACTORI = [
  {
    nume: "Publicul",
    pondere: 30,
    intrebare: "Îl urmăresc clienții tăi?",
    verificam: ["vârsta publicului", "genul publicului", "câți sunt din orașele tale"],
    exemplu: "Vinzi aparate pentru seniori? Un creator cu 40% public peste 45 de ani bate unul de 10 ori mai mare, cu public de 18–24.",
  },
  {
    nume: "Valori și ton",
    pondere: 25,
    intrebare: "Vorbește ca brandul tău?",
    verificam: ["valorile comune, dintr-o listă fixă de 30", "tonul: umor, seriozitate, energie, eleganță, autenticitate, controversă"],
    exemplu: "Un brand eco și un creator care face haul-uri de haine ieftine au public asemănător, dar mesaje care se bat cap în cap.",
  },
  {
    nume: "Performanța",
    pondere: 20,
    intrebare: "Oamenii chiar reacționează?",
    verificam: ["implicarea, față de alți creatori din nișă", "cum au mers campaniile lui anterioare", "dacă reclamele lui sunt urmărite la fel ca restul"],
    exemplu: "Dacă clipurile lui sponsorizate au jumătate din vizualizările celor normale, publicul sare peste reclame.",
  },
  {
    nume: "Încrederea",
    pondere: 15,
    intrebare: "Urmăritorii sunt reali?",
    verificam: ["6 semne de urmăritori cumpărați", "subiecte riscante în clipurile lui"],
    exemplu: "+200.000 de urmăritori într-o lună fără niciun clip viral și vizualizări de 2% din urmăritori: semnal roșu, cu cifrele la vedere.",
  },
  {
    nume: "Bugetul",
    pondere: 10,
    intrebare: "Încape în banii tăi?",
    verificam: ["onorariul față de bugetul total", "cât costă 1.000 de vizualizări"],
    exemplu: "Un creator care cere 80% din buget te lasă fără bani pentru restul. Combinăm 3–5 creatori care încap împreună.",
  },
] as const;

const FILTRE = [
  "nu e activ pe niciuna dintre rețelele alese de tine",
  "vorbește despre ce ai interzis (de exemplu pariuri sau alcool)",
  "are contract de exclusivitate cu un competitor",
  "refuză el însuși produse ca al tău",
  "cere mai mult decât tot bugetul tău",
  "sub 20% din publicul lui e în orașele tale",
] as const;

const INTREBARI = [
  {
    q: "Trebuie să știu marketing?",
    a: "Nu. Scrii ce vinzi și cui, ca și cum ai explica unui prieten. Restul îl traducem noi în cifre și îți explicăm rezultatul în cuvinte simple.",
  },
  {
    q: "De unde vin cifrele?",
    a: "Din datele fiecărui creator: urmăritori, vizualizări, publicul lui și campaniile anterioare. Scorul îl calculează o formulă fixă, aceeași pentru toți, așa că poți vedea exact de ce un creator are 85 și altul 60.",
  },
  {
    q: "Ce face inteligența artificială?",
    a: "Citește site-ul și brief-ul tău și înțelege ce vinzi, cui și ce valori are brandul. Tot ea scrie ideile de clip. Nu alege creatorii și nu inventează cifre: asta face formula.",
  },
  {
    q: "Pot să schimb ce a înțeles?",
    a: "Da. Înainte de potrivire vezi tot ce a înțeles AI-ul despre brandul tău (public, valori, ce nu vrei) și corectezi orice, cu un click.",
  },
  {
    q: "Pot face o campanie pe mai multe rețele deodată?",
    a: "Da. Bifezi TikTok, Instagram, YouTube sau orice combinație. Fiecare creator postează acolo unde are publicul cel mai mare dintre rețelele alese, iar combinația are cel puțin un creator pe fiecare rețea, dacă încape în buget. Îți spunem și câți sunt pe fiecare.",
  },
  {
    q: "Datele de aici sunt reale?",
    a: "Nu. În acest demo, brandurile și creatorii sunt fictivi. Formula și calculele sunt cele adevărate.",
  },
] as const;

export default function Start() {
  // Calculatorul pe rețele: aceeași campanie Ecou Fest, doar pe TikTok sau și pe alte rețele.
  const simulari = Object.fromEntries(
    VARIANTE_RETELE.map((v) => [
      v.cheie,
      precalculeazaSimulari({ ...ECOU_FEST, platforme: [...v.retele], platforma_principala: v.retele[0]! }, CREATORI),
    ]),
  );

  return (
    <div className={styles.pagina}>
      {/* Bara plutitoare: pleacă la coborâre, revine la urcare */}
      <header className={styles.navPlutitor}>
        <Link href="/" aria-label="OVRlap, începutul paginii" className={styles.navLogo}>
          <Logo peInchis inaltime={28} />
        </Link>
        <nav className={styles.navLinkuri} aria-label="Navigare rapidă">
          <a href="#cum-functioneaza" className={styles.navLink}>
            Cum funcționează
          </a>
          <a href="#simulator" className={styles.navLink}>
            Calculator
          </a>
          <a href="#factori" className={styles.navLink}>
            Ce verificăm
          </a>
          <Link href="/exemplu" className={styles.navLink}>
            Exemplu complet
          </Link>
        </nav>
        <span className={styles.badgeFictivPeInchis}>Date fictive pentru demo</span>
      </header>

      {/* 1. HERO: ce primești, într-o propoziție */}
      <section className={styles.heroZona} aria-labelledby="titlu-hero">
        <div className={styles.heroLumina} aria-hidden="true" />
        <svg className={styles.heroCercuri} viewBox="0 0 1200 800" aria-hidden="true" focusable="false">
          {[120, 200, 280, 360, 440, 520].map((r) => (
            <g key={r}>
              <circle cx="760" cy="400" r={r} />
              <circle cx="900" cy="400" r={r} />
            </g>
          ))}
        </svg>

        <div className={`${styles.container} ${styles.heroGrila}`}>
          <div className={styles.heroContinut}>
            <p className={`mono ${styles.etichetaHero}`}>
              <span className={styles.punctViu} aria-hidden="true" />
              Pentru firmele care vor să lucreze cu influenceri
            </p>
            <h1 id="titlu-hero" className={`${styles.titluHero} cuvinte`}>
              <Cuvinte text="Influencerii" />
              <span className={styles.titluAccent}>
                <Cuvinte text="potriviți" deLa={1} />
              </span>
              <Cuvinte text="pentru afacerea ta, într-un minut." deLa={2} />
            </h1>
            <p className={styles.frazaHero}>
              Ne spui ce vinzi și cui. Îți arătăm cu cine să lucrezi, de ce, cât plătești și câți oameni din publicul tău
              te vor vedea. Nu trebuie să știi marketing.
            </p>

            <div className={styles.butoaneHero}>
              {/* Singurul buton portocaliu de pe ecran */}
              <Link href="/brief" className={`${ui.buton} ${ui.principal} ${styles.butonMare}`}>
                Caută influenceri pentru firma mea <span aria-hidden="true">→</span>
              </Link>
              <Link href="/exemplu" className={styles.butonSecundarInchis}>
                Vezi un exemplu complet
              </Link>
            </div>
          </div>

          <div className={styles.heroScena}>
            <Emblema3D />
          </div>
        </div>

        <div className={styles.container}>
          <ul className={styles.repere} aria-label="Pe scurt">
            {REPERE.map((r, i) => (
              <li key={r.cifra} className={styles.reper} data-apare style={{ ["--i" as string]: i }}>
                <span className={`mono ${styles.reperCifra}`}>{r.cifra}</span>
                <span className={styles.reperText}>{r.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2. PROBLEMA, în trei propoziții */}
      <section className={styles.sectiune} aria-labelledby="titlu-problema">
        <div className={`${styles.container} ${styles.revista}`}>
          <div className={styles.sectiuneAntet} data-apare>
            <p className={`mono ${styles.eticheta}`}>De ce pierd firmele bani pe influenceri</p>
            <h2 id="titlu-problema" className={styles.titluSectiune}>
              Cei mai urmăriți <em className={styles.italic}>nu sunt mereu cei mai buni pentru tine</em>
            </h2>
            <p className={styles.subtitluSectiune}>
              Cele mai multe firme aleg după numărul de urmăritori, pentru că e singura cifră pe care o văd. Iată ce
              scapă.
            </p>
          </div>

          <ol className={styles.listaProbleme}>
            {PROBLEME.map((p, i) => (
              <li key={p.titlu} className={styles.problema} data-apare style={{ ["--i" as string]: i }}>
                <span className={`mono ${styles.problemaNr}`}>0{i + 1}</span>
                <div>
                  <h3 className={styles.problemaTitlu}>{p.titlu}</h3>
                  <p className={styles.problemaText}>{p.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. CUM TE AJUTĂM, în 3 pași */}
      <section id="cum-functioneaza" className={`${styles.sectiune} ${styles.sectiuneProces}`} aria-labelledby="titlu-proces">
        <div className={styles.container}>
          <div className={`${styles.sectiuneAntet} ${styles.antetCentrat}`} data-apare>
            <p className={`mono ${styles.eticheta}`}>Cum funcționează</p>
            <h2 id="titlu-proces" className={styles.titluSectiune}>
              Trei pași, <em className={styles.italic}>fără termeni de marketing</em>
            </h2>
          </div>

          <ol className={styles.grilaPasi} data-apare>
            {PASI.map((pas, i) => (
              <li key={pas.nr} className={styles.cardPas} style={{ ["--i" as string]: i }}>
                <span className={styles.pasNod} aria-hidden="true">
                  <span className="mono">{pas.nr}</span>
                </span>
                <h3 className={styles.pasTitlu}>{pas.titlu}</h3>
                <p className={styles.pasText}>{pas.text}</p>
                <span className={`mono ${styles.pasTag}`}>{pas.tag}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. CALCULATORUL */}
      <div className={`${styles.container} ${styles.simulatorWrap}`} data-apare>
        <SimulatorBuget simulari={simulari} numeBrand={ECOU_FEST.nume} />
      </div>

      {/* 5. CE ÎNSEAMNĂ „POTRIVIT” + TOȚI FACTORII */}
      <section id="factori" className={styles.sectiune} aria-labelledby="titlu-factori">
        <div className={styles.container}>
          <div className={styles.sectiuneAntet} data-apare>
            <p className={`mono ${styles.eticheta}`}>Ce înseamnă „potrivit”</p>
            <h2 id="titlu-factori" className={styles.titluSectiune}>
              Depinde ce vinzi. <em className={styles.italic}>Alege o afacere și vezi ce contează.</em>
            </h2>
          </div>

          <div data-apare>
            <ExempleAfaceri />
          </div>

          <div className={`${styles.sectiuneAntet} ${styles.antetFactori}`} data-apare>
            <p className={`mono ${styles.eticheta}`}>Toți factorii, în detaliu</p>
            <h2 className={styles.titluSectiune}>
              Ce verificăm la fiecare creator <em className={styles.italic}>și cât contează</em>
            </h2>
            <p className={styles.subtitluSectiune}>
              Fiecare creator primește un scor din 100. Scorul e suma a cinci întrebări, fiecare cu greutatea ei.
            </p>
          </div>

          {/* Bara cu ponderile reale ale formulei */}
          <div className={styles.baraPonderi} role="img" aria-label="Publicul 30%, valori și ton 25%, performanța 20%, încrederea 15%, bugetul 10%" data-apare>
            {FACTORI.map((f, i) => (
              <span key={f.nume} className={styles.segmentPondere} style={{ flexGrow: f.pondere, ["--i" as string]: i }}>
                <span className={styles.segmentNume}>{f.nume}</span>
                <span className="mono">{f.pondere}%</span>
              </span>
            ))}
          </div>

          <div className={styles.grilaFactori}>
            {FACTORI.map((f, i) => (
              <article key={f.nume} className={`${styles.cardFactor} card-3d`} data-inclinare="5" data-apare style={{ ["--i" as string]: i }}>
                <div className={styles.factorCap}>
                  <h3 className={styles.factorNume}>{f.nume}</h3>
                  <span className={`mono ${styles.factorPondere}`}>{f.pondere}%</span>
                </div>
                <p className={styles.factorIntrebare}>{f.intrebare}</p>
                <ul className={styles.factorLista}>
                  {f.verificam.map((v) => (
                    <li key={v}>{v}</li>
                  ))}
                </ul>
                <p className={styles.factorExemplu}>{f.exemplu}</p>
              </article>
            ))}

            {/* Cine iese din start: filtrele dure */}
            <article className={styles.cardFiltre} data-apare style={{ ["--i" as string]: 5 }}>
              <h3 className={styles.factorNume}>Cine iese din start</h3>
              <p className={styles.factorIntrebare}>Înainte de scor, un creator e scos din listă dacă:</p>
              <ul className={styles.factorLista}>
                {FILTRE.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <p className={styles.factorExemplu}>
                Îți arătăm și pe cei scoși, cu motivul scris, ca să vezi că nu ascundem nimic. Dacă un creator a lucrat recent
                cu un competitor, nu îl scoatem, dar primești un avertisment.
              </p>
            </article>
          </div>

          <div className={styles.regulaMotor} data-apare>
            <p className={styles.regulaTitlu}>Inteligența artificială înțelege. Formula decide. Tu vezi de ce.</p>
            <p className={`mono ${styles.regulaText}`}>
              Scor = 100 × (30% public + 25% valori și ton + 20% performanță + 15% încredere + 10% buget), redus dacă
              apar semne de risc
            </p>
          </div>
        </div>
      </section>

      {/* 6. EXEMPLUL COMPLET */}
      <section className={styles.sectiuneScurta} aria-labelledby="titlu-exemplu">
        <div className={styles.container}>
          <Link href="/exemplu" className={`${styles.bannerExemplu} card-3d`} data-inclinare="3" data-apare>
            <div>
              <p className={`mono ${styles.etichetaDeschisa}`}>Exemplu complet, pas cu pas</p>
              <h2 id="titlu-exemplu" className={styles.bannerTitlu}>
                Un festival din Timișoara are 10.000 € pentru TikTok. Uite ce găsim pentru el.
              </h2>
              <p className={styles.bannerText}>
                Cine iese din start și de ce, cine e semnalat, top 5, combinația în buget și ce câștigă față de alegerea
                după urmăritori.
              </p>
            </div>
            <span className={styles.bannerSageata} aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </section>

      {/* 7. ÎNCEARCĂ PE UN BRAND DEMO */}
      <section className={styles.sectiune} aria-labelledby="titlu-exemple">
        <div className={styles.container}>
          <div className={styles.sectiuneAntet} data-apare>
            <p className={`mono ${styles.eticheta}`}>Încearcă acum</p>
            <h2 id="titlu-exemple" className={styles.titluSectiune}>
              8 firme demo, <em className={styles.italic}>gata de testat cu un click</em>
            </h2>
            <p className={styles.subtitluSectiune}>
              Fiecare are site-ul și brief-ul ei. Alege una ca să vezi tot drumul, sau pornește cu firma ta.
            </p>
          </div>

          <ul className={styles.grilaExemple}>
            {BRANDURI.map((b, i) => (
              <li key={b.id} data-apare style={{ ["--i" as string]: i % 4 }}>
                <Link href={`/brief?exemplu=${b.id}`} className={`${styles.exemplu} card-3d`} data-inclinare="8">
                  <span className={`mono ${styles.exempluIndex}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={styles.exempluNume}>{b.nume}</span>
                  <span className={styles.exempluMeta}>{b.industrie}</span>
                  <span className={styles.exempluMeta}>
                    {b.produs_promovat} · {PLATFORME[b.platforma_principala] ?? b.platforma_principala}
                  </span>
                  <span className={styles.exempluSageata} aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8. ÎNTREBĂRI */}
      <section className={styles.sectiune} aria-labelledby="titlu-intrebari">
        <div className={`${styles.container} ${styles.revista}`}>
          <div className={styles.sectiuneAntet} data-apare>
            <p className={`mono ${styles.eticheta}`}>Întrebări</p>
            <h2 id="titlu-intrebari" className={styles.titluSectiune}>
              Ce ne întreabă <em className={styles.italic}>patronii</em>
            </h2>
          </div>
          <div className={styles.listaIntrebari}>
            {INTREBARI.map((x, i) => (
              <details key={x.q} className={styles.intrebare} data-apare style={{ ["--i" as string]: i }}>
                <summary className={styles.intrebareSumar}>{x.q}</summary>
                <p className={styles.intrebareRaspuns}>{x.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className={styles.subsolPagina}>
        <div className={`${styles.container} ${styles.subsolInner}`}>
          <div className={styles.subsolSus}>
            <p className={styles.subsolTitlu}>Brandul tău și creatorul, acolo unde se suprapun.</p>
            <div className={styles.subsolLinkuri}>
              <Link href="/brief">Începe cu firma ta</Link>
              <Link href="/exemplu">Exemplu complet</Link>
              <Link href="/pitch">Slide-uri pitch</Link>
            </div>
          </div>
          <p className={styles.subsolNota}>
            OVRlap · HACKSTAGE 2026 · Toate datele despre branduri și creatori sunt fictive, pentru demo.
          </p>
        </div>
        <p className={styles.numeUrias} aria-hidden="true">
          <span>OVR</span>lap
        </p>
      </footer>
    </div>
  );
}
