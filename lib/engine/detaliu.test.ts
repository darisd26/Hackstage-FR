// Detaliul creatorului (ecranul 5) pe Ecou Fest: c04 (bun), c13 (urmăritori cumpărați), c07 (cifre de mână), c31 (neanalizat).

import { describe, expect, it } from "vitest";
import { detaliuCreator } from "./detaliu";
import { ECOU_FEST } from "./fixtures/brand-03";
import { CREATORI } from "./fixtures/creatori";

const AZI = "2026-12-12";
const get = (id: string) => CREATORI.find((c) => c.id === id)!;
const detaliu = (id: string) => detaliuCreator(ECOU_FEST, get(id), CREATORI, { azi: AZI })!;

describe("detaliuCreator", () => {
  it("c04: radarul are 6 valori pe fiecare serie, orașele țintă sunt marcate", () => {
    const d = detaliu("c04");
    expect(d.radar.axe).toHaveLength(6);
    expect(d.radar.brand).toHaveLength(6);
    expect(d.radar.creator).toHaveLength(6);
    expect(d.radar.brand[2]).toBe(0.9); // energie
    const timisoara = d.audienta.orase.find((o) => o.oras === "Timișoara")!;
    expect(timisoara.in_tinta).toBe(true);
    expect(d.audienta.orase.find((o) => o.oras === "București")!.in_tinta).toBe(true);
    expect(d.audienta.orase.find((o) => o.oras === "Alte orașe")!.in_tinta).toBe(false);
    expect(d.potrivire.creator_id).toBe("c04");
    expect(d.integritate.urmaritori_lunari).toHaveLength(12);
  });

  it("c04: formatul „vlog din culise” are 1,7× media (30.400 ÷ 17.940)", () => {
    const d = detaliu("c04");
    expect(d.ce_ii_merge[0]).toEqual({ format: "vlog din culise", clipuri: 3, multiplicator: 1.7 });
    // clipul de 30.400 față de media lui de 16.000
    expect(d.clipuri.find((k) => k.vizualizari === 30400)!.performanta).toBe(1.9);
  });

  it("c13: semnele s1, s2, s4 și s5 au text", () => {
    const d = detaliu("c13");
    const coduri = d.integritate.semne.map((s) => s.cod);
    for (const cod of ["s1", "s2", "s4", "s5"] as const) expect(coduri).toContain(cod);
    for (const s of d.integritate.semne) expect(s.text.length).toBeGreaterThan(10);
    expect(d.integritate.S).toBeGreaterThan(0.5);
    expect(d.potrivire.semafor).toBe("rosu");
  });

  it("c07: fata_de_media_lui și performanta calculate de mână", () => {
    const d = detaliu("c07");
    // media lui 160.000; campanii de 168.000 → 1,05×
    expect(d.campanii).toHaveLength(2);
    for (const k of d.campanii) expect(k.fata_de_media_lui).toBe(1.05);
    // clipul sponsorizat de 152.250 → 0,95×
    expect(d.clipuri.find((k) => k.id === "c07-k09")!.performanta).toBe(0.95);
  });

  it("câmpurile opționale lipsă: motivatori 0, fișă goală, hook necunoscut, bio și agenție goale", () => {
    const d = detaliu("c04");
    expect(Object.values(d.audienta.motivatori).every((v) => v === 0)).toBe(true);
    expect(d.fisa).toEqual([]);
    expect(d.clipuri[0]!.hook).toEqual({ tip: "necunoscut", nota: 0 });
    expect(d.creator.bio).toBe("");
    expect(d.creator.agentie).toBe("");
  });

  it("profil live neanalizat → null", () => {
    expect(detaliuCreator(ECOU_FEST, get("c31"), CREATORI, { azi: AZI })).toBeNull();
  });

  it("un creator exclus de filtre primește totuși un card", () => {
    const d = detaliu("c09");
    expect(d.potrivire.creator_id).toBe("c09");
    expect(d.potrivire.scor).toBeGreaterThanOrEqual(0);
  });
});
