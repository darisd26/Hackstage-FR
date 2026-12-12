// Ecranul 1 · Landing page OVRlap:
// Hero pe indigo închis + demo interactiv „După urmăritori vs. OVRlap” + cu ce ajutăm + cum funcționează + exemple rapide.

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { SimulatorBuget } from "@/components/landing/SimulatorBuget";
import styles from "@/components/landing/landing.module.css";
import ui from "@/components/ui/ui.module.css";
import { BRANDURI } from "@/data/branduri";
import { ECOU_FEST } from "@/lib/engine/fixtures/brand-03";
import { precalculeazaSimulari } from "@/lib/engine/simulator";
import { CREATORI } from "@/lib/engine/sursa-creatori";

const PLATFORME: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };

const PILONI = [
  {
    nr: "01 · SELECȚIE",
    titlu: "Găsești creatorul potrivit, nu cel mai mare",
    text: "Pornim de la site-ul și brief-ul tău, nu de la filtre seci. Comparăm audiența reală, valorile, tonul, performanța și bugetul — și îți explicăm fiecare scor cu cifre.",
  },
  {
    nr: "02 · INTEGRITATE",
    titlu: "Prinzi urmăritorii cumpărați înainte de plată",
    text: "Verificăm 6 semne matematice (salturi bruște fără clip viral, raport vizualizări/urmăritori, comentarii generice) și punem semafor 🟢🟡🔴 cu dovadă clară, nu procente inventate.",
  },
  {
    nr: "03 · BUGET & ROI",
    titlu: "Știi cât costă o vizualizare înainte de contract",
    text: "Primești intervalul realist de vizualizări, costul pe vizualizare și combinația optimă de creatori (inclusiv micro-creatori performanți) care încape exact în bugetul tău.",
  },
  {
    nr: "04 · CAMPANII",
    titlu: "Nu doar cine, ci și ce clip să-i ceri",
    text: "Analizăm ce formate îi merg creatorului (de ex. vloguri din culise 1,7× media) și generăm 3 concepte de clip gata de filmat: hook de 2 secunde, 4 cadre, CTA și KPI.",
  },
] as const;

const PASI = [
  {
    nr: "01",
    titlu: "Lipești site-ul și brief-ul",
    text: "Pui adresa firmei și scrii, în cuvintele tale, produsul, bugetul și ce nu vrei să apară. Poți porni și dintr-un exemplu rapid.",
    tag: "AI-ul citește site-ul",
  },
  {
    nr: "02",
    titlu: "Verifici amprenta brandului",
    text: "Vezi exact ce a înțeles AI-ul (public, valori din lista fixă de 30, ton, linii roșii), cu sursa fiecărui detaliu, și corectezi orice.",
    tag: "100% editabil",
  },
  {
    nr: "03",
    titlu: "Formula decide Top 5",
    text: "Exclușii ies automat cu motivul scris (pariuri, platformă, orașe). Restul primesc scor din 100, semafor de risc și combinația în buget.",
    tag: "Calcul determinist, < 1 s",
  },
  {
    nr: "04",
    titlu: "Primești conceptul de campanie",
    text: "Alegi creatorul și ai 3 scenarii de clip adaptate formatului care îi aduce cele mai multe vizualizări, plus când să posteze.",
    tag: "Gata de filmat",
  },
] as const;

