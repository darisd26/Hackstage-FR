// Tipurile din anexe/18_contract.md. Nu se schimbă fără acordul lui Daris și Andrei.

// ---------- Liste fixe (anexe/03_scor.md) ----------

/** Lista fixă de 30 de valori. AI-ul alege valori doar din aici. */
export const VALORI = [
  "umor",
  "energie",
  "sport",
  "sănătate",
  "studenție",
  "preț accesibil",
  "premium",
  "local / românesc",
  "familie",
  "sustenabilitate",
  "tehnologie",
  "gaming",
  "muzică",
  "petrecere și festival",
  "modă",
  "frumusețe",
  "mâncare",
  "gătit acasă",
  "călătorii",
  "educație",
  "carieră și bani",
  "autenticitate",
  "creativitate",
  "aventură",
  "comunitate",
  "rebel",
  "eleganță",
  "minimalism",
  "siguranță",
  "inovație",
] as const;

/** Lista fixă de subiecte sensibile (liniile roșii ale brandului și subiectele găsite la creator). */
export const SUBIECTE_SENSIBILE = [
  "alcool",
  "pariuri",
  "politică",
  "limbaj vulgar",
  "tutun și vape",
  "sport extrem",
  "diete extreme",
  "religie",
  "altele",
] as const;

export type Valoare = (typeof VALORI)[number];
export type SubiectSensibil = (typeof SUBIECTE_SENSIBILE)[number];

// ---------- Uniuni de string-uri ----------

export type Semafor = "verde" | "galben" | "rosu";
export type Incredere = "ridicata" | "medie" | "scazuta";
export type MotivExclus =
  | "platforma"
  | "linie_rosie"
  | "linia_lui_rosie"
  | "exclusivitate"
  | "buget"
  | "geografie";
export type CodAvertisment = "competitor_recent" | "subiect_gri" | "date_incomplete" | "semn_puternic";
export type CodSemn = "s1" | "s2" | "s3" | "s4" | "s5" | "s6";
export type GrupaVarsta = "13-17" | "18-24" | "25-34" | "35-44" | "45+";
export type AxaTon = "umor" | "seriozitate" | "energie" | "eleganta" | "autenticitate" | "controversa";
export type SursaCampo = "site" | "brief" | "detalii" | "ambele";
export type Motivator = "distractie" | "apartenenta" | "economie" | "statut" | "curiozitate" | "siguranta";
export type EroareCitire = "nu_se_poate_citi" | null;

// ---------- Forme comune ----------

export type Ton = Record<AxaTon, number>;
export type DistributieVarsta = Record<GrupaVarsta, number>;

// ---------- CitireSite (P1a) ----------

export interface CitireSite {
  url: string;
  pagini_citite: number;
  caractere: number;
  ce_vinde: string;
  produs: string;
  pret: string;
  public_probabil: string;
  orase: string[];
  valori: Valoare[];
  ton_texte: string;
  competitori_mentionati: string[];
  citate: string[];
  eroare: EroareCitire;
  generat_cu_ai: boolean;
  din_cache?: boolean;
}

// ---------- AmprentaBrand (P1) ----------

export interface AmprentaBrand {
  id: string;
  nume: string;
  industrie: string;
  produs: string;
  public_tinta: {
    varsta: DistributieVarsta;
    gen: Record<"B" | "F", number>;
    orase: string[];
  };
  valori: Valoare[];
  ton: Ton;
  linii_rosii: SubiectSensibil[];
  linii_rosii_altele: string[];
  competitori: string[];
  platforme: string[];
  platforma_principala: string;
  buget_eur: number;
  obiectiv: string;
  cati_creatori: { min: number; max: number };
  perioada: string;
  rezumat: string;
  surse: Record<"valori" | "ton" | "public_tinta" | "buget_eur", SursaCampo>;
  presupuneri: string[];
  generat_cu_ai: boolean;
  din_cache?: boolean;
}

// ---------- RezultatPotrivire (ecranul 4) ----------

export interface Semn {
  cod: CodSemn;
  valoare: number;
  text: string;
}

export interface Avertisment {
  cod: CodAvertisment;
  text: string;
}

export interface Predictie {
  /** null = vizualizări ascunse */
  vizualizari: number | null;
  min: number | null;
  max: number | null;
  interval_procent: number;
}

export interface CeiiMerge {
  format: string;
  multiplicator: number;
  sfat: string;
}

export interface PotrivireCreator {
  creator_id: string;
  handle: string;
  nume_afisat: string;
  initiale: string;
  nisa: string;
  platforma: string;
  urmaritori: number;
  /** null = like-uri ascunse */
  er: number | null;
  date_verificate: boolean;
  scor: number;
  componente: { A: number; V: number; P: number; I: number; B: number };
  semafor: Semafor;
  semafor_motiv: string;
  incredere: Incredere;
  predictie: Predictie;
  onorariu_eur: number;
  /** null = vizualizări ascunse */
  cost_pe_vizualizare_eur: number | null;
  cost_la_1000_eur: number | null;
  valori_comune: Valoare[];
  /** null = nu există date despre formate */
  ce_ii_merge: CeiiMerge | null;
  de_ce: string;
  atentie: string | null;
  semne: Semn[];
  avertismente: Avertisment[];
}

export interface CreatorExclus {
  creator_id: string;
  handle: string;
  motiv: MotivExclus;
  text: string;
  dovada: string;
}

export interface Combinatie {
  creatori: string[];
  total_eur: number;
  vizualizari_estimate: number;
  include_micro: boolean;
}

export interface RezultatPotrivire {
  brand_id: string;
  creatori_analizati: number;
  top: PotrivireCreator[];
  exclusi: CreatorExclus[];
  combinatie: Combinatie;
  buget_mesaj: string;
  din_cache?: boolean;
}

