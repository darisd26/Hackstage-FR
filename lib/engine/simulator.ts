// Simulator comparativ pentru landing page: „Cum aleg brandurile azi (după urmăritori)” vs. „Cum alege OVRlap”.
// 100% determinist, calculat din motorul real (potrivire + scoreaza + aplicaFiltre), fără cifre inventate.
//
// „Publicul tău” = estimarea vizualizărilor venite de la oameni cu vârsta și genul țintei brandului:
// vizualizări × suprapunerea pe vârstă × suprapunerea pe gen (aceleași suprapuneri de histograme ca la
// componenta A din anexe/03; presupunem că vârsta și genul sunt independente). E o estimare, nu o măsurătoare.

import type { AmprentaBrand, Semafor } from "@/lib/types";
import { AZI_IMPLICIT } from "./adaptor";
import { aplicaFiltre } from "./filtre";
import { peCampanie, reteaDeCampanie } from "./platforma";
import type { CreatorMotor } from "./intrari";
import { potrivire, scoreaza } from "./potrivire";

export const BUGET_MIN_EUR = 2000;
// 10.000 € = bugetul lui Ecou Fest; peste el, cu maximum 6 creatori ceruți de brand, rezultatul nu se mai schimbă.
export const BUGET_MAX_EUR = 10000;
export const BUGET_PAS_EUR = 500;
export const BUGET_DEFAULT_EUR = 8000;

export interface CreatorSimulatNaiv {
  creator_id: string;
  handle: string;
  nume_afisat: string;
  urmaritori: number;
  /** rețeaua pe care ar posta în campanie */
  platforma: string;
  onorariu_eur: number;
  vizualizari: number;
  scor: number;
  semafor: Semafor;
  problema: string | null;
  e_risc: boolean;
  /** cât din publicul creatorului seamănă cu ținta brandului (0–1) */
  potrivire_public: number;
}

export interface CreatorSimulatOvrlap {
  creator_id: string;
  handle: string;
  nume_afisat: string;
  urmaritori: number;
  /** rețeaua pe care ar posta în campanie */
  platforma: string;
  onorariu_eur: number;
  vizualizari: number;
  scor: number;
  semafor: Semafor;
  ce_ii_merge: string | null;
  /** cât din publicul creatorului seamănă cu ținta brandului (0–1) */
  potrivire_public: number;
}

export interface RezultatSimulare {
  buget_eur: number;
  naiv: {
    creatori: CreatorSimulatNaiv[];
    total_eur: number;
    vizualizari_brute: number;
    vizualizari_sigure: number;
    cpm_sigur_eur: number | null;
    scor_mediu: number;
    bani_pe_risc_eur: number;
    numar_risc: number;
    /** vizualizări estimate de la publicul țintă, doar pe conturile fără risc */
    vizualizari_public: number;
    /** € plătiți (din tot ce s-a cheltuit) pentru 1.000 de vizualizări din publicul țintă */
    cost_1000_public_eur: number | null;
  };
  ovrlap: {
    creatori: CreatorSimulatOvrlap[];
    total_eur: number;
    vizualizari_sigure: number;
    cpm_sigur_eur: number | null;
    scor_mediu: number;
    include_micro: boolean;
    vizualizari_public: number;
    cost_1000_public_eur: number | null;
  };
  delta: {
    vizualizari_sigure_in_plus: number;
    procent_vizualizari_sigure: number | null;
    economie_cpm_procent: number | null;
    bani_feriti_de_risc_eur: number;
    buget_economisit_eur: number;
    /** OVRlap minus alegerea după urmăritori, la vizualizările din publicul țintă (poate fi negativ) */
    vizualizari_public_in_plus: number;
    /** cu cât e mai mic costul pentru 1.000 de vizualizări din publicul țintă, în procente (negativ = mai scump) */
    economie_cost_public_procent: number | null;
  };
}

/** Suprapunerea histogramelor (suma minimelor), în 0–1. */
function suprapunere(a: Record<string, number>, b: Record<string, number>): number {
  let s = 0;
  for (const k of Object.keys(a)) s += Math.min(a[k] ?? 0, b[k] ?? 0);
  return Math.max(0, Math.min(1, s / 100));
}