export default function Start() {
  const simulari = precalculeazaSimulari(ECOU_FEST, CREATORI);

  return (
    <div className={styles.pagina}>
      {/* 1. HERO pe indigo închis */}
      <section className={styles.heroZona} aria-labelledby="titlu-hero">
        <svg className={styles.bucleFundal} viewBox="0 0 1200 600" aria-hidden="true" focusable="false">
          <circle cx="840" cy="280" r="240" fill="#6A5FD0" />
          <circle cx="990" cy="280" r="240" fill="#F35B04" />
        </svg>

        <div className={`${styles.container} ${styles.heroInner}`}>
          <header className={styles.bara}>
            <Logo peInchis inaltime={36} />
            <nav className={styles.navLinkuri} aria-label="Navigare rapidă">
              <a href="#simulator" className={styles.navLink}>
                Demo buget
              </a>
              <a href="#cum-functioneaza" className={styles.navLink}>
                Cum funcționează
              </a>
              <Link href="/potrivire" className={styles.navLink}>
                Top 5 Ecou Fest
              </Link>
              <Link href="/pitch" className={styles.navLink}>
                Pitch
              </Link>
              <span className={styles.badgeFictivPeInchis}>Date fictive pentru demo</span>
            </nav>
          </header>

          <div className={styles.heroContinut}>
            <p className={`mono ${styles.etichetaHero}`}>OVRlap · Amprenta brandului × amprenta creatorului</p>
            <h1 id="titlu-hero" className={styles.titluHero}>
              Cu ce creatori să lucrezi, <span className={styles.accentPortocaliu}>de ce</span> și ce clip să le ceri.
            </h1>
            <p className={styles.frazaHero}>
              Lipești site-ul firmei și scrii, în cuvintele tale, ce vrei de la campanie. În ~60 de secunde primești top 5
              creatori explicați cu cifre, semaforul de risc pentru urmăritori falși, costul pe vizualizare și 3 concepte
              de clip gata de filmat.
            </p>

            <div className={styles.butoaneHero}>
              {/* Singurul buton portocaliu de pe ecran */}
              <Link href="/brief" className={`${ui.buton} ${ui.principal} ${styles.butonLink}`}>
                Sunt brand: caut creatori
              </Link>
              <a href="#simulator" className={styles.butonSecundarInchis}>
                Testează simulatorul de buget ↓
              </a>
              <span className={styles.butonFantomaInchis} aria-disabled="true" title="Vine după MVP">
                Sunt agenție: caut branduri (în curând)
              </span>
            </div>

            <div className={styles.principiuBanda} aria-label="Repere cheie">
              <div className={styles.principiuItem}>
                <span className={`mono ${styles.principiuCifra}`}>~60 sec</span>
                <span className={styles.principiuText}>de la site la top 5 explicat</span>
              </div>
              <div className={styles.principiuItem}>
                <span className={`mono ${styles.principiuCifra}`}>6 semne</span>
                <span className={styles.principiuText}>de urmăritori neautentici, cu cifre</span>
              </div>
              <div className={styles.principiuItem}>
                <span className={`mono ${styles.principiuCifra}`}>0 cifre inventate</span>
                <span className={styles.principiuText}>AI-ul înțelege, formula decide</span>
              </div>
              <div className={styles.principiuItem}>
                <span className={`mono ${styles.principiuCifra}`}>3 clipuri</span>
                <span className={styles.principiuText}>scenarii pe formatul care îi merge</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DEMO INTERACTIV: OVRlap vs. Alegerea după urmăritori */}
      <div className={`${styles.container} ${styles.simulatorWrap}`}>
        <SimulatorBuget simulari={simulari} numeBrand={ECOU_FEST.nume} />
      </div>

      {/* 3. CU CE AJUTĂM / PLUSVALOAREA */}
      <section className={styles.sectiune} aria-labelledby="titlu-plusvaloare">
        <div className={styles.container}>
          <div className={styles.sectiuneAntet}>
            <p className={`mono ${styles.eticheta}`}>Plusvaloarea OVRlap</p>
            <h2 id="titlu-plusvaloare" className={styles.titluSectiune}>
              De ce brandurile pierd bani pe influenceri — și cum reparăm asta
            </h2>
            <p className={styles.subtitluSectiune}>
              Uneltele clasice îți dau o listă cu filtre și te lasă să ghicești. OVRlap îți spune cine, de ce, cât aduce și
              ce clip să filmeze, înainte să semnezi contractul.
            </p>
          </div>

          <div className={styles.grilaPiloni}>
            {PILONI.map((p) => (
              <article key={p.nr} className={styles.cardPilon}>
                <span className={`mono ${styles.pilonNumar}`}>{p.nr}</span>
                <h3 className={styles.pilonTitlu}>{p.titlu}</h3>
                <p className={styles.pilonText}>{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CUM FUNCȚIONEAZĂ TOT PROCESUL */}
      <section id="cum-functioneaza" className={styles.sectiune} aria-labelledby="titlu-proces">
        <div className={styles.container}>
          <div className={styles.sectiuneAntet}>
            <p className={`mono ${styles.eticheta}`}>Cum funcționează platforma</p>
            <h2 id="titlu-proces" className={styles.titluSectiune}>
              Tot procesul, în 4 pași transparenți
            </h2>
            <p className={styles.subtitluSectiune}>
              Fără cutie neagră. La fiecare pas vezi exact de unde vin datele și poți ajusta amprenta înainte de potrivire.
            </p>
          </div>

          <ol className={styles.grilaPasi}>
            {PASI.map((pas) => (
              <li key={pas.nr} className={styles.cardPas}>
                <span className={`mono ${styles.pasIndex}`}>{pas.nr}</span>
                <h3 className={styles.pasTitlu}>{pas.titlu}</h3>
                <p className={styles.pasText}>{pas.text}</p>
                <span className={`mono ${styles.pasTag}`}>{pas.tag}</span>
              </li>
            ))}
          </ol>

          <div className={styles.regulaMotor}>
            <p className={styles.regulaTitlu}>Regula motorului: AI-ul înțelege, formula decide, codul explică.</p>
            <p className={styles.regulaText}>
              Scor = 100 × (30% Audiență + 25% Valori &amp; Ton + 20% Performanță + 15% Integritate + 10% Buget) × Risc.
            </p>
          </div>
        </div>
      </section>

      {/* 5. EXEMPLE RAPIDE */}
      <section className={styles.sectiune} aria-labelledby="titlu-exemple">
        <div className={styles.container}>
          <div className={styles.sectiuneAntet}>
            <p className={`mono ${styles.eticheta}`}>Încearcă acum</p>
            <h2 id="titlu-exemple" className={styles.titluSectiune}>
              8 branduri fictive, gata de testat cu un click
            </h2>
            <p className={styles.subtitluSectiune}>
              Fiecare brand are site-ul și brief-ul lui. Alege unul ca să pornești imediat fluxul sau introdu site-ul tău pe
              ecranul următor.
            </p>
          </div>

          <ul className={styles.grilaExemple}>
            {BRANDURI.map((b) => (
              <li key={b.id}>
                <Link href={`/brief?exemplu=${b.id}`} className={styles.exemplu}>
                  <span className={styles.exempluNume}>{b.nume}</span>
                  <span className={styles.exempluMeta}>{b.industrie}</span>
                  <span className={styles.exempluMeta}>
                    {b.produs_promovat} · {PLATFORME[b.platforma_principala] ?? b.platforma_principala}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className={styles.subsolPagina}>
        <div className={`${styles.container} ${styles.subsolInner}`}>
          <span>OVRlap · HACKSTAGE 2026 · Toate datele despre branduri și creatori sunt fictive, pentru demo.</span>
          <div className={styles.subsolLinkuri}>
            <Link href="/brief">Începe cu brief-ul</Link>
            <Link href="/potrivire">Demo Ecou Fest</Link>
            <Link href="/pitch">Slide-uri pitch</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
