// Formula de potrivire din anexe/03_scor.md, pasul 2: cele 5 componente, semaforul și scorul întreg din 100.
//   Scor = 100 × (0,30·A + 0,25·V + 0,20·P + 0,15·I + 0,10·B) × multiplicatorul de risc
// Funcție pură, fără AI și fără interfață. Filtrele dure (pasul 1) sunt în altă parte: aici ajung doar creatorii
// care au trecut de ele. Procentele sunt numere de la 0 la 100, ca în contract; componentele sunt între 0 și 1.

import type { AxaTon, CodAvertisment, CodSemn, GrupaVarsta, Semafor, Ton } from "@/lib/types";
import type { ReperNisa } from "./reper";
import { calculeazaSemne, type DateSemne, type RezultatSemne } from "./signals";

export const GRUPE_VARSTA: readonly GrupaVarsta[] = ["13-17", "18-24", "25-34", "35-44", "45+"];
export const AXE_TON: readonly AxaTon[] = ["umor", "seriozitate", "energie", "eleganta", "autenticitate", "controversa"];

export const PONDERI = { A: 0.3, V: 0.25, P: 0.2, I: 0.15, B: 0.1 } as const;
export const MULTIPLICATOR: Record<Semafor, number> = { verde: 1, galben: 0.9, rosu: 0.7 };

export interface Audienta {
  varsta: Record<GrupaVarsta, number>;
  gen: { B: number; F: number };
}

export interface IntrariBrand {
  public_tinta: Audienta;
  /** Valorile brandului, din lista fixă de 30. */
  valori: string[];
  ton: Ton;
  buget_eur: number;
}

export interface Campanie {
  vizualizari: number | null;
  la_timp: boolean;
}

export interface Clip {
  /** `null` = vizualizări ascunse; clipul nu intră în calcule. */
  vizualizari: number | null;
  sponsorizat: boolean;
  /** Procentul de comentarii „întrebări despre produs” (din P7), 0–100; contează doar la sponsorizate. */
  intrebari_produs: number | null;
}

export interface IntrariCreator {
  audienta: Audienta;
  /** Procentul din audiență aflat în orașele țintă ale brandului (vezi `procentInOraseTinta`). */
  procent_orase_tinta: number;
  valori: string[];
  ton: Ton;
  /** ER pe vizualizări, în procente; `null` dacă like-urile sunt ascunse. */
  er: number | null;
  vizualizari_medii: number | null;
  /** Onorariul pe formatul platformei principale a brandului (de exemplu clipul TikTok). */
  onorariu_eur: number;
  campanii: Campanie[];
  clipuri: Clip[];
  /** Datele pentru semnele s1–s6 (fără vizualizari_medii și er, luate de mai sus). */
  semne: Omit<DateSemne, "vizualizari_medii" | "er">;
  /** Câte subiecte sensibile „gri” are (care nu sunt pe liniile roșii ale brandului). */
  subiecte_gri: number;
  /** A lucrat cu un competitor al brandului în ultimele 3 luni? */
  competitor_recent: boolean;
}

export interface Componente {
  A: number;
  V: number;
  P: number;
  I: number;
  B: number;
}

