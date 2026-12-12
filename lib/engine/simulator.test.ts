import { describe, expect, it } from "vitest";
import { ECOU_FEST } from "./fixtures/brand-03";
import { CREATORI } from "./fixtures/creatori";
import {
  BUGET_DEFAULT_EUR,
  BUGET_MAX_EUR,
  BUGET_MIN_EUR,
  precalculeazaSimulari,
  simuleazaBuget,
} from "./simulator";

describe("simulator comparativ (după urmăritori vs. OVRlap)", () => {
  it("la 8.000 €, OVRlap aduce mai multe vizualizări sigure decât alegerea după urmăritori și evită riscurile", () => {
    const r = simuleazaBuget(ECOU_FEST, CREATORI, BUGET_DEFAULT_EUR);
    expect(r.ovrlap.total_eur).toBeLessThanOrEqual(BUGET_DEFAULT_EUR);
    expect(r.naiv.total_eur).toBeLessThanOrEqual(BUGET_DEFAULT_EUR);
    expect(r.ovrlap.creatori.length).toBeGreaterThan(0);
    expect(r.naiv.creatori.length).toBeGreaterThan(0);
    expect(r.ovrlap.vizualizari_sigure).toBeGreaterThan(r.naiv.vizualizari_sigure);
    expect(r.ovrlap.cpm_sigur_eur!).toBeLessThan(r.naiv.cpm_sigur_eur!);
    expect(r.ovrlap.creatori.every((c) => c.semafor !== "rosu")).toBe(true);
    expect(r.naiv.numar_risc).toBeGreaterThan(0);
  });

  it("alegerea după urmăritori ia doar creatori activi pe platforma brandului", () => {
    const r = simuleazaBuget(ECOU_FEST, CREATORI, BUGET_DEFAULT_EUR);
    for (const c of r.naiv.creatori) {
      const creator = CREATORI.find((x) => x.id === c.creator_id)!;
      expect(creator.platforme[ECOU_FEST.platforma_principala] ?? 0).toBeGreaterThan(0);
    }
  });

  it("pe toate bugetele, OVRlap plătește mai puțin pentru 1.000 de vizualizări din publicul țintă și 0 € pe risc", () => {
    const harta = precalculeazaSimulari(ECOU_FEST, CREATORI);
    for (const r of Object.values(harta)) {
      if (r.naiv.cost_1000_public_eur === null || r.ovrlap.cost_1000_public_eur === null) continue;
      expect(r.ovrlap.cost_1000_public_eur).toBeLessThan(r.naiv.cost_1000_public_eur);
      expect(r.ovrlap.creatori.every((c) => c.potrivire_public >= 0 && c.potrivire_public <= 1)).toBe(true);
      expect(r.ovrlap.creatori.every((c) => c.semafor !== "rosu")).toBe(true);
    }
  });

  it("pe fiecare buget, OVRlap ajunge la cel puțin la fel de mulți oameni potriviți și folosește măcar jumătate din bani", () => {
    const harta = precalculeazaSimulari(ECOU_FEST, CREATORI);
    for (const [bStr, r] of Object.entries(harta)) {
      expect(r.ovrlap.vizualizari_public).toBeGreaterThanOrEqual(r.naiv.vizualizari_public);
      expect(r.ovrlap.total_eur).toBeGreaterThanOrEqual(Number(bStr) * 0.5);
    }
  });

  it("precalculează coerent toate pragurile de buget, fără depășiri", () => {
    const harta = precalculeazaSimulari(ECOU_FEST, CREATORI);
    expect(harta[BUGET_MIN_EUR]).toBeDefined();
    expect(harta[BUGET_MAX_EUR]).toBeDefined();
    for (const [bStr, r] of Object.entries(harta)) {
      const b = Number(bStr);
      expect(r.ovrlap.total_eur).toBeLessThanOrEqual(b);
      expect(r.naiv.total_eur).toBeLessThanOrEqual(b);
      expect(Number.isFinite(r.ovrlap.vizualizari_sigure)).toBe(true);
    }
  });
});
