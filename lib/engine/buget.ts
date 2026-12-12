// Combinația recomandată în buget, anexe/03 pasul 3: sortăm după (scor × vizualizări) ÷ cost și adăugăm creatori
// până se umple bugetul sau până la numărul maxim dorit de brand. Includem cel puțin un micro-influencer
// (sub 100.000 de urmăritori) dacă are scor peste 80. Obiectivul schimbă doar sortarea: la „vânzări” înmulțim
// cu credibilitatea la reclame; la notorietate (și restul) contează vizualizările.

import type { Combinatie } from "@/lib/types";
import { fmtEur, fmtK, fmtProcent } from "./format";

export const MICRO_SUB_URMARITORI = 100_000;
export const MICRO_SCOR_MINIM = 80;

export interface CandidatCombinatie {
  creator_id: string;
  scor: number;
  urmaritori: number;
  onorariu_eur: number;
  vizualizari: number;
  /** credibilitatea la reclame, 0–1 (pentru obiectivul „vânzări”) */
  credibilitate: number;
}

export interface OptiuniCombinatie {
  buget_eur: number;
  max_creatori: number;
  obiectiv: string;
}

const esteMicro = (c: CandidatCombinatie) => c.urmaritori < MICRO_SUB_URMARITORI;

function esteVanzari(obiectiv: string): boolean {
  return /v[aâ]nz[aă]ri|vanzari|sales|conversi/i.test(obiectiv.normalize("NFD").replace(/[̀-ͯ]/g, ""));
}

/** (scor × vizualizări) ÷ cost; la „vânzări” × credibilitatea la reclame. Onorariu 0 → cost minim 1 €, să nu împărțim la 0. */
export function eficienta(c: CandidatCombinatie, obiectiv: string): number {
  const baza = (c.scor * c.vizualizari) / Math.max(1, c.onorariu_eur);
  return esteVanzari(obiectiv) ? baza * c.credibilitate : baza;
}

export function alegeCombinatia(candidati: CandidatCombinatie[], opt: OptiuniCombinatie): Combinatie {
  const eff = (c: CandidatCombinatie) => eficienta(c, opt.obiectiv);
  const sortati = [...candidati].sort((a, b) => eff(b) - eff(a) || b.scor - a.scor || a.creator_id.localeCompare(b.creator_id));
  const max = Math.max(1, opt.max_creatori);

  let alesi: CandidatCombinatie[] = [];
  let total = 0;
  for (const c of sortati) {
    if (alesi.length >= max) break;
    if (total + c.onorariu_eur > opt.buget_eur) continue;
    alesi.push(c);
    total += c.onorariu_eur;
  }

  // Cel puțin un micro-influencer cu scor peste 80, dacă există unul care încape.
  if (!alesi.some(esteMicro)) {
    const micro = sortati.find((c) => esteMicro(c) && c.scor > MICRO_SCOR_MINIM && c.onorariu_eur <= opt.buget_eur);
    if (micro) {
      const nou = [...alesi];
      // Scoatem cel mai slab (după eficiență) până încape și până nu depășim numărul maxim.
      while (nou.length > 0 && (nou.length >= max || nou.reduce((s, c) => s + c.onorariu_eur, 0) + micro.onorariu_eur > opt.buget_eur)) {
        let slab = 0;
        for (let i = 1; i < nou.length; i++) if (eff(nou[i]!) < eff(nou[slab]!)) slab = i;
        nou.splice(slab, 1);
      }
      nou.push(micro);
      alesi = nou;
    }
  }

  alesi.sort((a, b) => b.scor - a.scor || a.creator_id.localeCompare(b.creator_id));
  return {
    creatori: alesi.map((c) => c.creator_id),
    total_eur: alesi.reduce((s, c) => s + c.onorariu_eur, 0),
    vizualizari_estimate: alesi.reduce((s, c) => s + c.vizualizari, 0),
    include_micro: alesi.some(esteMicro),
  };
}

/** O frază cu cifre: cât din buget folosește combinația și câte vizualizări aduce. */
export function mesajBuget(combinatie: Combinatie, buget_eur: number): string {
  const n = combinatie.creatori.length;
  if (n === 0) return `Niciun creator potrivit nu încape în bugetul de ${fmtEur(buget_eur)}.`;
  const procent = buget_eur > 0 ? (combinatie.total_eur / buget_eur) * 100 : 0;
  const creatori = n === 1 ? "un creator" : `${n} creatori`;
  const mic = combinatie.include_micro ? ", cu un micro-influencer inclus" : "";
  return (
    `Cu ${creatori} folosești ${fmtEur(combinatie.total_eur)} din ${fmtEur(buget_eur)} (${fmtProcent(procent, 0)}) ` +
    `și ajungi la ~${fmtK(combinatie.vizualizari_estimate)} vizualizări estimate${mic}.`
  );
}
