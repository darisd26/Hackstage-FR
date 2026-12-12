// Verifică valorile din mockuri pe care `tsc` nu le poate prinde în JSON (uniunile de string-uri și listele fixe).
// Forma (cheile, tipurile) o verifică `lib/mocks.check.ts` la `npm run typecheck`.

import { describe, expect, it } from "vitest";
import { SUBIECTE_SENSIBILE, VALORI } from "@/lib/types";
import mockBrand from "@/data/mock-brand.json";
import mockMatch from "@/data/mock-match.json";
import mockSse from "@/data/mock-sse.json";

const SEMAFOR = ["verde", "galben", "rosu"];
const INCREDERE = ["ridicata", "medie", "scazuta"];
const MOTIV = ["platforma", "linie_rosie", "linia_lui_rosie", "exclusivitate", "buget", "geografie"];
const AVERTISMENT = ["competitor_recent", "subiect_gri", "date_incomplete", "semn_puternic"];
const SEMN = ["s1", "s2", "s3", "s4", "s5", "s6"];
const STARE_PAS = ["asteapta", "in_lucru", "gata", "reincerc", "esuat"];
const STARE_JOB = ["in_coada", "in_lucru", "gata", "esuat"];
const valori: readonly string[] = VALORI;
const subiecte: readonly string[] = SUBIECTE_SENSIBILE;

describe("mock-brand.json", () => {
  it("valorile și liniile roșii sunt doar din listele fixe", () => {
    for (const v of mockBrand.valori) expect(valori).toContain(v);
    for (const l of mockBrand.linii_rosii) expect(subiecte).toContain(l);
  });
  it("procentele de vârstă și gen însumează 100", () => {
    const sum = (o: Record<string, number>) => Object.values(o).reduce((s, x) => s + x, 0);
    expect(sum(mockBrand.public_tinta.varsta)).toBe(100);
    expect(sum(mockBrand.public_tinta.gen)).toBe(100);
  });
});

describe("mock-match.json", () => {
  const toti = [...mockMatch.top, ...(mockMatch.semnalati ?? [])];
  it("semaforul, încrederea, avertismentele și semnele au doar valori din contract", () => {
    for (const c of toti) {
      expect(SEMAFOR).toContain(c.semafor);
      expect(INCREDERE).toContain(c.incredere);
      for (const v of c.valori_comune) expect(valori).toContain(v);
      for (const a of c.avertismente) expect(AVERTISMENT).toContain(a.cod);
      for (const s of c.semne) expect(SEMN).toContain(s.cod);
    }
    for (const e of mockMatch.exclusi) expect(MOTIV).toContain(e.motiv);
  });
  it("top 5 e sortat descrescător după scor, iar semnalații sunt roșii", () => {
    expect(mockMatch.top).toHaveLength(5);
    const scoruri = mockMatch.top.map((c) => c.scor);
    expect([...scoruri].sort((a, b) => b - a)).toEqual(scoruri);
    for (const c of mockMatch.semnalati ?? []) expect(c.semafor).toBe("rosu");
  });
  it("combinația nu depășește bugetul brandului", () => {
    expect(mockMatch.combinatie.total_eur).toBeLessThanOrEqual(mockBrand.buget_eur);
  });
});

describe("mock-sse.json", () => {
  for (const [nume, evenimente] of Object.entries(mockSse)) {
    it(`${nume}: stările sunt valide și ultimul eveniment închide jobul`, () => {
      for (const e of evenimente) {
        expect(STARE_PAS).toContain(e.stare_pas);
        expect(STARE_JOB).toContain(e.stare_job);
      }
      expect(evenimente.at(-1)?.stare_job).toBe("gata");
    });
  }
});
