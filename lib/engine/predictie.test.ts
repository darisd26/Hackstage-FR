import { describe, expect, it } from "vitest";
import { calculeazaIncredere, calculeazaPredictie } from "./predictie";
import { REPERE } from "./reper";
import { CREATORI } from "./fixtures/creatori";

const base = { campanii: [], vizualizari_medii: 160000, er: 7.8, urmaritori: 410000, onorariu_eur: 2000 };

describe("predicția", () => {
  it("normal: 160K × 0,8 × 1,0 = 128K, ±30%, cost 15,6 € la 1.000", () => {
    const p = calculeazaPredictie(base, REPERE.comedie);
    expect(p.predictie).toEqual({ vizualizari: 128000, min: 89600, max: 166400, interval_procent: 30 });
    expect(p.cost_la_1000_eur).toBe(15.6);
    expect(p.cost_pe_vizualizare_eur).toBeCloseTo(0.0156, 4);
  });

  it("factorul de istoric e r, limitat la 0,8–1,2", () => {
    const sus = calculeazaPredictie({ ...base, campanii: [{ brand: "x", industrie: "y", data: "2026-01", vizualizari: 400000, la_timp: true }] }, REPERE.comedie);
    expect(sus.factor_istoric).toBe(1.2);
    const jos = calculeazaPredictie({ ...base, campanii: [{ brand: "x", industrie: "y", data: "2026-01", vizualizari: 20000, la_timp: true }] }, REPERE.comedie);
    expect(jos.factor_istoric).toBe(0.8);
  });

  it("ascuns: urmăritori × R, ±50%", () => {
    const p = calculeazaPredictie({ ...base, vizualizari_medii: null, er: null, urmaritori: 150000 }, REPERE.fashion);
    expect(p.predictie.vizualizari).toBe(22500);
    expect(p.predictie.interval_procent).toBe(50);
    expect(p.predictie.min).toBe(11250);
    expect(p.din_urmaritori).toBe(true);
  });

  it("încrederea: ridicată cu date complete, medie cu cifre ascunse", () => {
    expect(calculeazaIncredere(CREATORI.find((c) => c.id === "c07")!, REPERE.comedie).incredere).toBe("ridicata");
    expect(calculeazaIncredere(CREATORI.find((c) => c.id === "c19")!, REPERE.fashion).incredere).not.toBe("ridicata");
  });
});
