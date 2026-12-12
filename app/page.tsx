// Ecranul 1 · Start (anexe/PLAN_DEZVOLTARE §7): logoul, fraza, cele două uși.
// Anexa 25: nu există „Generează un brand”; cele 8 branduri fictive se aleg din fereastra „Alege un brand demo”.
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { AlegeExemplu } from "@/components/intrare/AlegeExemplu";
import { BadgeDateFictive } from "@/components/ui";
import ui from "@/components/ui/ui.module.css";
import styles from "@/components/intrare/intrare.module.css";
import { BRANDURI } from "@/data/branduri";

const PLATFORME: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };

export default function Start() {
  return (
    <main className={styles.ecran}>
      <header className={styles.bara}>
        <Logo inaltime={36} />
        <BadgeDateFictive />
      </header>

      <section className={styles.hero} aria-labelledby="titlu-hero">
        <h1 id="titlu-hero" className={styles.titluHero}>
          Cu ce creatori să lucrezi, <b>de ce</b> și cât te costă o vizualizare.
        </h1>
        <p className={styles.frazaHero}>
          Lipești site-ul firmei și scrii, în cuvintele tale, ce vrei de la campanie. OVRlap îți dă top 5 creatori, fiecare
          explicat cu cifre, și clipul pe care să i-l ceri.
        </p>
        <div className={styles.butoane}>
          <Link href="/brief" className={`${ui.buton} ${ui.principal} ${styles.butonLink}`}>
            Sunt brand: caut creatori
          </Link>
          <Link href="/creator" className={`${ui.buton} ${ui.secundar} ${styles.butonLink}`}>
            Sunt creator: caut branduri
          </Link>
          <AlegeExemplu
            exemple={BRANDURI.map((b) => ({
              id: b.id,
              nume: b.nume,
              industrie: b.industrie,
              detalii: `${b.produs_promovat} · ${PLATFORME[b.platforma_principala] ?? b.platforma_principala}`,
            }))}
          />
        </div>
      </section>
    </main>
  );
}
