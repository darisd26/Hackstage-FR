// Cache-ul perechilor din demo: conceptele sunt pre-generate (data/campanii-cache.ts), ca ecranul 6 să nu depindă
// de rețea pe scenă. Perechile din afara cache-ului merg live, cu AI.
import { CAMPANII_CACHE } from "@/data/campanii-cache";
import type { ConceptCampanie } from "@/lib/types";
import { genereazaConcept, type ClientCampanie } from "./genereaza";

export function conceptDinCache(brand_id: string, creator_id: string): ConceptCampanie | null {
  const g = CAMPANII_CACHE.find((c) => c.brand_id === brand_id && c.creator_id === creator_id);
  return g ? structuredClone({ ...g, generat_cu_ai: true, din_cache: true }) : null;
}

/** Întâi cache-ul (fără client); altfel AI live. Fără client și fără cache: returnează null (ruta răspunde 503). */
export async function obtineConcept(p: {
  brand_id: string;
  creator_id: string;
  client: ClientCampanie | null;
}): Promise<ConceptCampanie | null> {
  const cache = conceptDinCache(p.brand_id, p.creator_id);
  if (cache) return cache;
  if (!p.client) return null;
  return genereazaConcept({ brand_id: p.brand_id, creator_id: p.creator_id, client: p.client });
}
