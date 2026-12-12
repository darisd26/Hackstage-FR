// Campanii pe mai multe rețele: pe ce rețea postează fiecare creator și cu ce cifre.
//
// Regula: creatorul postează pe rețeaua lui principală, dacă brandul a ales-o (acolo avem toate datele lui).
// Altfel, pe rețeaua aleasă de brand unde are cei mai mulți urmăritori.
//
// Datele fixe (anexe/02, anexe/26) au vizualizările, onorariul, clipurile și campaniile DOAR pe rețeaua principală.
// Pe altă rețea scalăm aceste cifre absolute cu raportul de urmăritori (urmăritori acolo ÷ urmăritori pe principală).
// De ce e corect: în anexe/02 onorariul e proporțional cu vizualizările, iar toate rapoartele din formulă
// (vizualizări ÷ urmăritori, campanii ÷ medie, formatul care merge, creșterea lunară) rămân exact la fel.
// E o estimare și o spunem pe card („estimat din rețeaua lui principală”).

import type { AmprentaBrand } from "@/lib/types";
import type { CreatorMotor } from "./intrari";

/** Rețelele cerute de brand, cu litere mici; dacă lista e goală, doar rețeaua principală. */
export function reteleBrand(brand: Pick<AmprentaBrand, "platforme" | "platforma_principala">): string[] {
  const lista = brand.platforme.length ? brand.platforme : [brand.platforma_principala];
  return [...new Set(lista.map((p) => p.toLowerCase()))];
}

/** Rețeaua pe care ar posta creatorul în campania brandului; null dacă nu e activ pe niciuna dintre ele. */
export function reteaDeCampanie(
  brand: Pick<AmprentaBrand, "platforme" | "platforma_principala">,
  c: Pick<CreatorMotor, "platforme" | "platforma_principala">,
): string | null {
  const cerute = reteleBrand(brand);
  const principala = c.platforma_principala.toLowerCase();
  const urm = (p: string) => c.platforme[p] ?? 0;
  if (cerute.includes(principala) && urm(principala) > 0) return principala;
  let best: string | null = null;
  for (const p of cerute) if (urm(p) > 0 && (best === null || urm(p) > urm(best))) best = p;
  return best;
}

const rotunjeste50 = (x: number) => Math.max(50, Math.round(x / 50) * 50);

/**
 * Creatorul „văzut” pe rețeaua de campanie. Pe rețeaua principală îl întoarce neschimbat (deci e idempotent:
 * aplicat de două ori dă același rezultat). Pe altă rețea scalează cifrele absolute cu raportul de urmăritori.
 */
export function peCampanie(brand: Pick<AmprentaBrand, "platforme" | "platforma_principala">, c: CreatorMotor): CreatorMotor {
  const retea = reteaDeCampanie(brand, c);
  if (retea === null || retea === c.platforma_principala.toLowerCase()) return c;

  const urmRetea = c.platforme[retea] ?? 0;
  if (c.urmaritori <= 0 || urmRetea <= 0) return c;
  const r = Math.min(1, urmRetea / c.urmaritori);
  const sc = (v: number | null) => (v === null ? null : Math.round(v * r));

  return {
    ...c,
    platforma_principala: retea,
    urmaritori: urmRetea,
    vizualizari_medii: sc(c.vizualizari_medii),
    onorariu_eur: rotunjeste50(c.onorariu_eur * r),
    urmaritori_lunari: c.urmaritori_lunari.map((v) => Math.round(v * r)),
    clipuri: c.clipuri.map((k) => ({ ...k, vizualizari: sc(k.vizualizari) })),
    campanii: c.campanii.map((k) => ({ ...k, vizualizari: sc(k.vizualizari) })),
  };
}

/** True dacă cifrele creatorului sunt estimate din altă rețea decât cea pe care ar posta. */
export function estimatDinAltaRetea(brand: Pick<AmprentaBrand, "platforme" | "platforma_principala">, c: CreatorMotor): boolean {
  const retea = reteaDeCampanie(brand, c);
  return retea !== null && retea !== c.platforma_principala.toLowerCase();
}
