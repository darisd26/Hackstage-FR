// Ecranul creatorului (anexe/14, „Aș putea lucra cu brandul X?”): un creator analizat, pe cele 8 branduri.
// Aceleași filtre (filtre.ts) și aceeași formulă (scoreaza) ca top-ul brandului, deci scorul e același cu cel
// pe care îl vede brandul pe cardul lui. Fără AI.
import { AZI_IMPLICIT } from "@/lib/engine/adaptor";
import { aplicaFiltre } from "@/lib/engine/filtre";
import type { CreatorMotor } from "@/lib/engine/intrari";
import { scoreaza } from "@/lib/engine/potrivire";
import type { Nisa } from "@/lib/engine/reper";
import type { AmprentaBrand, MotivExclus, PotrivireCreator } from "@/lib/types";
import { ETICHETE_NISA } from "./nise";

export interface BrandIntrare {
  amprenta: AmprentaBrand;
  industrie: string;
}

export interface BrandPotrivit {
  brand_id: string;
  industrie: string;
  card: PotrivireCreator;
}

export interface BrandExclus {
  brand_id: string;
  industrie: string;
  motiv: MotivExclus;
  text: string;
}

export interface RezultatCreator {
  potrivite: BrandPotrivit[];
  exclusi: BrandExclus[];
}

export interface PreferinteCreator {
  /** industriile la care nu face reclame (se adaugă la cele din profil) */
  linii_rosii?: string[];
  /** onorariul scris în formular; înlocuiește pe cel din profil */
  onorariu_eur?: number | null;
  /** numele scris în formular; înlocuiește numele afișat (și inițialele) */
  nume_afisat?: string | null;
  /** nișa aleasă; schimbă reperul din formulă (REPERE) și nișa de pe card */
  nisa?: Nisa | null;
  /** orașul creatorului; apare în profil, nu intră în scor (scorul folosește orașele audienței) */
  oras?: string | null;
}

const initiale = (nume: string) =>
  nume
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** Profilul cu ce a scris creatorul în formular. */
export function cuPreferinte(c: CreatorMotor, p: PreferinteCreator): CreatorMotor {
  const linii = [...c.linii_rosii_proprii];
  for (const l of p.linii_rosii ?? []) if (l.trim() && !linii.includes(l)) linii.push(l);
  const onorariu = p.onorariu_eur && p.onorariu_eur > 0 ? Math.round(p.onorariu_eur) : c.onorariu_eur;
  const nume = p.nume_afisat?.trim();
  const nisa = p.nisa && p.nisa !== c.nisa ? p.nisa : null;
  const oras = p.oras?.trim();
  return {
    ...c,
    linii_rosii_proprii: linii,
    onorariu_eur: onorariu,
    ...(nume ? { nume_afisat: nume, initiale: initiale(nume) } : {}),
    ...(nisa ? { nisa, nisa_afisata: ETICHETE_NISA[nisa] } : {}),
    ...(oras ? { oras } : {}),
  };
}

/** Brandurile pentru un creator analizat: potrivite (scor descrescător) și excluse (cu motivul). */
export function branduriPentruCreator(
  c: CreatorMotor,
  branduri: BrandIntrare[],
  azi: string = AZI_IMPLICIT,
): RezultatCreator {
  if (c.amprenta === null) throw new Error(`branduriPentruCreator(): ${c.id} nu e analizat`);
  const potrivite: BrandPotrivit[] = [];
  const exclusi: BrandExclus[] = [];
  for (const { amprenta, industrie } of branduri) {
    const ex = aplicaFiltre(amprenta, c);
    if (ex) {
      exclusi.push({ brand_id: amprenta.id, industrie, motiv: ex.motiv, text: ex.text });
      continue;
    }
    potrivite.push({ brand_id: amprenta.id, industrie, card: scoreaza(amprenta, c, azi).card });
  }
  potrivite.sort((a, b) => b.card.scor - a.card.scor || a.brand_id.localeCompare(b.brand_id));
  return { potrivite, exclusi };
}
