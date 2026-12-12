// Predicția campaniei, anexe/03 pasul 3: cu interval, nu cifre „magice”.
//   vizualizări / clip = vizualizări medii × 0,8 × factorul de istoric (r din campanii, limitat la 0,8–1,2; fără campanii 1,0), ±30%
//   fără cifre (vizualizări ascunse): urmăritori × R al nișei, ±50%
//   cost / vizualizare = onorariu ÷ vizualizări estimate

import type { Incredere, Predictie } from "@/lib/types";
import type { CreatorMotor } from "./intrari";
import type { ReperNisa } from "./reper";
import { calculeazaSemne } from "./signals";

export const FACTOR_SPONSORIZAT = 0.8;
export const INTERVAL_NORMAL = 30;
export const INTERVAL_ASCUNS = 50;

export interface RezultatPredictie {
  predictie: Predictie;
  cost_pe_vizualizare_eur: number | null;
  cost_la_1000_eur: number | null;
  /** r = media vizualizărilor din campanii ÷ vizualizările medii; null fără campanii cu cifre */
  r: number | null;
  /** factorul de istoric aplicat (0,8–1,2; 1,0 fără campanii) */
  factor_istoric: number;
  /** true dacă vizualizările sunt estimate din urmăritori × R (cifre ascunse) */
  din_urmaritori: boolean;
}

const limiteaza = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

/** r din campanii: media vizualizărilor din campanii (cele cu cifre) ÷ vizualizările medii ale creatorului. */
export function raportCampanii(c: Pick<CreatorMotor, "campanii" | "vizualizari_medii">): number | null {
  if (!c.vizualizari_medii) return null;
  const cifre = c.campanii.map((k) => k.vizualizari).filter((v): v is number => v !== null);
  if (cifre.length === 0) return null;
  return cifre.reduce((s, v) => s + v, 0) / cifre.length / c.vizualizari_medii;
}

export function calculeazaPredictie(
  c: Pick<CreatorMotor, "campanii" | "vizualizari_medii" | "er" | "urmaritori" | "onorariu_eur">,
  reper: ReperNisa,
): RezultatPredictie {
  const r = raportCampanii(c);
  const factor = r === null ? 1 : limiteaza(r, 0.8, 1.2);
  const dinUrmaritori = c.vizualizari_medii === null;
  // Interval mai larg și când like-urile sunt ascunse (er null): cifrele de implicare lipsesc, deci estimarea e mai nesigură.
  const intervalProcent = dinUrmaritori || c.er === null ? INTERVAL_ASCUNS : INTERVAL_NORMAL;

  const baza = dinUrmaritori
    ? c.urmaritori * (reper.R / 100)
    : (c.vizualizari_medii as number) * FACTOR_SPONSORIZAT * factor;
  const vizualizari = Math.round(baza);
  const jum = intervalProcent / 100;

  const cost = vizualizari > 0 ? c.onorariu_eur / vizualizari : null;
  return {
    predictie: {
      vizualizari,
      min: Math.round(baza * (1 - jum)),
      max: Math.round(baza * (1 + jum)),
      interval_procent: intervalProcent,
    },
    cost_pe_vizualizare_eur: cost === null ? null : Math.round(cost * 10000) / 10000,
    cost_la_1000_eur: cost === null ? null : Math.round(cost * 1000 * 10) / 10,
    r,
    factor_istoric: factor,
    din_urmaritori: dinUrmaritori,
  };
}

/**
 * Încrederea: „scazuta” cu S necunoscut (sub 3 semne calculabile); „medie” cu un semn lipsă sau cifre ascunse
 * (vizualizări sau like-uri); „ridicata” cu date complete.
 */
export function calculeazaIncredere(c: CreatorMotor, reper: ReperNisa): { incredere: Incredere; semne_calculate: number } {
  const semne = calculeazaSemne(
    {
      urmaritori_lunari: c.urmaritori_lunari,
      viral_pe_luna: c.viral_pe_luna,
      urmaritori: c.urmaritori,
      vizualizari_medii: c.vizualizari_medii,
      er: c.er,
      salvari_distribuiri_pe_like: c.q,
      comentarii_generice: c.comentarii_generice,
    },
    reper,
  );
  const calculate = Object.keys(semne.semne).length;
  let incredere: Incredere;
  if (semne.necunoscut) incredere = "scazuta";
  else if (calculate < 6 || c.vizualizari_medii === null || c.er === null) incredere = "medie";
  else incredere = "ridicata";
  return { incredere, semne_calculate: calculate };
}
