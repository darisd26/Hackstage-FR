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
  /** rețeaua pe care ar posta în campanie (pentru campaniile pe mai multe rețele) */
  platforma?: string;
}

export interface OptiuniCombinatie {
  buget_eur: number;
  max_creatori: number;
  obiectiv: string;
  /** rețelele alese de brand; cu 2 sau mai multe, combinația are cel puțin un creator pe fiecare, dacă încape */
  retele?: string[];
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

  // Campanie pe mai multe rețele: cel puțin un creator pe fiecare rețea aleasă, dacă există unul care încape.
  // Facem loc scoțând cel mai slab creator de pe o rețea care rămâne acoperită (niciodată micro-ul obligatoriu).
  const retele = [...new Set((opt.retele ?? []).map((r) => r.toLowerCase()))];
  if (retele.length > 1) {
    const pe = (c: CandidatCombinatie) => (c.platforma ?? "").toLowerCase();
    for (const retea of retele) {
      if (alesi.some((c) => pe(c) === retea)) continue;
      const nou = sortati.find((c) => pe(c) === retea && c.onorariu_eur <= opt.buget_eur);
      if (!nou) continue;
      const lista = [...alesi];
      const totalLista = () => lista.reduce((s, c) => s + c.onorariu_eur, 0);
      while (lista.length > 0 && (lista.length >= max || totalLista() + nou.onorariu_eur > opt.buget_eur)) {
        const microuri = lista.filter(esteMicro).length;
        let slab = -1;
        for (let i = 0; i < lista.length; i++) {
          const c = lista[i]!;
          const singurPeRetea = lista.filter((x) => pe(x) === pe(c)).length === 1 && retele.includes(pe(c));
          const singurMicro = esteMicro(c) && microuri === 1 && c.scor > MICRO_SCOR_MINIM;
          if (singurPeRetea || singurMicro) continue;
          if (slab === -1 || eff(c) < eff(lista[slab]!)) slab = i;
        }
        if (slab === -1) break;
        lista.splice(slab, 1);
      }
      if (lista.length < max && totalLista() + nou.onorariu_eur <= opt.buget_eur) {
        lista.push(nou);
        alesi = lista;
      }
    }
  }

  // După schimbul pentru micro-influencer, umplem din nou bugetul rămas, în aceeași ordine
  // (anexe/03: „adăugăm creatori până se umple bugetul”). Fără pasul ăsta, un buget de 2.000 €
  // putea rămâne cu un singur creator de 250 €.
  total = alesi.reduce((s, c) => s + c.onorariu_eur, 0);
  for (const c of sortati) {
    if (alesi.length >= max) break;
    if (alesi.includes(c) || total + c.onorariu_eur > opt.buget_eur) continue;
    alesi.push(c);
    total += c.onorariu_eur;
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
