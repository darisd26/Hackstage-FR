// Pagina „nu există” în stilul aplicației. Cea implicită din Next pune fundal negru pe sistemele cu temă întunecată,
// iar textul nostru indigo devenea ilizibil (inclusiv la /campanie cu un creator necunoscut).

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export const metadata = { title: "Pagina nu există · OVRlap" };

export default function NuExista() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "var(--sp-5)",
        padding: "var(--sp-6)",
        textAlign: "center",
      }}
    >
      <Logo inaltime={40} />
      <h1 style={{ margin: 0, fontFamily: "var(--font-titlu)", color: "var(--indigo-inchis)" }}>Pagina nu există</h1>
      <p style={{ margin: 0, color: "var(--text-secundar)", fontSize: "var(--text-base)" }}>
        Brandul sau creatorul căutat nu e în datele demo-ului.
      </p>
      <Link href="/potrivire" style={{ color: "var(--indigo)", fontSize: "var(--text-base)" }}>
        Înapoi la top 5
      </Link>
    </main>
  );
}
