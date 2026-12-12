// Pagina de probă cu toate componentele de bază. Doar pentru verificare vizuală, nu e un ecran din produs.

import { Logo } from "@/components/brand/Logo";
import {
  Badge,
  BadgeDateFictive,
  BadgeGeneratCuAI,
  Button,
  Card,
  FilterPill,
  RiskLight,
  ScoreBar,
  ScoreRing,
} from "@/components/ui";
import styles from "./proba.module.css";

export const metadata = { title: "Probă componente · OVRlap" };

const componente = [
  { eticheta: "Audiență", valoare: 0.905 },
  { eticheta: "Valori și ton", valoare: 0.87 },
  { eticheta: "Performanță", valoare: 0.815 },
  { eticheta: "Integritate", valoare: 1 },
  { eticheta: "Buget", valoare: 1 },
];

export default function Proba() {
  return (
    <main className={styles.pagina}>
      <header className={styles.antet}>
        <Logo />
        <BadgeDateFictive />
      </header>

      <section className={styles.sectiune}>
        <h2>Logo</h2>
        <div className={styles.rand}>
          <Logo inaltime={48} />
          <Logo varianta="simbol" inaltime={48} />
          <div className={styles.inchis}>
            <Logo peInchis inaltime={48} />
          </div>
        </div>
      </section>

      <section className={styles.sectiune}>
        <h2>Tipografie</h2>
        <h1>Găsește creatorii potriviți</h1>
        <h3>Space Grotesk pentru titluri, Inter pentru text</h3>
        <p>
          Textul obișnuit e în Inter, 16 px. Diacriticele: ăâîșț ĂÂÎȘȚ. Cifrele în format românesc:{" "}
          <span className="mono">1.234,5 €</span> și <span className="mono">410.000 urmăritori</span>.
        </p>
      </section>

      <section className={styles.sectiune}>
        <h2>Butoane</h2>
        <div className={styles.rand}>
          <Button varianta="principal">Găsește creatorii</Button>
          <Button varianta="secundar">Vezi detaliile</Button>
          <Button varianta="fantoma">Înapoi</Button>
          <Button varianta="secundar" disabled>
            Indisponibil
          </Button>
        </div>
      </section>

      <section className={styles.sectiune}>
        <h2>Badge-uri</h2>
        <div className={styles.rand}>
          <BadgeGeneratCuAI />
          <BadgeDateFictive />
          <Badge varianta="neutru">TikTok</Badge>
          <Badge varianta="indigo">Comedie</Badge>
        </div>
      </section>

      <section className={styles.sectiune}>
        <h2>Filtre</h2>
        <div className={styles.rand}>
          <FilterPill eticheta="Toți" numar={30} activ />
          <FilterPill eticheta="Verde" numar={22} />
          <FilterPill eticheta="De verificat" numar={5} />
          <FilterPill eticheta="Excluși" numar={3} />
        </div>
      </section>

      <section className={styles.sectiune}>
        <h2>Cardul unui creator</h2>
        <Card>
          <div className={styles.card}>
            <ScoreRing scor={90} />
            <div className={styles.detalii}>
              <h3>@tudor.glumeste</h3>
              <p className="mono">410.000 urmăritori · ER 7,8%</p>
              <RiskLight semafor="verde" motiv="Nicio problemă găsită în ultimele 60 de clipuri." />
              <div className={styles.bare}>
                {componente.map((c, i) => (
                  <ScoreBar key={c.eticheta} eticheta={c.eticheta} valoare={c.valoare} intarziere={i} />
                ))}
              </div>
            </div>
          </div>
        </Card>
      </section>

      <section className={styles.sectiune}>
        <h2>Semaforul de risc</h2>
        <Card>
          <div className={styles.coloana}>
            <RiskLight semafor="verde" motiv="Nicio problemă găsită." />
            <RiskLight semafor="galben" motiv="A lucrat în noiembrie cu Ritm Fest." />
            <RiskLight semafor="rosu" motiv="Creștere de 42% într-o lună, fără niciun clip viral." />
          </div>
        </Card>
      </section>

      <section className={styles.sectiune}>
        <h2>Inele de scor</h2>
        <div className={styles.rand}>
          <ScoreRing scor={87} marime={120} />
          <ScoreRing scor={64} marime={120} />
          <ScoreRing scor={38} marime={120} />
        </div>
      </section>
    </main>
  );
}
