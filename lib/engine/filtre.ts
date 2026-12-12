// Filtrele dure din anexe/03, pasul 1, în ordinea din 03. La un exclus apare DOAR primul filtru care pică
// (la c09: „pariuri”, cu citatul ca dovadă, deși ar pica și la geografie).

import type { AmprentaBrand, CreatorExclus } from "@/lib/types";
import { esteLinieRosieBrand, normalizeaza } from "./adaptor";
import { fmtEur, fmtProcent, listaRo } from "./format";
import type { CreatorMotor } from "./intrari";
import { procentInOraseTinta } from "./score";

/** Pragul filtrului 6: sub atât din audiență în orașele țintă (sau în țară) = exclus. */
export const PRAG_GEOGRAFIE = 20;

const NUME_PLATFORMA: Record<string, string> = { tiktok: "TikTok", instagram: "Instagram", youtube: "YouTube" };
const numePlatforma = (p: string) => NUME_PLATFORMA[p.toLowerCase()] ?? p;

/** Cuvintele de conținut (peste 3 litere) ale unui text, normalizate. */
function cuvinte(text: string): string[] {
  return normalizeaza(text)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);
}

/** Două cuvinte „se potrivesc” dacă unul îl conține pe celălalt sau au același început de cel puțin 5 litere (energizant ~ energizante). */
function seAseamana(a: string, b: string): boolean {
  if (a.includes(b) || b.includes(a)) return true;
  const n = Math.min(a.length, b.length, 5);
  return n >= 5 && a.slice(0, n) === b.slice(0, n);
}

/** Textul `x` (o exclusivitate sau o linie roșie a creatorului) se referă la `ținta` (industria sau produsul brandului)? */
export function seReferaLa(x: string, tinta: string): boolean {
  const cx = cuvinte(x);
  const ct = cuvinte(tinta);
  return cx.some((a) => ct.some((b) => seAseamana(a, b)));
}

function exclus(c: CreatorMotor, motiv: CreatorExclus["motiv"], text: string, dovada: string): CreatorExclus {
  return { creator_id: c.id, handle: c.handle, motiv, text, dovada };
}

/** Primul filtru dur care pică, sau `null` dacă creatorul trece de toate. Creatorii fără amprentă nu ajung aici. */
export function aplicaFiltre(brand: AmprentaBrand, c: CreatorMotor): CreatorExclus | null {
  // 1. Platforma cerută de brand
  const cerute = brand.platforme.length ? brand.platforme : [brand.platforma_principala];
  const active = Object.entries(c.platforme)
    .filter(([, urm]) => urm > 0)
    .map(([p]) => p.toLowerCase());
  if (!cerute.some((p) => active.includes(p.toLowerCase()))) {
    return exclus(
      c,
      "platforma",
      `Nu e activ pe ${listaRo(cerute.map(numePlatforma))}.`,
      `Platforme: ${active.map(numePlatforma).join(", ") || "niciuna"}`,
    );
  }

  // 2. Subiecte sensibile din liniile roșii ale brandului
  for (const s of c.amprenta?.subiecte ?? []) {
    if (esteLinieRosieBrand(brand, s.subiect)) {
      return exclus(c, "linie_rosie", `Postează despre ${s.subiect}: „${s.citat}”.`, s.citat);
    }
  }

  // 3. Exclusivitate activă în industria brandului
  for (const e of c.exclusivitati) {
    if (seReferaLa(e, brand.industrie)) {
      return exclus(c, "exclusivitate", `Are exclusivitate activă în ${e}.`, `Exclusivitate: ${e}`);
    }
  }

  // 4. Liniile lui roșii includ industria sau produsul brandului
  const ceVinde = `${brand.industrie} ${brand.produs}`;
  for (const l of c.linii_rosii_proprii) {
    if (seReferaLa(l, ceVinde)) {
      return exclus(c, "linia_lui_rosie", `Nu face reclame la ${l}.`, `Linie roșie proprie: ${l}`);
    }
  }

  // 5. Onorariul depășește bugetul total
  if (c.onorariu_eur > brand.buget_eur) {
    return exclus(
      c,
      "buget",
      `Onorariul (${fmtEur(c.onorariu_eur)}) depășește bugetul tău (${fmtEur(brand.buget_eur)}).`,
      `Onorariu ${fmtEur(c.onorariu_eur)} > buget ${fmtEur(brand.buget_eur)}`,
    );
  }

  // 6. Sub 20% din audiență în orașele țintă (sau în țară, fără orașe)
  const procent = procentInOraseTinta(c.audienta.orase, brand.public_tinta.orase);
  if (procent < PRAG_GEOGRAFIE) {
    const unde = brand.public_tinta.orase.length ? listaRo(brand.public_tinta.orase) : "România";
    return exclus(
      c,
      "geografie",
      `Doar ${fmtProcent(procent)} din public e în ${unde} (minimul e ${PRAG_GEOGRAFIE}%).`,
      `${fmtProcent(procent)} din audiență în ${unde}`,
    );
  }

  return null;
}
