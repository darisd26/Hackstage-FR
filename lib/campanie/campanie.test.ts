// Teste fără apeluri reale: clientul Anthropic e simulat.
import { describe, expect, it } from "vitest";
import { CAMPANII_CACHE } from "@/data/campanii-cache";
import { brandDupaId } from "@/data/branduri";
import { POST } from "@/app/api/campaign/route";
import { conceptDinCache, obtineConcept } from "./cache";
import {
  EroareCampanie,
  cifreInventate,
  creatorDupaId,
  faptePerechea,
  genereazaConcept,
  multiplicatoriFormate,
  type ClientCampanie,
} from "./genereaza";
import { RaspunsCampanieSchema } from "./schema";

const concept = (n = 1) => ({
  titlu: `Titlu ${n}`,
  format: "skit",
  hook_2_secunde: "Hook",
  scenariu_4_cadre: ["a", "b", "c", "d"],
  cta: "CTA",
  hashtaguri: ["#ecou"],
  sunet: "beat energic",
  de_ce_merge: "Vlogurile ei din culise fac 1,9× media clipurilor ei.",
});
const valid = () => ({ concepte: [concept(1), concept(2), concept(3)], cand_sa_posteze: "Joi, 19:00–21:00", kpi: ["vizualizări"] });

function client(texte: string[]): ClientCampanie & { apeluri: number } {
  const c = {
    apeluri: 0,
    messages: {
      create: async () => {
        const text = texte[Math.min(c.apeluri, texte.length - 1)]!;
        c.apeluri++;
        return { content: [{ type: "text", text }] };
      },
    },
  };
  return c;
}

describe("schema P4", () => {
  it("acceptă 3 concepte cu 4 cadre", () => {
    expect(RaspunsCampanieSchema.safeParse(valid()).success).toBe(true);
  });
  it("respinge 2 concepte", () => {
    const v = valid();
    v.concepte.pop();
    expect(RaspunsCampanieSchema.safeParse(v).success).toBe(false);
  });
  it("respinge un concept cu 3 cadre", () => {
    const v = valid();
    v.concepte[1]!.scenariu_4_cadre.pop();
    expect(RaspunsCampanieSchema.safeParse(v).success).toBe(false);
  });
});

describe("cache", () => {
  it("perechile din demo se servesc fără client", async () => {
    for (const id of ["c04", "c32"]) {
      const r = await obtineConcept({ brand_id: "brand-03", creator_id: id, client: null });
      expect(r?.din_cache).toBe(true);
      expect(r?.generat_cu_ai).toBe(true);
      expect(r?.concepte).toHaveLength(3);
    }
  });
  it("o pereche din afara cache-ului fără client dă null", async () => {
    expect(await obtineConcept({ brand_id: "brand-01", creator_id: "c06", client: null })).toBeNull();
  });
  it("conceptele din cache respectă schema și nu au cifre inventate", () => {
    // c32: 55.000 față de media de 45.000 (1,2×) vin din anexe/27, nu din fixture
    const extra: Record<string, string> = { c32: "55.000 45.000 1,2×" };
    for (const c of CAMPANII_CACHE) {
      expect(RaspunsCampanieSchema.safeParse({ concepte: c.concepte, cand_sa_posteze: c.cand_sa_posteze, kpi: c.kpi }).success).toBe(true);
      const fapte = faptePerechea(brandDupaId(c.brand_id)!, creatorDupaId(c.creator_id)!).toateFaptele + " " + (extra[c.creator_id] ?? "");
      for (const k of c.concepte) expect(cifreInventate(k.de_ce_merge, fapte)).toEqual([]);
    }
  });
  it("conceptDinCache întoarce o copie", () => {
    const a = conceptDinCache("brand-03", "c04")!;
    a.concepte.pop();
    expect(conceptDinCache("brand-03", "c04")!.concepte).toHaveLength(3);
  });
});

describe("genereazaConcept (client simulat)", () => {
  it("c04 are vlogul din culise la 1,9× în date", () => {
    const m = multiplicatoriFormate(creatorDupaId("c04")!);
    expect(m[0]).toMatchObject({ format: "vlog din culise", multiplicator: 1.9, clipuri: 3 });
  });
  it("un răspuns bun trece de la prima încercare", async () => {
    const c = client([JSON.stringify(valid())]);
    const r = await genereazaConcept({ brand_id: "brand-03", creator_id: "c04", client: c });
    expect(c.apeluri).toBe(1);
    expect(r).toMatchObject({ brand_id: "brand-03", creator_id: "c04", generat_cu_ai: true });
  });
  it("reîncearcă o dată la JSON invalid", async () => {
    const c = client(["nu e json", JSON.stringify(valid())]);
    const r = await genereazaConcept({ brand_id: "brand-03", creator_id: "c04", client: c });
    expect(c.apeluri).toBe(2);
    expect(r.concepte).toHaveLength(3);
  });
  it("JSON invalid de două ori: eroare clară", async () => {
    const c = client(["nu e json"]);
    await expect(genereazaConcept({ brand_id: "brand-03", creator_id: "c04", client: c })).rejects.toThrow(EroareCampanie);
    expect(c.apeluri).toBe(2);
  });
  it("respinge cifre inventate în de_ce_merge", async () => {
    const v = valid();
    v.concepte[0]!.de_ce_merge = "Crește vânzările cu 47%.";
    const c = client([JSON.stringify(v)]);
    await expect(genereazaConcept({ brand_id: "brand-03", creator_id: "c04", client: c })).rejects.toThrow(/cifre/);
  });
  it("brand sau creator necunoscut", async () => {
    await expect(genereazaConcept({ brand_id: "x", creator_id: "c04", client: client(["{}"]) })).rejects.toMatchObject({ cod: "brand_necunoscut" });
    await expect(genereazaConcept({ brand_id: "brand-03", creator_id: "x", client: client(["{}"]) })).rejects.toMatchObject({ cod: "creator_necunoscut" });
  });
});

describe("POST /api/campaign", () => {
  const cere = (corp: unknown) =>
    POST(new Request("http://localhost/api/campaign", { method: "POST", body: typeof corp === "string" ? corp : JSON.stringify(corp) }));

  it("404 la creator necunoscut", async () => {
    expect((await cere({ brand_id: "brand-03", creator_id: "c99" })).status).toBe(404);
  });
  it("404 la brand necunoscut", async () => {
    expect((await cere({ brand_id: "brand-99", creator_id: "c04" })).status).toBe(404);
  });
  it("400 la cerere greșită", async () => {
    expect((await cere("nu e json")).status).toBe(400);
    expect((await cere({ brand_id: "brand-03" })).status).toBe(400);
  });
  it("perechea din cache se servește", async () => {
    const r = await cere({ brand_id: "brand-03", creator_id: "c04" });
    expect(r.status).toBe(200);
    expect((await r.json()).din_cache).toBe(true);
  });
});
