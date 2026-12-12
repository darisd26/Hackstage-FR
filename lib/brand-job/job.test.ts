import { describe, expect, it } from "vitest";
import { brandDupaId } from "@/data/branduri";
import type { EvenimentProgres } from "@/lib/types";
import { ruleazaJobBrand } from "./job";
import type { ClientAi } from "./pasi";

const ORIGIN = "http://localhost:3000";
const ton = { umor: 0.1, seriozitate: 0.9, energie: 0.1, eleganta: 0.9, autenticitate: 0.1, controversa: 0.9 };

/** Clientul Anthropic simulat: răspunsul depinde de eticheta [pas] din system. Propune valori DIFERITE de cele fixe. */
function clientSimulat(raspunsuri: Partial<Record<string, string>> = {}): ClientAi & { apeluri: string[] } {
  const implicite: Record<string, unknown> = {
    citire_site: {
      nume_brand: "Ecou Fest", industrie: "festival", ce_vinde: "Festival", produs: "abonamentul de 3 zile, 220 lei early bird",
      pret: "mediu", public_probabil: "Tineri", orase: ["Timișoara"], valori: ["umor", "sport", "familie"],
      ton_texte: "Energic", competitori_mentionati: [], citate: [],
    },
    public: { varsta: { "13-17": 0, "18-24": 0, "25-34": 0, "35-44": 100, "45+": 0 }, gen: { B: 90, F: 10 }, orase: ["Iași"] },
    valori: { valori: ["umor", "sport", "familie"], ton },
    linii_rosii: { linii_rosii: ["alcool"], competitori: ["Altcineva"] },
  };
  const apeluri: string[] = [];
  return {
    apeluri,
    messages: {
      create: async (body) => {
        const pas = /^\[(\w+)\]/.exec(body.system ?? "")![1];
        apeluri.push(pas);
        return { content: [{ type: "text", text: raspunsuri[pas] ?? JSON.stringify(implicite[pas]) }] };
      },
    },
  };
}

const REZULTAT = { brand_id: "brand-03", creatori_analizati: 30, top: [{}, {}, {}, {}, {}], exclusi: [] };

function fetchSimulat(corpuri: unknown[] = []) {
  const f = (async (url: string | URL | Request, init?: RequestInit) => {
    const u = String(url);
    if (u.endsWith("/api/match")) {
      corpuri.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify(REZULTAT), { status: 200 });
    }
    if (u.includes("/site/brand-03")) {
      return new Response("<html><head><title>Ecou Fest</title></head><body><main>Ecou Fest, trei zile.</main></body></html>");
    }
    return new Response("<html><body><main>Un magazin de ghete din Sibiu.</main></body></html>");
  }) as typeof fetch;
  return f;
}

async function ruleaza(brand_id: string | undefined, client: ClientAi, url?: string) {
  const evenimente: EvenimentProgres[] = [];
  const corpuri: { amprenta: { valori: string[]; [k: string]: unknown } }[] = [];
  const r = await ruleazaJobBrand({
    brand_id, url, client, origin: ORIGIN, model: "claude-haiku-5-5", timeoutMs: 500,
    fetch: fetchSimulat(corpuri), emite: (e) => evenimente.push(e),
  });
  return { r, evenimente, corpuri };
}

