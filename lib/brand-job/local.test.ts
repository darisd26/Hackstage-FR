import { describe, expect, it } from "vitest";
import type { EvenimentProgres } from "@/lib/types";
import { ruleazaJobBrandLocal } from "./local";

const ORIGIN = "http://localhost:3000";

describe("analiza locală pentru orice site și detalii de business", () => {
  it("analizează un site extern + detalii + brief și extrage bugetul, orașele, valorile și liniile roșii", async () => {
    const ev: EvenimentProgres[] = [];
    const fetchMock = (async () =>
      new Response("<html><head><title>Atelier Ceramică Sibiu</title></head><body><main>Căni artizanale făcute local în Sibiu, design minimalist.</main></body></html>")) as unknown as typeof fetch;

    const r = await ruleazaJobBrandLocal({
      intrare: {
        url: "https://atelier-sibiu.ro",
        produs: "Set căni ceramică",
        detalii: "Atelier local din Sibiu, producție mică, design minimalist",
        brief: "Vrem clienți din Sibiu și Cluj pe Instagram, buget 3.500 €, fără pariuri și fără politică.",
      },
      origin: ORIGIN,
      fetch: fetchMock,
      intarziereMs: 0,
      emite: (e) => ev.push(e),
    });

    expect(r.stare_job).toBe("gata");
    expect(r.amprenta).not.toBeNull();
    expect(r.amprenta!.buget_eur).toBe(3500);
    expect(r.amprenta!.platforma_principala).toBe("instagram");
    expect(r.amprenta!.public_tinta.orase).toEqual(expect.arrayContaining(["Cluj", "Sibiu"]));
    expect(r.amprenta!.linii_rosii).toEqual(expect.arrayContaining(["pariuri", "politică"]));
    expect(ev.at(-1)?.stare_job).toBe("gata");
  });

  it("funcționează și când site-ul nu poate fi accesat, folosind detaliile introduse", async () => {
    const ev: EvenimentProgres[] = [];
    const fetchEsuat = (async () => new Response("Forbidden", { status: 403 })) as unknown as typeof fetch;

    const r = await ruleazaJobBrandLocal({
      intrare: {
        url: "https://site-blocat.ro",
        produs: "Consultanță B2B",
        detalii: "Firmă de software industrial din Arad",
        brief: "Buget 50 €, oraș Arad, platformă YouTube.",
      },
      origin: ORIGIN,
      fetch: fetchEsuat,
      intarziereMs: 0,
      emite: (e) => ev.push(e),
    });

    // Chiar dacă 0 creatori se potrivesc (buget 50 € + Arad), analiza brandului se termină „gata”.
    expect(r.stare_job).toBe("gata");
    expect(r.amprenta).not.toBeNull();
    expect(r.potrivire).not.toBeNull();
    expect(r.potrivire!.top).toHaveLength(0);
    expect(r.amprenta!.presupuneri.some((p) => p.includes("site-blocat.ro"))).toBe(true);
    expect(ev.at(-1)?.stare_pas).toBe("gata");
    expect(ev.at(-1)?.stare_job).toBe("gata");
  });
});