export interface RezultatScor {
  /** Scorul afișat, întreg din 100. */
  scor: number;
  /** Scorul înainte de rotunjire, pentru teste și pentru sortarea la egalitate. */
  scor_exact: number;
  componente: Componente;
  semafor: Semafor;
  multiplicator: number;
  avertismente: CodAvertisment[];
  /** Semnele peste 0,3, cel mai puternic primul (ce se scrie pe card). */
  semne_afisate: { cod: CodSemn; valoare: number }[];
  /** Subcomponentele, pentru „de ce”-ul din șablon și pentru teste. */
  detalii: {
    varsta: number;
    gen: number;
    geografie: number;
    valori_comune: string[];
    valori_comune_raport: number;
    potrivire_ton: number;
    /** `null` când ER-ul e necunoscut. */
    implicare: number | null;
    istoric: number;
    credibilitate: number;
    S: number;
    S_necunoscut: boolean;
    G: number;
    onorariu_din_buget: number;
  };
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

function mediana(valori: number[]): number | null {
  if (valori.length === 0) return null;
  const s = [...valori].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** Suprapunerea histogramelor: suma minimelor pe fiecare categorie, ca fracție. */
export function suprapunere<K extends string>(a: Record<K, number>, b: Record<K, number>, chei: readonly K[]): number {
  let suma = 0;
  for (const k of chei) suma += Math.min(a[k] ?? 0, b[k] ?? 0);
  return clamp01(suma / 100);
}

/**
 * Cât din audiența creatorului e în orașele țintă (0–100). Fără orașe țintă, brandul vrea toată țara:
 * întoarce 100 (audiențele din demo sunt toate din România).
 */
export function procentInOraseTinta(orase: { oras: string; procent: number }[], tinta: string[]): number {
  if (tinta.length === 0) return 100;
  const set = new Set(tinta.map((o) => o.toLocaleLowerCase("ro")));
  return orase.filter((o) => set.has(o.oras.toLocaleLowerCase("ro"))).reduce((s, o) => s + o.procent, 0);
}

/** A · Audiența = 0,5·vârstă + 0,2·gen + 0,3·geografie; geografia = procentul din orașele țintă ÷ 50%, plafonat la 1. */
export function componentaA(brand: Audienta, creator: Audienta, procentOraseTinta: number) {
  const varsta = suprapunere(brand.varsta, creator.varsta, GRUPE_VARSTA);
  const gen = suprapunere(brand.gen, creator.gen, ["B", "F"] as const);
  const geografie = clamp01(procentOraseTinta / 50);
  return { A: 0.5 * varsta + 0.2 * gen + 0.3 * geografie, varsta, gen, geografie };
}

/** V · Valori și ton = 0,6·(valori comune ÷ valorile brandului) + 0,4·(1 − diferența medie pe cele 6 axe). */
export function componentaV(valoriBrand: string[], valoriCreator: string[], tonBrand: Ton, tonCreator: Ton) {
  const setCreator = new Set(valoriCreator);
  const valori_comune = valoriBrand.filter((v) => setCreator.has(v));
  const valori_comune_raport = valoriBrand.length ? valori_comune.length / valoriBrand.length : 0;
  const diferentaMedie = AXE_TON.reduce((s, ax) => s + Math.abs(tonBrand[ax] - tonCreator[ax]), 0) / AXE_TON.length;
  const potrivire_ton = clamp01(1 - diferentaMedie);
  return { V: 0.6 * valori_comune_raport + 0.4 * potrivire_ton, valori_comune, valori_comune_raport, potrivire_ton };
}

/**
 * Istoricul = 0,9·limitat(0, 1, (r − 0,3) ÷ 0,9) + 0,1·(livrate la timp ÷ toate),
 * r = media vizualizărilor din campanii ÷ vizualizările lui medii. Fără campanii: 0,5 (neutru).
 */
export function istoric(campanii: Campanie[], vizualizariMedii: number | null): number {
  if (campanii.length === 0) return 0.5;
  const laTimp = campanii.filter((c) => c.la_timp).length / campanii.length;
  const cuCifre = campanii.map((c) => c.vizualizari).filter((v): v is number => v !== null);
  if (cuCifre.length === 0 || !vizualizariMedii) return 0.9 * 0.5 + 0.1 * laTimp;
  const r = cuCifre.reduce((s, v) => s + v, 0) / cuCifre.length / vizualizariMedii;
  return 0.9 * clamp01((r - 0.3) / 0.9) + 0.1 * laTimp;
}

/**
 * Credibilitatea la reclame = 0,7·min(1, mediana sponsorizatelor ÷ mediana organicelor)
 *   + 0,3·min(1, întrebări despre produs la sponsorizate ÷ 15%); −0,2 dacă are peste 4 sponsorizate din 10.
 * Fără clipuri sponsorizate (cu cifre): 0,5 (neutru).
 */
export function credibilitate(clipuri: Clip[]): number {
  const sponsorizate = clipuri.filter((c) => c.sponsorizat);
  const vizSpons = sponsorizate.map((c) => c.vizualizari).filter((v): v is number => v !== null);
  const vizOrg = clipuri
    .filter((c) => !c.sponsorizat)
    .map((c) => c.vizualizari)
    .filter((v): v is number => v !== null);
  const medS = mediana(vizSpons);
  const medO = mediana(vizOrg);
  if (medS === null || medO === null || medO === 0) return 0.5;

  const intrebari = sponsorizate.map((c) => c.intrebari_produs).filter((v): v is number => v !== null);
  const procentIntrebari = intrebari.length ? intrebari.reduce((s, v) => s + v, 0) / intrebari.length : 0;

  let c = 0.7 * Math.min(1, medS / medO) + 0.3 * Math.min(1, procentIntrebari / 15);
  if (sponsorizate.length > 4) c -= 0.2;
  return clamp01(c);
}

/**
 * P · Performanța = 0,5·implicarea + 0,3·istoricul + 0,2·credibilitatea; implicarea = ER ÷ (2 × M), plafonată la 1.
 * Cu ER necunoscut (like-uri ascunse), implicarea lipsește și ponderile celorlalte două se reîmpart (0,3 și 0,2 din 0,5).
 */
export function componentaP(er: number | null, reper: ReperNisa, ist: number, cred: number) {
  const implicare = er === null ? null : clamp01(er / (2 * reper.M));
  const P = implicare === null ? (0.3 * ist + 0.2 * cred) / 0.5 : 0.5 * implicare + 0.3 * ist + 0.2 * cred;
  return { P, implicare };
}

/** I · Integritatea = 1 − 0,6·S − 0,4·G; G = 0 fără subiecte gri, 0,5 pentru unul, 1 pentru două sau mai multe. */
export function componentaI(S: number, subiecteGri: number) {
  const G = subiecteGri <= 0 ? 0 : subiecteGri === 1 ? 0.5 : 1;
  return { I: clamp01(1 - 0.6 * S - 0.4 * G), G };
}

/** B · Bugetul: onorariul sub 30% din buget → 1; între 30% și 100% scade liniar de la 1 la 0,3; peste buget → 0 (filtrul 5 îl exclude oricum). */
export function componentaB(onorariu: number, buget: number) {
  const raport = buget > 0 ? onorariu / buget : Infinity;
  let B: number;
  if (raport <= 0.3) B = 1;
  else if (raport <= 1) B = 1 - ((raport - 0.3) / 0.7) * 0.7;
  else B = 0;
  return { B, raport };
}

/**
 * Semaforul (multiplicatorul de risc), din anexe/03:
 * - roșu: I < 0,6 (× 0,7);
 * - galben: 0,6 ≤ I < 0,8, sau un avertisment (competitor recent, subiect gri, date incomplete),
 *   sau un singur semn foarte puternic (≥ 0,8) (× 0,9);
 * - verde: altfel (× 1,0).
 * Cifrele ascunse singure nu fac semaforul roșu: S prudent = 0,15 ține I peste 0,6 dacă nu are subiecte gri.
 */
export function semafor(I: number, semne: RezultatSemne, subiecteGri: number, competitorRecent: boolean) {
  const avertismente: CodAvertisment[] = [];
  if (competitorRecent) avertismente.push("competitor_recent");
  if (subiecteGri > 0) avertismente.push("subiect_gri");
  if (semne.necunoscut) avertismente.push("date_incomplete");
  if (Object.values(semne.semne).some((v) => v >= 0.8)) avertismente.push("semn_puternic");

  let culoare: Semafor;
  if (I < 0.6) culoare = "rosu";
  else if (I < 0.8 || avertismente.length > 0) culoare = "galben";
  else culoare = "verde";
  return { semafor: culoare, avertismente };
}

/** Scorul complet al unei perechi brand × creator. */
export function calculeazaScor(brand: IntrariBrand, creator: IntrariCreator, reper: ReperNisa): RezultatScor {
  const a = componentaA(brand.public_tinta, creator.audienta, creator.procent_orase_tinta);
  const v = componentaV(brand.valori, creator.valori, brand.ton, creator.ton);
  const ist = istoric(creator.campanii, creator.vizualizari_medii);
  const cred = credibilitate(creator.clipuri);
  const p = componentaP(creator.er, reper, ist, cred);
  const semne = calculeazaSemne(
    { ...creator.semne, vizualizari_medii: creator.vizualizari_medii, er: creator.er },
    reper,
  );
  const i = componentaI(semne.S, creator.subiecte_gri);
  const b = componentaB(creator.onorariu_eur, brand.buget_eur);
  const sem = semafor(i.I, semne, creator.subiecte_gri, creator.competitor_recent);

  const componente: Componente = { A: a.A, V: v.V, P: p.P, I: i.I, B: b.B };
  const ponderat =
    PONDERI.A * componente.A +
    PONDERI.V * componente.V +
    PONDERI.P * componente.P +
    PONDERI.I * componente.I +
    PONDERI.B * componente.B;
  const multiplicator = MULTIPLICATOR[sem.semafor];
  const scor_exact = 100 * ponderat * multiplicator;

  const semne_afisate = (Object.entries(semne.semne) as [CodSemn, number][])
    .filter(([, val]) => val > 0.3)
    .sort((x, y) => y[1] - x[1])
    .map(([cod, valoare]) => ({ cod, valoare }));

  return {
    scor: Math.round(scor_exact),
    scor_exact,
    componente,
    semafor: sem.semafor,
    multiplicator,
    avertismente: sem.avertismente,
    semne_afisate,
    detalii: {
      varsta: a.varsta,
      gen: a.gen,
      geografie: a.geografie,
      valori_comune: v.valori_comune,
      valori_comune_raport: v.valori_comune_raport,
      potrivire_ton: v.potrivire_ton,
      implicare: p.implicare,
      istoric: ist,
      credibilitate: cred,
      S: semne.S,
      S_necunoscut: semne.necunoscut,
      G: i.G,
      onorariu_din_buget: b.raport,
    },
  };
}
