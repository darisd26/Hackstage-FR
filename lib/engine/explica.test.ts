import { describe, expect, it } from "vitest";
import { fmtEur, fmtK, fmtNumar, fmtProcent } from "./format";
import { ECOU_FEST } from "./fixtures/brand-03";
import { CREATORI } from "./fixtures/creatori";
import { potrivire } from "./potrivire";

const r = potrivire(ECOU_FEST, CREATORI, { azi: "2026-12-12" });
const toti = [...r.top, ...(r.semnalati ?? [])];

describe("format românesc", () => {
  it("cifrele", () => {
    expect(fmtNumar(1234.5, 1)).toBe("1.234,5");
    expect(fmtEur(8000)).toBe("8.000 €");
    expect(fmtProcent(7.8)).toBe("7,8%");
    expect(fmtK(160000)).toBe("160K");
  });
});

describe("„de ce”", () => {
  it("conține cifre și format românesc (virgulă, fără punct zecimal)", () => {
    for (const p of toti) {
      expect(p.de_ce).toMatch(/\d/);
      expect(p.de_ce).not.toMatch(/\d\.\d/);
    }
  });
  it("c04: ce îi merge (vlog din culise) apare în text și în ce_ii_merge", () => {
    const c04 = r.top.find((p) => p.creator_id === "c04")!;
    expect(c04.ce_ii_merge?.format).toBe("vlog din culise");
    expect(c04.de_ce).toContain("vlog din culise");
    expect(c04.de_ce).toMatch(/\d,\d×/);
  });
  it("c13: semnele au text cu cifre, atenția pomenește semnul", () => {
    const c13 = r.semnalati!.find((p) => p.creator_id === "c13")!;
    expect(c13.semne.length).toBeGreaterThan(0);
    expect(c13.semne.every((s) => /\d/.test(s.text))).toBe(true);
    expect(c13.atentie).toMatch(/\d/);
  });
});
