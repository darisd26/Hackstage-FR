// Semnele de urmăritori neautentici s1–s6 și indicele S, după anexe/03_scor.md, pasul 2b.
// Funcții pure: aceleași intrări dau mereu același rezultat. `null` = cifră necunoscută (ascunsă), niciodată 0.
// Procentele sunt numere de la 0 la 100, ca în contract (7,8 = 7,8%).

import type { CodSemn } from "@/lib/types";
import type { ReperNisa } from "./reper";

export type { CodSemn };

export const PONDERI_SEMNE: Record<CodSemn, number> = {
  s1: 0.25,
  s2: 0.25,
  s3: 0.1,
  s4: 0.1,
  s5: 0.2,
  s6: 0.1,
};

/** Valoarea prudentă a lui S când avem mai puțin de 3 semne calculabile. */
export const S_NECUNOSCUT = 0.15;

export interface DateSemne {
  /** Urmăritorii la final de lună, ultimele 12 luni, cea mai veche prima. */
  urmaritori_lunari: number[];
  /**
   * Pentru fiecare lună din `urmaritori_lunari` (aceeași ordine): avea un clip viral (peste 3× mediana contului)?
   * `null` = luna e mai veche decât clipurile pe care le avem, deci nu putem verifica.
   */
  viral_pe_luna: (boolean | null)[];
  /** Urmăritorii acum, pe platforma principală. */
  urmaritori: number;
  vizualizari_medii: number | null;
  /** ER pe vizualizări, în procente (7,8 = 7,8%). */
  er: number | null;
  /** (salvări + distribuiri) ÷ like-uri, în procente. */
  salvari_distribuiri_pe_like: number | null;
  /** Procentul de comentarii generice, 0–100 (din etichetele P7). */
  comentarii_generice: number | null;
}

export interface RezultatSemne {
  /** Doar semnele care s-au putut calcula. */
  semne: Partial<Record<CodSemn, number>>;
  /** Indicele S, între 0 și 1. */
  S: number;
  /** true dacă au rămas sub 3 semne: S = 0,15 prudent, încredere scăzută, semafor cel mult galben. */
  necunoscut: boolean;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 0 la `zero` sau mai jos, 1 la `unu` sau mai sus, liniar între ele (crește). */
function urcaLiniar(x: number, zero: number, unu: number): number {
  return clamp01((x - zero) / (unu - zero));
}

/** 0 la `zero` sau mai sus, 1 la `unu` sau mai jos, liniar între ele (crește când x scade). */
function coboaraLiniar(x: number, zero: number, unu: number): number {
  return clamp01((zero - x) / (zero - unu));
}

/** s1 · salt fără motiv: cea mai mare creștere lunară, 0 la ≤ 8%, 1 la ≥ 30%; 0 dacă luna are clip viral; jumătate dacă nu putem verifica. */
export function s1SaltFaraMotiv(urmaritori_lunari: number[], viral_pe_luna: (boolean | null)[]): number | null {
  if (urmaritori_lunari.length < 2) return null;
  let maxCrestere = -Infinity;
  let lunaSalt = -1;
  for (let i = 1; i < urmaritori_lunari.length; i++) {
    const inainte = urmaritori_lunari[i - 1]!;
    if (inainte <= 0) continue;
    const crestere = ((urmaritori_lunari[i]! - inainte) / inainte) * 100;
    if (crestere > maxCrestere) {
      maxCrestere = crestere;
      lunaSalt = i;
    }
  }
  if (lunaSalt < 0) return null;
  const valoare = urcaLiniar(maxCrestere, 8, 30);
  const viral = viral_pe_luna[lunaSalt];
  if (viral === true) return 0;
  if (viral === null || viral === undefined) return valoare / 2;
  return valoare;
}

/** s2 · nu se uită nimeni: vizualizări ÷ urmăritori; 0 la ≥ 0,5·R, 1 la ≤ 0,1·R. */
export function s2NuSeUitaNimeni(vizualizari_medii: number | null, urmaritori: number, R: number): number | null {
  if (vizualizari_medii === null || urmaritori <= 0) return null;
  return coboaraLiniar((vizualizari_medii / urmaritori) * 100, 0.5 * R, 0.1 * R);
}

/** s3 · implicare prea mică: ER; 0 la ≥ 0,5·M, 1 la ≤ 0,1·M. */
export function s3ImplicarePreaMica(er: number | null, M: number): number | null {
  if (er === null) return null;
  return coboaraLiniar(er, 0.5 * M, 0.1 * M);
}

/** s4 · like-uri fără interes: (salvări + distribuiri) ÷ like-uri; 0 la ≥ 0,3·Q, 1 la 0. */
export function s4LikeuriFaraInteres(raport: number | null, Q: number): number | null {
  if (raport === null) return null;
  return coboaraLiniar(raport, 0.3 * Q, 0);
}

/** s5 · comentarii goale: 0 la ≤ 30% generice, 1 la ≥ 80%. */
export function s5ComentariiGoale(generice: number | null): number | null {
  if (generice === null) return null;
  return urcaLiniar(generice, 30, 80);
}

/** s6 · scăderi bruște: cea mai mare scădere lunară; 0 la ≤ 3%, 1 la ≥ 15%. */
export function s6ScaderiBruste(urmaritori_lunari: number[]): number | null {
  if (urmaritori_lunari.length < 2) return null;
  let maxScadere = 0;
  for (let i = 1; i < urmaritori_lunari.length; i++) {
    const inainte = urmaritori_lunari[i - 1]!;
    if (inainte <= 0) continue;
    maxScadere = Math.max(maxScadere, ((inainte - urmaritori_lunari[i]!) / inainte) * 100);
  }
  return urcaLiniar(maxScadere, 3, 15);
}

/**
 * Calculează semnele și S. Semnele care nu se pot calcula se scot, iar ponderile celorlalte se reîmpart
 * proporțional. Sub 3 semne, S e „necunoscut” și primește valoarea prudentă 0,15.
 */
export function calculeazaSemne(date: DateSemne, reper: ReperNisa): RezultatSemne {
  const brute: Record<CodSemn, number | null> = {
    s1: s1SaltFaraMotiv(date.urmaritori_lunari, date.viral_pe_luna),
    s2: s2NuSeUitaNimeni(date.vizualizari_medii, date.urmaritori, reper.R),
    s3: s3ImplicarePreaMica(date.er, reper.M),
    s4: s4LikeuriFaraInteres(date.salvari_distribuiri_pe_like, reper.Q),
    s5: s5ComentariiGoale(date.comentarii_generice),
    s6: s6ScaderiBruste(date.urmaritori_lunari),
  };

  const semne: Partial<Record<CodSemn, number>> = {};
  let sumaPonderi = 0;
  let sumaPonderata = 0;
  for (const cod of Object.keys(brute) as CodSemn[]) {
    const v = brute[cod];
    if (v === null) continue;
    semne[cod] = v;
    sumaPonderi += PONDERI_SEMNE[cod];
    sumaPonderata += PONDERI_SEMNE[cod] * v;
  }

  if (Object.keys(semne).length < 3 || sumaPonderi === 0) {
    return { semne, S: S_NECUNOSCUT, necunoscut: true };
  }
  return { semne, S: clamp01(sumaPonderata / sumaPonderi), necunoscut: false };
}