// ---------- DetaliuCreator (ecranul 5) ----------

export interface DetaliuCreator {
  creator: {
    id: string;
    handle: string;
    bio: string;
    oras: string;
    agentie: string;
    platforme: Record<string, number | null>;
    conturi_conectate: Record<string, boolean>;
  };
  potrivire: PotrivireCreator;
  radar: {
    axe: AxaTon[];
    brand: number[];
    creator: number[];
  };
  audienta: {
    varsta: { creator: DistributieVarsta; tinta: DistributieVarsta };
    gen: { creator: Record<"B" | "F", number>; tinta: Record<"B" | "F", number> };
    orase: { oras: string; procent: number; in_tinta: boolean }[];
    motivatori: Record<Motivator, number>;
  };
  fisa: { categorie: number; nume: string; nota: number; motiv: string }[];
  integritate: {
    S: number;
    semne: Semn[];
    urmaritori_lunari: number[];
  };
  ce_ii_merge: { format: string; clipuri: number; multiplicator: number }[];
  campanii: {
    brand: string;
    data: string;
    vizualizari: number;
    fata_de_media_lui: number;
    la_timp: boolean;
  }[];
  clipuri: {
    id: string;
    data: string;
    format: string;
    vizualizari: number;
    performanta: number;
    sponsorizat: string | null;
    descriere: string;
    hook: { tip: string; nota: number };
  }[];
}

// ---------- FisaPatron (P8, ecranul 3) ----------

export interface AfirmatieRiscanta {
  citat: string;
  de_ce: string;
}

export interface CategorieFisa {
  cheie: string;
  nume: string;
  nota: number;
  motiv: string;
  sursa: SursaCampo;
  sfat: string | null;
  afirmatii?: AfirmatieRiscanta[];
}

export interface FisaPatron {
  categorii: CategorieFisa[];
  rezumat_pentru_patron: string;
  generat_cu_ai: boolean;
  din_cache?: boolean;
}

// ---------- ConceptCampanie (P4, ecranul 6) ----------

export interface ConceptCampanie {
  brand_id: string;
  creator_id: string;
  concepte: {
    titlu: string;
    format: string;
    hook_2_secunde: string;
    scenariu_4_cadre: string[];
    cta: string;
    hashtaguri: string[];
    sunet: string;
    de_ce_merge: string;
  }[];
  cand_sa_posteze: string;
  kpi: string[];
  generat_cu_ai: boolean;
  din_cache?: boolean;
}

// ---------- Cererile rutelor (tabelul „Rutele”) ----------

/** GET /api/exemple: exemplele rapide de pe ecranul 1. */
export interface ExempluRapid {
  id: string;
  nume: string;
  site: string;
  produs: string;
  detalii: string;
  brief: string;
}

/** POST /api/site */
export interface CerereSite {
  url: string;
}

/** POST /api/fingerprint */
export interface CerereFingerprint {
  citire_site: CitireSite | null;
  detalii: string;
  produs: string;
  brief: string;
}

/** POST /api/fisa */
export interface CerereFisa {
  amprenta: AmprentaBrand;
  citire_site: CitireSite | null;
  detalii: string;
  produs: string;
  brief: string;
}

/** POST /api/match */
export interface CerereMatch {
  amprenta: AmprentaBrand;
}

/** GET /api/creator/:id?brand=:id */
export interface ParametriDetaliuCreator {
  id: string;
  brand: string;
}

/** POST /api/campaign */
export interface CerereCampaign {
  brand_id: string;
  creator_id: string;
}

// ============================================================
// ADĂUGIRI PROPUSE (contractul nu le are încă)
// Adăugate în această secțiune; nimic din contractul de mai sus nu e redenumit.
// ============================================================

// PROPUNERE pentru SYNC 1, de confirmat cu Daris
// Creator c31–c35 înainte de analiză: fără scor, fără semafor.
export interface ProfilLiveNeanalizat {
  creator_id: string;
  handle: string;
  nume_afisat: string;
  initiale: string;
  nisa: string;
  platforma: string;
  urmaritori: number;
}

// PROPUNERE pentru SYNC 1, de confirmat cu Daris
// Adaugă la RezultatPotrivire (declarare fuzionată, aceeași interfață).
export interface RezultatPotrivire {
  // PROPUNERE pentru SYNC 1, de confirmat cu Daris
  // Creatorii 🔴 care trec de filtre (secțiunea „Semnalați 🔴” de sub top 5).
  semnalati?: PotrivireCreator[];
  // PROPUNERE pentru SYNC 1, de confirmat cu Daris
  // c31–c35 înainte de analiză, fără scor.
  profiluri_live?: ProfilLiveNeanalizat[];
}

// PROPUNERE pentru SYNC 1, de confirmat cu Daris
export type StareJob = "in_coada" | "in_lucru" | "gata" | "esuat";

// PROPUNERE pentru SYNC 1, de confirmat cu Daris
export type StarePas = "asteapta" | "in_lucru" | "gata" | "reincerc" | "esuat";

// PROPUNERE pentru SYNC 1, de confirmat cu Daris
// Eveniment SSE de progres (jobul de brand și analiza unui creator).
export interface EvenimentProgres {
  job_id: string;
  tip_job: "brand" | "analiza_creator";
  pas: string; // cheia pasului, ex. "citire_site"
  eticheta: string; // textul de pe ecran, ex. „Citesc site-ul”
  index: number; // 1..total
  total: number;
  stare_pas: StarePas;
  stare_job: StareJob;
  mesaj: string | null; // ce a găsit, ex. „Public: 18–24 de ani, Timișoara”
  model: string | null; // modelul AI folosit la pas, sau null dacă pasul e cod
  timestamp: string; // ISO 8601
}