/** Cât din publicul creatorului are vârsta și genul țintei brandului (0–1). */
export function potrivirePublic(brand: AmprentaBrand, c: CreatorMotor): number {
  const v = suprapunere(brand.public_tinta.varsta, c.audienta.varsta);
  const g = suprapunere(brand.public_tinta.gen, c.audienta.gen);
  return Math.round(v * g * 1000) / 1000;
}

function cpm(costEur: number, vizualizari: number): number | null {
  if (vizualizari <= 0 || costEur <= 0) return null;
  return Math.round((costEur / vizualizari) * 1000 * 10) / 10;
}

function medie(valori: number[]): number {
  if (valori.length === 0) return 0;
  return Math.round(valori.reduce((a, b) => a + b, 0) / valori.length);
}

/** Simulează alegerea naivă (după urmăritori) față de combinația OVRlap pentru un buget dat. */
export function simuleazaBuget(
  brand: AmprentaBrand,
  creatori: CreatorMotor[],
  bugetEur: number,
  azi = AZI_IMPLICIT,
): RezultatSimulare {
  const brandCuBuget: AmprentaBrand = { ...brand, buget_eur: bugetEur };

  // 1. OVRlap: motorul real
  const rez = potrivire(brandCuBuget, creatori, { azi });
  const scoratiMap = new Map(
    creatori
      .filter((c) => c.amprenta !== null)
      .map((c) => [c.id, scoreaza(brandCuBuget, c, azi)]),
  );

  const ovrlapCreatori: CreatorSimulatOvrlap[] = rez.combinatie.creatori
    .map((id) => scoratiMap.get(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .map((s) => ({
      creator_id: s.card.creator_id,
      handle: s.card.handle,
      nume_afisat: s.card.nume_afisat,
      urmaritori: s.urmaritori,
      onorariu_eur: s.card.onorariu_eur,
      vizualizari: s.vizualizari,
      scor: s.card.scor,
      semafor: s.card.semafor,
      ce_ii_merge: s.card.ce_ii_merge
        ? `${s.card.ce_ii_merge.format} (${s.card.ce_ii_merge.multiplicator.toFixed(1).replace(".", ",")}×)`
        : null,
      potrivire_public: potrivirePublic(brand, creatori.find((c) => c.id === s.card.creator_id)!),
      platforma: s.card.platforma,
    }));

  const ovrlapTotal = rez.combinatie.total_eur;
  const ovrlapViz = rez.combinatie.vizualizari_estimate;
  const ovrlapCpm = cpm(ovrlapTotal, ovrlapViz);
  const ovrlapPublic = Math.round(ovrlapCreatori.reduce((t, c) => t + c.vizualizari * c.potrivire_public, 0));

  // 2. Naiv: creatorii analizați care au cont pe platformă, sortați strict după numărul de urmăritori
  // Pe mai multe rețele: fiecare creator e luat cu urmăritorii și onorariul de pe rețeaua pe care ar posta
  // (platforma.ts); cine nu e activ pe niciuna dintre rețelele brandului nu intră.
  const pePlatforma = creatori
    .filter((c) => c.amprenta !== null && reteaDeCampanie(brand, c) !== null)
    .map((c) => peCampanie(brand, c))
    .sort((a, b) => b.urmaritori - a.urmaritori || a.id.localeCompare(b.id));

  const naivCreatori: CreatorSimulatNaiv[] = [];
  let naivTotal = 0;
  let naivVizBrute = 0;
  let naivVizSigure = 0;
  let baniPeRisc = 0;
  let numarRisc = 0;
  let naivPublic = 0;

  for (const c of pePlatforma) {
    if (naivCreatori.length >= brand.cati_creatori.max) break;
    if (naivTotal + c.onorariu_eur > bugetEur) continue;

    const exclus = aplicaFiltre(brandCuBuget, c);
    const sc = scoratiMap.get(c.id)!;
    const eRosu = sc.card.semafor === "rosu";
    const eExclus = exclus !== null;
    const eRisc = eRosu || eExclus;

    let problema: string | null = null;
    if (eRosu) {
      problema = sc.card.semne[0]?.text ?? sc.card.semafor_motiv;
    } else if (exclus) {
      problema = exclus.text;
    } else if (sc.card.semafor === "galben") {
      problema = sc.card.semafor_motiv;
    }

    naivCreatori.push({
      creator_id: c.id,
      handle: c.handle,
      nume_afisat: c.nume_afisat,
      urmaritori: c.urmaritori,
      platforma: c.platforma_principala,
      onorariu_eur: c.onorariu_eur,
      vizualizari: sc.vizualizari,
      scor: sc.card.scor,
      semafor: sc.card.semafor,
      problema,
      e_risc: eRisc,
      potrivire_public: potrivirePublic(brand, c),
    });

    naivTotal += c.onorariu_eur;
    naivVizBrute += sc.vizualizari;
    if (eRisc) {
      baniPeRisc += c.onorariu_eur;
      numarRisc += 1;
    } else {
      naivVizSigure += sc.vizualizari;
      naivPublic += sc.vizualizari * potrivirePublic(brand, c);
    }
  }

  const naivCpmSigur = cpm(naivTotal, naivVizSigure);
  naivPublic = Math.round(naivPublic);
  const naivCostPublic = cpm(naivTotal, naivPublic);
  const ovrlapCostPublic = cpm(ovrlapTotal, ovrlapPublic);
  const econPublic =
    naivCostPublic && ovrlapCostPublic
      ? Math.round(((naivCostPublic - ovrlapCostPublic) / naivCostPublic) * 100)
      : null;

  // 3. Delta (cinstit, pe vizualizări sigure și bani feriți de risc)
  const vizPlus = ovrlapViz - naivVizSigure;
  const procViz = naivVizSigure > 0 ? Math.round((vizPlus / naivVizSigure) * 100) : null;
  const econCpm =
    naivCpmSigur && ovrlapCpm && naivCpmSigur > 0 ? Math.round(((naivCpmSigur - ovrlapCpm) / naivCpmSigur) * 100) : null;

  return {
    buget_eur: bugetEur,
    naiv: {
      creatori: naivCreatori,
      total_eur: naivTotal,
      vizualizari_brute: naivVizBrute,
      vizualizari_sigure: naivVizSigure,
      cpm_sigur_eur: naivCpmSigur,
      scor_mediu: medie(naivCreatori.map((c) => c.scor)),
      bani_pe_risc_eur: baniPeRisc,
      numar_risc: numarRisc,
      vizualizari_public: naivPublic,
      cost_1000_public_eur: naivCostPublic,
    },
    ovrlap: {
      creatori: ovrlapCreatori,
      total_eur: ovrlapTotal,
      vizualizari_sigure: ovrlapViz,
      cpm_sigur_eur: ovrlapCpm,
      scor_mediu: medie(ovrlapCreatori.map((c) => c.scor)),
      include_micro: rez.combinatie.include_micro,
      vizualizari_public: ovrlapPublic,
      cost_1000_public_eur: ovrlapCostPublic,
    },
    delta: {
      vizualizari_sigure_in_plus: vizPlus,
      procent_vizualizari_sigure: procViz,
      economie_cpm_procent: econCpm,
      bani_feriti_de_risc_eur: baniPeRisc,
      buget_economisit_eur: Math.max(0, naivTotal - ovrlapTotal),
      vizualizari_public_in_plus: ovrlapPublic - naivPublic,
      economie_cost_public_procent: econPublic,
    },
  };
}

/** Precalculează toate pragurile sliderului pe server, ca interacțiunea pe landing să fie 0 ms. */
export function precalculeazaSimulari(
  brand: AmprentaBrand,
  creatori: CreatorMotor[],
  azi = AZI_IMPLICIT,
): Record<number, RezultatSimulare> {
  const harta: Record<number, RezultatSimulare> = {};
  for (let b = BUGET_MIN_EUR; b <= BUGET_MAX_EUR; b += BUGET_PAS_EUR) {
    harta[b] = simuleazaBuget(brand, creatori, b, azi);
  }
  return harta;
}