describe("ruleazaJobBrand", () => {
  it("brand-03: pasii in ordinea din mock-sse, stare finala gata, valori FIXE trimise la /api/match", async () => {
    const { r, evenimente, corpuri } = await ruleaza("brand-03", clientSimulat());
    const secventa = evenimente.map((e) => `${e.pas}:${e.stare_pas}`);
    expect(secventa).toEqual([
      "citire_site:in_lucru", "citire_site:gata", "public:in_lucru", "public:gata", "valori:in_lucru", "valori:gata",
      "linii_rosii:in_lucru", "linii_rosii:gata", "potrivire:in_lucru", "potrivire:gata",
    ]);
    expect(evenimente.every((e) => e.job_id === "job-brand-03" && e.tip_job === "brand" && e.total === 5)).toBe(true);
    expect(evenimente.map((e) => e.index)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
    expect(evenimente[evenimente.length - 1].stare_job).toBe("gata");
    expect(evenimente.slice(0, -1).every((e) => e.stare_job === "in_lucru")).toBe(true);
    expect(evenimente[0].model).toBe("claude-haiku-5-5");
    expect(evenimente[8].model).toBeNull();
    expect(evenimente[3].mesaj).toBe("Public: 18–26 de ani, Timișoara, Cluj, București");
    expect(evenimente[5].mesaj).toBe("Valori: muzică, petrecere și festival, energie, local / românesc, comunitate, autenticitate");
    expect(evenimente[7].mesaj).toBe("Linii roșii: pariuri, politică, tutun și vape");

    const b = brandDupaId("brand-03")!;
    expect(corpuri).toHaveLength(1);
    const a = corpuri[0].amprenta as any;
    expect(a.valori).toEqual(b.valori_fixe);
    expect(a.ton).toEqual(b.ton_fix);
    expect(a.public_tinta).toEqual({ varsta: b.public_fix!.varsta, gen: b.public_fix!.gen, orase: b.public_fix!.orase });
    expect(a.linii_rosii).toEqual(["pariuri", "politică", "tutun și vape"]);
    expect(a.competitori).toEqual(["Ritm Fest"]);
    expect(a.platforma_principala).toBe("tiktok");
    expect(a.buget_eur).toBe(10000);
    expect(a.surse).toMatchObject({ valori: "brief", ton: "brief", public_tinta: "brief", buget_eur: "brief" });
    expect(r.stare_job).toBe("gata");
    expect(r.potrivire?.creatori_analizati).toBe(30);
  });

  it("pas AI cu JSON invalid de doua ori: reincerc -> esuat, iar brandul fix tot se termina gata", async () => {
    const client = clientSimulat({ public: "nu e json" });
    const { r, evenimente, corpuri } = await ruleaza("brand-03", client);
    const pub = evenimente.filter((e) => e.pas === "public").map((e) => e.stare_pas);
    expect(pub).toEqual(["in_lucru", "reincerc", "esuat"]);
    expect(client.apeluri.filter((p) => p === "public")).toHaveLength(2);
    expect(evenimente.find((e) => e.stare_pas === "esuat")!.stare_job).toBe("in_lucru");
    expect(evenimente[evenimente.length - 1].stare_job).toBe("gata");
    expect(r.stare_job).toBe("gata");
    expect((corpuri[0].amprenta as any).public_tinta.orase).toEqual(["Timișoara", "Cluj", "București"]);
  });

  it("la un brand fara valori fixe (brand-01) liniile rosii si bugetul raman din date, valorile vin de la AI", async () => {
    const { r } = await ruleaza("brand-01", clientSimulat());
    expect(r.amprenta!.linii_rosii).toEqual(["alcool", "pariuri"]);
    expect(r.amprenta!.competitori).toEqual(["Fulger Drink", "Bizon Energy"]);
    expect(r.amprenta!.buget_eur).toBe(8000);
    expect(r.amprenta!.valori).toEqual(["umor", "sport", "familie"]);
    expect(r.amprenta!.surse.valori).toBe("ambele");
  });

  it("URL strain: ramane ce gaseste AI-ul; un pas AI picat opreste jobul cu esuat", async () => {
    const bun = await ruleaza(undefined, clientSimulat(), "https://ghete.exemplu.ro/");
    expect(bun.r.stare_job).toBe("gata");
    expect(bun.r.amprenta!.valori).toEqual(["umor", "sport", "familie"]);
    expect(bun.r.amprenta!.linii_rosii).toEqual(["alcool"]);
    expect(bun.r.amprenta!.public_tinta.orase).toEqual(["Iași"]);

    const rau = await ruleaza(undefined, clientSimulat({ valori: "{" }), "https://ghete.exemplu.ro/");
    expect(rau.r.stare_job).toBe("esuat");
    expect(rau.r.amprenta).toBeNull();
    const ultim = rau.evenimente[rau.evenimente.length - 1];
    expect([ultim.pas, ultim.stare_pas, ultim.stare_job]).toEqual(["valori", "esuat", "esuat"]);
  });
});
