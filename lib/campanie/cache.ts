// Cache-ul perechilor din demo: conceptele sunt pre-generate (data/campanii-cache.ts), ca ecranul 6 să nu depindă
// de rețea pe scenă. Perechile din afara cache-ului merg live, cu AI.
import { brandDupaId } from "@/data/branduri";
import { CAMPANII_CACHE } from "@/data/campanii-cache";
import type { ConceptCampanie } from "@/lib/types";
import type { BrandFix } from "@/data/branduri";
import { genereazaConcept, type ClientCampanie } from "./genereaza";

export function conceptDinCache(brand_id: string, creator_id: string, retea?: string): ConceptCampanie | null {
  // Conceptele din cache sunt scrise pentru rețeaua principală a brandului; pe altă rețea se generează live.
  const principala = brandDupaId(brand_id)?.platforma_principala;
  if (retea && principala && retea !== principala) return null;
  const g = CAMPANII_CACHE.find((c) => c.brand_id === brand_id && c.creator_id === creator_id);
  return g ? structuredClone({ ...g, generat_cu_ai: true, din_cache: true }) : null;
}

/** Întâi cache-ul (fără client); altfel AI live. Fără client și fără cache: returnează null (ruta răspunde 503). */
export async function obtineConcept(p: {
  brand_id: string;
  creator_id: string;
  retea?: string;
  client: ClientCampanie | null;
  /** brand din afara demo-ului (din amprenta lui): fără cache, direct AI */
  brand?: BrandFix;
}): Promise<ConceptCampanie | null> {
  const cache = p.brand ? null : conceptDinCache(p.brand_id, p.creator_id, p.retea);
  if (cache) return cache;
  if (!p.client) return null;
  return genereazaConcept({ brand_id: p.brand_id, creator_id: p.creator_id, retea: p.retea, client: p.client, brand: p.brand });
}
