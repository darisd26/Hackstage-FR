import { describe, expect, it } from "vitest";
import { alegeCombinatia, mesajBuget, type CandidatCombinatie } from "./buget";

const k = (id: string, scor: number, urm: number, fee: number, viz: number): CandidatCombinatie => ({
  creator_id: id, scor, urmaritori: urm, onorariu_eur: fee, vizualizari: viz, credibilitate: 0.5,
});
const opt = { buget_eur: 5000, max_creatori: 3, obiectiv: "notorietate" };

describe("combinația în buget", () => {
  it("nu depășește bugetul și respectă maximul", () => {
    const r = alegeCombinatia([k("a", 90, 300000, 3000, 200000), k("b", 85, 200000, 2500, 150000), k("c", 70, 150000, 1500, 80000), k("d", 60, 150000, 500, 20000)], opt);
    expect(r.total_eur).toBeLessThanOrEqual(5000);
    expect(r.creatori.length).toBeLessThanOrEqual(3);
  });

  it("include un micro cu scor peste 80, chiar dacă nu iese după eficiență", () => {
    const r = alegeCombinatia([k("a", 90, 300000, 2000, 400000), k("b", 85, 300000, 2000, 400000), k("m", 82, 30000, 1000, 5000)], { ...opt, max_creatori: 2, buget_eur: 4000 });
    expect(r.creatori).toContain("m");
    expect(r.include_micro).toBe(true);
    expect(r.total_eur).toBeLessThanOrEqual(4000);
  });

  it("după ce face loc unui micro, umple din nou bugetul rămas", () => {
    // „a” umple singur bugetul; micro-ul „m” îl înlocuiește, apoi „c” și „d” încap în ce a rămas.
    const r = alegeCombinatia(
      [k("a", 81, 400000, 2000, 140000), k("m", 87, 38000, 250, 12800), k("c", 80, 52000, 350, 16800), k("d", 75, 60000, 500, 15000)],
      { ...opt, max_creatori: 6, buget_eur: 2000 },
    );
    expect(r.creatori).toContain("m");
    expect(r.creatori).toEqual(expect.arrayContaining(["c", "d"]));
    expect(r.total_eur).toBe(1100);
  });

  it("nu forțează un micro cu scor sub 80", () => {
    const r = alegeCombinatia([k("a", 90, 300000, 2000, 400000), k("m", 70, 30000, 100, 100)], { ...opt, max_creatori: 1 });
    expect(r.include_micro).toBe(false);
  });

  it("mesajul are cifre în format românesc", () => {
    const m = mesajBuget({ creatori: ["a", "b"], total_eur: 7400, vizualizari_estimate: 450000, include_micro: false }, 8000);
    expect(m).toContain("7.400 €");
    expect(m).toContain("8.000 €");
    expect(m).toContain("450K");
  });
});
