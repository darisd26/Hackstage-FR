// Adaptorul: CreatorMotor + brand → intrările formulei din score.ts (IntrariBrand / IntrariCreator).
// Aici se hotărăsc și „competitor recent” și subiectele „gri”, ca să le folosească la fel filtrele, scorul și explicațiile.

import type { AmprentaBrand, SubiectSensibil } from "@/lib/types";
import type { CreatorMotor, SubiectGasit } from "./intrari";
import { procentInOraseTinta, type IntrariBrand, type IntrariCreator } from "./score";

export const AZI_IMPLICIT = "2026-12-12";

/** Litere mici, fără diacritice, fără spații în plus: pentru comparații de nume. */
export function normalizeaza(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLocaleLowerCase("ro")
    .replace(/\s+/g, " ")
    .trim();
}

/** Subiectul e o linie roșie a brandului? „altele” contează dacă brandul are linii roșii libere. */
export function esteLinieRosieBrand(brand: AmprentaBrand, subiect: SubiectSensibil): boolean {
  if (brand.linii_rosii.includes(subiect)) return true;
  return subiect === "altele" && brand.linii_rosii_altele.length > 0;
}

/** Subiectele „gri” ale creatorului: sensibile, dar nu pe liniile roșii ale brandului (unul pe subiect, primul citat). */
export function subiecteGri(brand: AmprentaBrand, creator: CreatorMotor): SubiectGasit[] {
  const vazute = new Set<SubiectSensibil>();
  const gri: SubiectGasit[] = [];
  for (const s of creator.amprenta?.subiecte ?? []) {
    if (esteLinieRosieBrand(brand, s.subiect) || vazute.has(s.subiect)) continue;
    vazute.add(s.subiect);
    gri.push(s);
  }
  return gri;
}

export interface CompetitorRecent {
  /** numele competitorului, ca în lista brandului */
  brand: string;
  /** „AAAA-LL” sau „AAAA-LL-ZZ” */
  data: string;
}

/** Începutul ferestrei „ultimele 3 luni”, „AAAA-LL-ZZ”: azi minus 3 luni. */
export function inceputFereastra(azi: string): string {
  const [a, l, z] = azi.split("-").map(Number) as [number, number, number];
  let luna = l - 3;
  let an = a;
  if (luna < 1) {
    luna += 12;
    an -= 1;
  }
  return `${an}-${String(luna).padStart(2, "0")}-${String(z).padStart(2, "0")}`;
}

/**
 * Competitor recent = o campanie sau un clip sponsorizat cu un brand din `brand.competitori` în ultimele 3 luni
 * față de `azi`. Campaniile au doar luna: contează dacă luna se atinge de fereastră (luna lui „azi − 3 luni” intră).
 * Întoarce cel mai recent caz.
 */
export function competitorRecent(brand: AmprentaBrand, creator: CreatorMotor, azi: string): CompetitorRecent | null {
  const comp = brand.competitori.map((c) => ({ nume: c, n: normalizeaza(c) }));
  const gaseste = (nume: string) => comp.find((c) => c.n === normalizeaza(nume));
  const start = inceputFereastra(azi);
  const startLuna = start.slice(0, 7);
  let best: CompetitorRecent | null = null;
  const considera = (numeBrand: string, data: string, laLuna: boolean) => {
    const c = gaseste(numeBrand);
    if (!c) return;
    const inFereastra = laLuna ? data.slice(0, 7) >= startLuna && data.slice(0, 7) <= azi.slice(0, 7) : data >= start && data <= azi;
    if (!inFereastra) return;
    if (!best || data > best.data) best = { brand: c.nume, data };
  };
  for (const camp of creator.campanii) considera(camp.brand, camp.data, true);
  for (const clip of creator.clipuri) if (clip.sponsorizat) considera(clip.sponsorizat, clip.data, false);
  return best;
}

export function adaptareBrand(brand: AmprentaBrand): IntrariBrand {
  return {
    public_tinta: { varsta: brand.public_tinta.varsta, gen: brand.public_tinta.gen },
    valori: [...brand.valori],
    ton: brand.ton,
    buget_eur: brand.buget_eur,
  };
}

export interface CreatorAdaptat {
  intrari: IntrariCreator;
  gri: SubiectGasit[];
  competitor: CompetitorRecent | null;
}

export function adaptareCreator(brand: AmprentaBrand, c: CreatorMotor, azi: string = AZI_IMPLICIT): CreatorAdaptat {
  if (!c.amprenta) throw new Error(`adaptareCreator: ${c.id} nu are amprentă (profil live neanalizat)`);
  const gri = subiecteGri(brand, c);
  const competitor = competitorRecent(brand, c, azi);
  const intrari: IntrariCreator = {
    audienta: { varsta: c.audienta.varsta, gen: c.audienta.gen },
    procent_orase_tinta: procentInOraseTinta(c.audienta.orase, brand.public_tinta.orase),
    valori: [...c.amprenta.valori],
    ton: c.amprenta.ton,
    er: c.er,
    vizualizari_medii: c.vizualizari_medii,
    onorariu_eur: c.onorariu_eur,
    campanii: c.campanii.map((k) => ({ vizualizari: k.vizualizari, la_timp: k.la_timp })),
    clipuri: c.clipuri.map((k) => ({
      vizualizari: k.vizualizari,
      sponsorizat: k.sponsorizat !== null,
      intrebari_produs: k.intrebari_produs,
    })),
    semne: {
      urmaritori_lunari: c.urmaritori_lunari,
      viral_pe_luna: c.viral_pe_luna,
      urmaritori: c.urmaritori,
      salvari_distribuiri_pe_like: c.q,
      comentarii_generice: c.comentarii_generice,
    },
    subiecte_gri: gri.length,
    competitor_recent: competitor !== null,
  };
  return { intrari, gri, competitor };
}
