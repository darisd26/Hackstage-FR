import { describe, expect, it } from "vitest";
import { brandDupaId } from "@/data/branduri";
import type { EvenimentProgres } from "@/lib/types";
import { brandAreCache, ruleazaJobBrandDinCache } from "./cache";

describe("jobul de brand din cache", () => {
  it("doar brandurile complet fixate (brand-03) au cache", () => {
    expect(brandAreCache(brandDupaId("brand-03"))).toBe(true);
    expect(brandAreCache(brandDupaId("brand-01"))).toBe(false);
    expect(brandAreCache(undefined)).toBe(false);
  });

  it("emite cei 5 pași pe rând și întoarce amprenta + potrivirea pentru Ecou Fest", async () => {
    const brand = brandDupaId("brand-03")!;
    const ev: EvenimentProgres[] = [];
    const r = await ruleazaJobBrandDinCache({ brand, intarziereMs: 0, emite: (e) => ev.push(e) });

    expect(r.stare_job).toBe("gata");
    expect(r.amprenta?.id).toBe("brand-03");
    expect(r.amprenta?.generat_cu_ai).toBe(false);
    expect(r.amprenta?.din_cache).toBe(true);
    expect(r.potrivire?.top).toHaveLength(5);

    const gata = ev.filter((e) => e.stare_pas === "gata");
    expect(gata.map((e) => e.pas)).toEqual(["citire_site", "public", "valori", "linii_rosii", "potrivire"]);
    expect(ev.at(-1)?.stare_job).toBe("gata");
  });
});
