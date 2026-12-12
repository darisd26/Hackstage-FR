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
