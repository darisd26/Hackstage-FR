// Jobul de brand „din cache” pentru brandurile complet fixate în data/branduri.ts (azi: brand-03 · Ecou Fest).
// De ce: PLAN_FINAL regula 5 și anexe/05 („amprenta apare în câteva secunde, din cache, cu pașii bifați pe ecran”;
// „duminică nu tastăm nimic live”). Valorile, publicul și tonul sunt fixe (anexe/25), deci rezultatul e identic
// cu cel live, doar că nu depinde de rețea sau de cheia API. Pașii se emit pe rând, ca pe ecran să se vadă bifarea.
import type { BrandFix } from "@/data/branduri";
import { potrivire } from "@/lib/engine/potrivire";
import { CREATORI } from "@/lib/engine/sursa-creatori";
import type { EvenimentProgres, StareJob, StarePas } from "@/lib/types";
import { construiesteAmprenta, PASI, type RezultatJob } from "./job";

/** Brandul are tot ce trebuie ca amprenta să nu depindă de AI (valori, public, ton fixe). */
export function brandAreCache(b: BrandFix | undefined): b is BrandFix {
  return Boolean(b && b.valori_fixe && b.public_fix && b.ton_fix);
}

export interface OptiuniJobCache {
  brand: BrandFix;
  emite: (e: EvenimentProgres) => void;
  /** Cât stă un pas „în lucru” (ms), ca bifarea să se vadă. 0 în teste. */
  intarziereMs?: number;
}

const asteapta = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

export async function ruleazaJobBrandDinCache(opt: OptiuniJobCache): Promise<RezultatJob> {
  const { brand } = opt;
  const ms = opt.intarziereMs ?? 550;
  const total = PASI.length;
  const jobId = `job-${brand.id}-cache`;

  const emite = (i: number, stare_pas: StarePas, mesaj: string | null, stare_job: StareJob = "in_lucru") =>
    opt.emite({
      job_id: jobId,
      tip_job: "brand",
      pas: PASI[i].cheie,
      eticheta: PASI[i].eticheta,
      index: i + 1,
      total,
      stare_pas,
      stare_job,
      mesaj,
      model: null,
      timestamp: new Date().toISOString(),
    });

  const amprenta = {
    ...construiesteAmprenta({
      brand,
      urlSite: `/site/${brand.id}`,
      citire: null,
      citireAi: null,
      publicAi: null,
      valoriAi: null,
      liniiAi: null,
    }),
    // Nimic din amprenta asta nu e scris de AI: vine din datele fixe ale brandului (anexe/25).
    generat_cu_ai: false,
    din_cache: true,
  };

  const pf = brand.public_fix!;
  const mesaje = [
    `${brand.nume}: ${brand.produs_promovat}`,
    `Public: ${[pf.varsta_text ?? "", ...pf.orase].filter(Boolean).join(", ")}`,
    `Valori: ${amprenta.valori.join(", ")}`,
    `Linii roșii: ${amprenta.linii_rosii.length ? amprenta.linii_rosii.join(", ") : "niciuna"}`,
  ];

  for (let i = 0; i < mesaje.length; i++) {
    emite(i, "in_lucru", null);
    await asteapta(ms);
    emite(i, "gata", mesaje[i]);
  }

  emite(4, "in_lucru", null);
  await asteapta(ms);
  const rezultat = potrivire(amprenta, CREATORI);
  emite(4, "gata", `${rezultat.creatori_analizati} de creatori verificați, ${rezultat.top.length} în top`, "gata");

  return { amprenta, potrivire: rezultat, citire_site: null, stare_job: "gata" };
}
