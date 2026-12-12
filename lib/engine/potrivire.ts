// Motorul de potrivire: filtre → scor → semafor → predicție → combinația în buget → „de ce”.
// „AI-ul înțelege, formula decide, codul explică.” Calcul local, fără AI, fără rețea, sub 1 s.

import type {
  AmprentaBrand,
  PotrivireCreator,
  ProfilLiveNeanalizat,
  CreatorExclus,
  RezultatPotrivire,
  Valoare,
} from "@/lib/types";
import { adaptareBrand, adaptareCreator, AZI_IMPLICIT } from "./adaptor";
import { alegeCombinatia, mesajBuget, type CandidatCombinatie } from "./buget";
import {
  atentie,
  avertismenteCuText,
  ceIiMerge,
  deCe,
  semaforMotiv,
  semneCuText,
  type ContextExplicatie,
} from "./explica";
import { aplicaFiltre } from "./filtre";
import type { CreatorMotor, OptiuniPotrivire } from "./intrari";
import { calculeazaIncredere, calculeazaPredictie } from "./predictie";
import { REPERE } from "./reper";
import { calculeazaScor } from "./score";

export const TOP_MAX = 5;

export interface Scorat {
  /** rezultatul complet al formulei (componente, detalii, S) */
  rezultat: ReturnType<typeof calculeazaScor>;
  card: PotrivireCreator;
  scor_exact: number;
  urmaritori: number;
  vizualizari: number;
  credibilitate: number;
}

const rotunjeste = (x: number, zecimale: number) => Math.round(x * 10 ** zecimale) / 10 ** zecimale;

/** Cardul unui creator pentru un brand, fără filtre. Îl folosesc și top 5, și panoul de detaliu (aceeași formulă). */
export function scoreaza(brand: AmprentaBrand, c: CreatorMotor, azi: string): Scorat {
  const reper = REPERE[c.nisa];
  const { intrari, gri, competitor } = adaptareCreator(brand, c, azi);
  const scor = calculeazaScor(adaptareBrand(brand), intrari, reper);
  const predictie = calculeazaPredictie(c, reper);
  const { incredere } = calculeazaIncredere(c, reper);
  const ctx: ContextExplicatie = { brand, creator: c, reper, scor, predictie, gri, competitor, azi };
  const merge = ceIiMerge(c);

  const card: PotrivireCreator = {
    creator_id: c.id,
    handle: c.handle,
    nume_afisat: c.nume_afisat,
    initiale: c.initiale,
    nisa: c.nisa_afisata,
    platforma: c.platforma_principala,
    urmaritori: c.urmaritori,
    er: c.er,
    date_verificate: !c.live || c.amprenta !== null,
    scor: scor.scor,
    componente: {
      A: rotunjeste(scor.componente.A, 3),
      V: rotunjeste(scor.componente.V, 3),
      P: rotunjeste(scor.componente.P, 3),
      I: rotunjeste(scor.componente.I, 3),
      B: rotunjeste(scor.componente.B, 3),
    },
    semafor: scor.semafor,
    semafor_motiv: semaforMotiv(ctx),
    incredere,
    predictie: predictie.predictie,
    onorariu_eur: c.onorariu_eur,
    cost_pe_vizualizare_eur: predictie.cost_pe_vizualizare_eur,
    cost_la_1000_eur: predictie.cost_la_1000_eur,
    valori_comune: scor.detalii.valori_comune as Valoare[],
    ce_ii_merge: merge ? { format: merge.format, multiplicator: merge.multiplicator, sfat: merge.sfat } : null,
    de_ce: deCe(ctx),
    atentie: atentie(ctx),
    semne: semneCuText(ctx),
    avertismente: avertismenteCuText(ctx),
  };
  return {
    rezultat: scor,
    card,
    scor_exact: scor.scor_exact,
    urmaritori: c.urmaritori,
    vizualizari: predictie.predictie.vizualizari ?? 0,
    credibilitate: scor.detalii.credibilitate,
  };
}

const dupaScor = (a: Scorat, b: Scorat) => b.scor_exact - a.scor_exact || a.card.creator_id.localeCompare(b.card.creator_id);

export function potrivire(
  brand: AmprentaBrand,
  creatori: CreatorMotor[],
  optiuni: OptiuniPotrivire = {},
): RezultatPotrivire {
  const azi = optiuni.azi ?? AZI_IMPLICIT;
  const profiluri_live: ProfilLiveNeanalizat[] = [];
  const exclusi: CreatorExclus[] = [];
  const scorati: Scorat[] = [];

  for (const c of creatori) {
    // c31–c35 înainte de analiză: fără amprentă, deci fără scor
    if (c.amprenta === null) {
      profiluri_live.push({
        creator_id: c.id,
        handle: c.handle,
        nume_afisat: c.nume_afisat,
        initiale: c.initiale,
        nisa: c.nisa_afisata,
        platforma: c.platforma_principala,
        urmaritori: c.urmaritori,
      });
      continue;
    }
    const ex = aplicaFiltre(brand, c);
    if (ex) {
      exclusi.push(ex);
      continue;
    }
    scorati.push(scoreaza(brand, c, azi));
  }

  scorati.sort(dupaScor);
  const bune = scorati.filter((s) => s.card.semafor !== "rosu");
  const semnalati = scorati.filter((s) => s.card.semafor === "rosu");
  const top = bune.slice(0, TOP_MAX);

  // Combinația: top + următorii verzi/galbeni (toți cei neroșii, în ordinea scorului)
  const candidati: CandidatCombinatie[] = bune.map((s) => ({
    creator_id: s.card.creator_id,
    scor: s.card.scor,
    urmaritori: s.urmaritori,
    onorariu_eur: s.card.onorariu_eur,
    vizualizari: s.vizualizari,
    credibilitate: s.credibilitate,
  }));
  const combinatie = alegeCombinatia(candidati, {
    buget_eur: brand.buget_eur,
    max_creatori: brand.cati_creatori.max,
    obiectiv: brand.obiectiv,
  });

  return {
    brand_id: brand.id,
    creatori_analizati: scorati.length + exclusi.length,
    top: top.map((s) => s.card),
    exclusi,
    combinatie,
    buget_mesaj: mesajBuget(combinatie, brand.buget_eur),
    semnalati: semnalati.map((s) => s.card),
    profiluri_live,
  };
}
