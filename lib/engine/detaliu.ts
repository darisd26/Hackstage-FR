// Detaliul unui creator (ecranul 5): tot ce arată panoul, calculat local din amprenta brandului și datele creatorului.
// Fără AI, fără rețea. Cifrele vin din date și din formulă; ce lipsește rămâne gol (niciodată inventat).

import type { AmprentaBrand, DetaliuCreator, Motivator } from "@/lib/types";
import { AZI_IMPLICIT } from "./adaptor";
import { reguliColaborare, type RegulaColaborare } from "./colaborare";
import type { ClipCreator, CreatorMotor, OptiuniPotrivire } from "./intrari";
import { scoreaza } from "./potrivire";
import { REPERE } from "./reper";
import { AXE_TON } from "./score";

const MOTIVATORI: readonly Motivator[] = ["distractie", "apartenenta", "economie", "statut", "curiozitate", "siguranta"];

const rotunjeste = (x: number, zecimale: number) => Math.round(x * 10 ** zecimale) / 10 ** zecimale;

/** „Ce îi merge” pe formate: media vizualizărilor formatului ÷ media tuturor clipurilor cu cifre (ca în `ceIiMerge`). */
function formate(clipuri: ClipCreator[]): DetaliuCreator["ce_ii_merge"] {
  const cuCifre = clipuri.filter((k): k is ClipCreator & { vizualizari: number } => k.vizualizari !== null);
  if (cuCifre.length === 0) return [];
  const medie = cuCifre.reduce((s, k) => s + k.vizualizari, 0) / cuCifre.length;
  if (medie <= 0) return [];
  const grupe = new Map<string, number[]>();
  for (const k of cuCifre) grupe.set(k.format, [...(grupe.get(k.format) ?? []), k.vizualizari]);
  return [...grupe.entries()]
    .map(([format, viz]) => ({
      format,
      clipuri: viz.length,
      multiplicator: rotunjeste(viz.reduce((s, v) => s + v, 0) / viz.length / medie, 1),
    }))
    .sort((a, b) => b.multiplicator - a.multiplicator || a.format.localeCompare(b.format, "ro"));
}

/**
 * Detaliul creatorului pentru un brand. `null` = profil live încă neanalizat (fără amprentă, deci fără scor).
 * `toti` e lista din care se calculează cardul (top / semnalați); dacă creatorul nu apare acolo
 * (exclus de filtre sau după locul 5), cardul se scorează separat, cu aceeași formulă.
 *
 * Convenție pentru cifre necunoscute (tipul din contract cere număr): vizualizări ascunse = 0 și multiplicator 0;
 * panoul tratează 0 ca „necunoscut”.
 */
export function detaliuCreator(
  brand: AmprentaBrand,
  creator: CreatorMotor,
  toti: CreatorMotor[],
  optiuni: OptiuniPotrivire = {},
): DetaliuCreator | null {
  if (creator.amprenta === null) return null;
  const azi = optiuni.azi ?? AZI_IMPLICIT;

  // același card ca în top 5 (aceeași funcție), și pentru un creator exclus sau aflat după locul 5
  void toti;
  const { card, rezultat: scor } = scoreaza(brand, creator, azi);

  // radar: tonul brandului vs. al creatorului, aceleași 6 axe, aceeași ordine
  const radar = {
    axe: [...AXE_TON],
    brand: AXE_TON.map((a) => brand.ton[a]),
    creator: AXE_TON.map((a) => creator.amprenta!.ton[a]),
  };

  // audiența
  const tinta = new Set(brand.public_tinta.orase.map((o) => o.toLocaleLowerCase("ro")));
  const motivatori = Object.fromEntries(MOTIVATORI.map((m) => [m, creator.motivatori?.[m] ?? 0])) as Record<Motivator, number>;

  const media = creator.vizualizari_medii;
  const fataDeMedie = (v: number | null) => (v !== null && media !== null && media > 0 ? rotunjeste(v / media, 2) : 0);

  return {
    creator: {
      id: creator.id,
      handle: creator.handle,
      bio: creator.bio ?? "",
      oras: creator.oras,
      agentie: creator.agentie ?? "",
      platforme: Object.fromEntries(Object.entries(creator.platforme).map(([p, n]) => [p, n])),
      // PRESUPUNERE: conturile sunt „conectate” (date verificate) la fel ca `date_verificate` de pe card.
      conturi_conectate: Object.fromEntries(Object.keys(creator.platforme).map((p) => [p, card.date_verificate])),
    },
    potrivire: card,
    radar,
    audienta: {
      varsta: { creator: creator.audienta.varsta, tinta: brand.public_tinta.varsta },
      gen: { creator: creator.audienta.gen, tinta: brand.public_tinta.gen },
      orase: creator.audienta.orase.map((o) => ({
        oras: o.oras,
        procent: o.procent,
        in_tinta: tinta.has(o.oras.toLocaleLowerCase("ro")),
      })),
      motivatori,
    },
    fisa: creator.fisa ?? [],
    integritate: {
      S: rotunjeste(scor.detalii.S, 3),
      semne: card.semne,
      urmaritori_lunari: [...creator.urmaritori_lunari],
    },
    ce_ii_merge: formate(creator.clipuri),
    campanii: creator.campanii.map((k) => ({
      brand: k.brand,
      data: k.data,
      vizualizari: k.vizualizari ?? 0,
      fata_de_media_lui: fataDeMedie(k.vizualizari),
      la_timp: k.la_timp,
    })),
    clipuri: [...creator.clipuri]
      .sort((a, b) => b.data.localeCompare(a.data))
      .map((k) => ({
        id: k.id,
        data: k.data,
        format: k.format,
        vizualizari: k.vizualizari ?? 0,
        performanta: fataDeMedie(k.vizualizari),
        sponsorizat: k.sponsorizat,
        descriere: k.descriere,
        hook: creator.hook_pe_clip?.[k.id] ?? { tip: "necunoscut", nota: 0 },
      })),
  };
}

// ---------- Date în plus pentru panou (câmpul `extra`, în afara contractului) ----------

/** Ce adaugă panoul peste `DetaliuCreator`; tipul din contract rămâne neschimbat, datele în plus stau în `extra`. */
export interface ExtraDetaliu {
  /** brandul pentru care s-a calculat detaliul (numele apare pe semnătură și pe cardul de distribuit) */
  brand: { id: string; nume: string };
  /** regulile din „Cum colaborați”, calculate local */
  colaborare: RegulaColaborare[];
  /** prețul mediu la 1.000 de vizualizări al nișei creatorului (REPERE), în € */
  cpm_nisa: number | null;
}

export type DetaliuCuExtra = DetaliuCreator & { extra: ExtraDetaliu };

/** `detaliuCreator` + `extra`. Îl folosește ruta GET /api/creator/:id. */
export function detaliuCuExtra(
  brand: AmprentaBrand,
  creator: CreatorMotor,
  toti: CreatorMotor[],
  optiuni: OptiuniPotrivire = {},
): DetaliuCuExtra | null {
  const d = detaliuCreator(brand, creator, toti, optiuni);
  if (!d) return null;
  return {
    ...d,
    extra: {
      brand: { id: brand.id, nume: brand.nume },
      colaborare: reguliColaborare(brand, creator, d.potrivire),
      cpm_nisa: REPERE[creator.nisa]?.CPM ?? null,
    },
  };
}
