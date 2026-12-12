// Pagina „nu există” în stilul aplicației, cu emblema 3D: cele două bucle care nu și-au găsit potrivirea.
// (Cea implicită din Next pune fundal negru pe sistemele cu temă întunecată și textul nostru devenea ilizibil.)

import Link from "next/link";
import { Emblema3D } from "@/components/efecte/Emblema3D";
import { Logo } from "@/components/brand/Logo";
import styles from "./not-found.module.css";

export const metadata = { title: "Pagina nu există · OVRlap" };

export default function NuExista() {
  return (
    <main className={styles.pagina}>
      <Link href="/" aria-label="OVRlap, înapoi la start" className={styles.logo}>
        <Logo peInchis inaltime={32} />
      </Link>
      <div className={styles.scena}>
        <Emblema3D etichete={false} />
      </div>
      <p className={`mono ${styles.cod}`}>404</p>
      <h1 className={styles.titlu}>Pagina nu există</h1>
      <p className={styles.text}>Brandul sau creatorul căutat nu e în datele demo-ului.</p>
      <Link href="/potrivire" className={styles.link}>
        Înapoi la top 5 <span aria-hidden="true">→</span>
      </Link>
    </main>
  );
}
