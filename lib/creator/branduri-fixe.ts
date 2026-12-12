// Amprentele fixe ale celor 8 branduri fictive (anexe/25), fără AI: brand-03 din fixture, restul din data/branduri.ts.
// Le folosesc ruta GET /api/creator/:id și ecranul creatorului (/creator), ca scorul să fie același peste tot.
import { BRANDURI, brandDupaId } from "@/data/branduri";
import { construiesteAmprenta } from "@/lib/brand-job/job";
import { ECOU_FEST } from "@/lib/engine/fixtures/brand-03";
import type { AmprentaBrand } from "@/lib/types";

export function amprentaFixa(id: string): AmprentaBrand | null {
  if (id === ECOU_FEST.id) return ECOU_FEST;
  const fix = brandDupaId(id);
  if (!fix) return null;
  return construiesteAmprenta({
    brand: fix,
    urlSite: "",
    citire: null,
    citireAi: null,
    publicAi: null,
    valoriAi: null,
    liniiAi: null,
  });
}

/** Cele 8 branduri, în ordinea din data/branduri.ts, cu industria pentru afișare. */
export function branduriFixe(): { amprenta: AmprentaBrand; industrie: string }[] {
  const lista: { amprenta: AmprentaBrand; industrie: string }[] = [];
  for (const b of BRANDURI) {
    const amprenta = amprentaFixa(b.id);
    if (amprenta) lista.push({ amprenta, industrie: b.industrie });
  }
  return lista;
}
