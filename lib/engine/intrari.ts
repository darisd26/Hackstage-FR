// Ce primește motorul de potrivire despre un creator: câmpurile din anexe/02 („Creator: ce câmpuri are”)
// plus amprenta făcută de AI o singură dată (P7). E interfața dintre datele lui Daris (data/creatori) și motor:
// la integrare, datele lui se mapează pe tipul ăsta, iar motorul nu se schimbă.
//
// Convenții ca în anexe/18: procente 0–100, bani în euro întregi, null = necunoscut (niciodată 0 în loc de necunoscut).

import type { DistributieVarsta, Motivator, SubiectSensibil, Ton, Valoare } from "@/lib/types";
import type { Nisa } from "./reper";

export interface CampanieAnterioara {
  brand: string;
  industrie: string;
  /** luna campaniei, „AAAA-LL” */
  data: string;
  /** null = vizualizări necunoscute */
  vizualizari: number | null;
  la_timp: boolean;
}

export interface ClipCreator {
  id: string;
  /** „AAAA-LL-ZZ” */
  data: string;
  /** ex. „vlog din culise”, „schiță”, „tutorial” */
  format: string;
  /** null = vizualizări ascunse */
  vizualizari: number | null;
  /** numele brandului, dacă e sponsorizat; altfel null */
  sponsorizat: string | null;
  /** % din comentarii care sunt întrebări despre produs (doar la sponsorizate); null = necunoscut */
  intrebari_produs: number | null;
  descriere: string;
}

/** Un subiect sensibil găsit de AI în clipurile creatorului, cu citatul ca dovadă. */
export interface SubiectGasit {
  subiect: SubiectSensibil;
  citat: string;
}

/** Amprenta creatorului (P7). null pe CreatorMotor = profil live încă neanalizat (c31–c35 înainte de analiză). */
export interface AmprentaCreator {
  /** 5–8 valori, doar din lista fixă de 30 */
  valori: Valoare[];
  ton: Ton;
  subiecte: SubiectGasit[];
  rezumat: string;
}

export interface CreatorMotor {
  id: string;
  handle: string;
  nume_afisat: string;
  initiale: string;
  /** reperul folosit în formulă (c33–c35 folosesc „comedie”, vezi anexe/26) */
  nisa: Nisa;
  /** nișa afișată pe card, ex. „muzică / lifestyle” */
  nisa_afisata: string;
  oras: string;
  /** urmăritori pe fiecare platformă, cheile cu litere mici: „tiktok”, „instagram”, „youtube” */
  platforme: Record<string, number>;
  platforma_principala: string;
  /** urmăritorii pe platforma principală */
  urmaritori: number;
  /** null = vizualizări ascunse */
  vizualizari_medii: number | null;
  /** ER în procente; null = like-uri ascunse */
  er: number | null;
  /** (salvări + distribuiri) ÷ like-uri, în procente; null = necunoscut */
  q: number | null;
  /** % comentarii generice; null = necunoscut */
  comentarii_generice: number | null;
  audienta: {
    varsta: DistributieVarsta;
    gen: { B: number; F: number };
    /** orașele cu procentul lor din audiență (nu trebuie să însumeze 100) */
    orase: { oras: string; procent: number }[];
  };
  /** 12 valori, cea mai veche prima */
  urmaritori_lunari: number[];
  /** câte o valoare pe lună (aliniat cu urmaritori_lunari); null = luna e mai veche decât clipurile, nu se poate verifica */
  viral_pe_luna: (boolean | null)[];
  onorariu_eur: number;
  campanii: CampanieAnterioara[];
  clipuri: ClipCreator[];
  /** industriile în care are exclusivitate activă, ex. ["băuturi"] */
  exclusivitati: string[];
  /** liniile roșii ale creatorului (industrii sau produse la care nu face reclamă) */
  linii_rosii_proprii: string[];
  /** true pentru c31–c35 (profilurile analizate live) */
  live: boolean;
  amprenta: AmprentaCreator | null;

  // Câmpuri OPȚIONALE din raportul AI al creatorului (P7), încă absente din fixture. Le folosește doar panoul de
  // detaliu (lib/engine/detaliu.ts); scorul nu depinde de ele. Lipsă = secțiunea respectivă se ascunde.
  /** biografia scurtă a creatorului */
  bio?: string;
  /** agenția care îl reprezintă */
  agentie?: string;
  /** ce îl mișcă pe public, 0–1 pe fiecare motivator */
  motivatori?: Record<Motivator, number>;
  /** fișa pe categorii (nota și motivul fiecăreia) */
  fisa?: { categorie: number; nume: string; nota: number; motiv: string }[];
  /** tipul și nota hook-ului, pe id-ul clipului */
  hook_pe_clip?: Record<string, { tip: string; nota: number }>;
}

export interface OptiuniPotrivire {
  /** data de referință pentru „competitor în ultimele 3 luni”, „AAAA-LL-ZZ”. Implicit ziua demo-ului, 2026-12-12. */
  azi?: string;
}
