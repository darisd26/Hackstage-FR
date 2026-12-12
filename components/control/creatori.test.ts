import { describe, expect, it } from "vitest";
import { dinRand } from "./creatori";
import { semaforDinRiscuri } from "./semafor";

describe("semaforDinRiscuri", () => {
  it("fără riscuri: verde, cu motiv", () => {
    expect(semaforDinRiscuri([])).toEqual({ semafor: "verde", motiv: "Niciun risc găsit în analiză." });
    expect(semaforDinRiscuri(undefined).semafor).toBe("verde");
  });
  it("risc mare: roșu, cu textul riscului", () => {
    const r = semaforDinRiscuri([
      { gravitate: "medie", text: "M" },
      { gravitate: "mare", text: "Promovează pariuri." },
    ]);
    expect(r).toEqual({ semafor: "rosu", motiv: "Promovează pariuri." });
  });
  it("risc mediu: galben", () => {
    expect(semaforDinRiscuri([{ gravitate: "medie", text: "Comentarii toxice." }])).toEqual({
      semafor: "galben",
      motiv: "Comentarii toxice.",
    });
  });
  it("doar risc vechi: verde, dar motivul îl pomenește", () => {
    const r = semaforDinRiscuri([{ gravitate: "istoric", text: "Campanie veche." }]);
    expect(r.semafor).toBe("verde");
    expect(r.motiv).toContain("Campanie veche.");
  });
});

describe("dinRand", () => {
  const date = {
    nume_afisat: "Mara Test",
    initiale: "MT",
    nisa_afisata: "muzică / lifestyle",
    oras: "Timișoara",
    platforma_principala: "tiktok",
    urmaritori: 120000,
  };

  it("citește câmpurile din date și marchează neanalizatul", () => {
    const c = dinRand({ id: "c32", handle: "@tm.vibes", nisa: "comedie", date, raport: null });
    expect(c).toMatchObject({
      id: "c32",
      nume_afisat: "Mara Test",
      initiale: "MT",
      nisa_afisata: "muzică / lifestyle",
      urmaritori: 120000,
      analizat: false,
      risc: null,
    });
  });

  it("la raport existent: analizat, cu semafor", () => {
    const c = dinRand({ id: "c35", handle: "@x", nisa: "comedie", date, raport: { riscuri: [] } });
    expect(c.analizat).toBe(true);
    expect(c.risc?.semafor).toBe("verde");
  });

  it("nu cade pe date lipsă", () => {
    const c = dinRand({ id: "c31", handle: "@gol", nisa: "comedie", date: null, raport: null });
    expect(c.nume_afisat).toBe("@gol");
    expect(c.initiale).toBe("@G");
    expect(c.urmaritori).toBeNull();
    expect(c.nisa_afisata).toBe("comedie");
  });
});
