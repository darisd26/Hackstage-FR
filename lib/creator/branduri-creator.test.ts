import { describe, expect, it } from "vitest";
import { CREATORI, analizat } from "@/lib/engine/fixtures/creatori";
import { branduriFixe } from "./branduri-fixe";
import { branduriPentruCreator, cuPreferinte } from "./branduri-creator";

const BRANDURI = branduriFixe();

describe("branduriFixe", () => {
  it("are toate cele 8 branduri", () => {
    expect(BRANDURI).toHaveLength(8);
  });
});

describe("branduriPentruCreator", () => {
  for (const id of ["c31", "c32", "c33", "c34", "c35"]) {
    it(`${id}: fiecare brand apare o singură dată, potrivitele în ordinea scorului`, () => {
      const r = branduriPentruCreator(analizat(id), BRANDURI);
      const ids = [...r.potrivite.map((p) => p.brand_id), ...r.exclusi.map((e) => e.brand_id)].sort();
      expect(ids).toEqual(BRANDURI.map((b) => b.amprenta.id).sort());
      const scoruri = r.potrivite.map((p) => p.card.scor);
      expect(scoruri).toEqual([...scoruri].sort((a, b) => b - a));
    });
  }

  it("o industrie bifată ca linie roșie exclude brandul cu motivul ei", () => {
    const fara = branduriPentruCreator(analizat("c32"), BRANDURI);
    const tinta = fara.potrivite[0];
    expect(tinta).toBeDefined();
    const c = cuPreferinte(analizat("c32"), { linii_rosii: [tinta.industrie] });
    const r = branduriPentruCreator(c, BRANDURI);
    const ex = r.exclusi.find((e) => e.brand_id === tinta.brand_id);
    expect(ex?.motiv).toBe("linia_lui_rosie");
  });

  it("un onorariu peste toate bugetele exclude tot pe buget", () => {
    const c = cuPreferinte(analizat("c33"), { onorariu_eur: 10_000_000 });
    const r = branduriPentruCreator(c, BRANDURI);
    expect(r.potrivite).toHaveLength(0);
    expect(r.exclusi.every((e) => e.motiv === "buget" || e.motiv === "platforma" || e.motiv === "linie_rosie")).toBe(true);
  });

  it("refuză un profil neanalizat", () => {
    const brut = CREATORI.find((c) => c.id === "c31")!;
    expect(() => branduriPentruCreator(brut, BRANDURI)).toThrow();
  });
});

describe("cuPreferinte", () => {
  it("adaugă liniile fără dubluri și ignoră onorariul invalid", () => {
    const baza = analizat("c34");
    const c = cuPreferinte(baza, { linii_rosii: ["alcool", "alcool", " "], onorariu_eur: 0 });
    expect(c.linii_rosii_proprii.filter((l) => l === "alcool")).toHaveLength(1);
    expect(c.onorariu_eur).toBe(baza.onorariu_eur);
  });

  it("numele, nișa și orașul din formular înlocuiesc profilul", () => {
    const c = cuPreferinte(analizat("c32"), { nume_afisat: "Demo Creator", nisa: "fitness", oras: "Cluj" });
    expect(c.nume_afisat).toBe("Demo Creator");
    expect(c.initiale).toBe("DC");
    expect(c.nisa).toBe("fitness");
    expect(c.nisa_afisata).toBe("Fitness");
    expect(c.oras).toBe("Cluj");
  });

  it("câmpurile goale păstrează profilul", () => {
    const baza = analizat("c31");
    const c = cuPreferinte(baza, { nume_afisat: "  ", nisa: null, oras: "" });
    expect(c.nume_afisat).toBe(baza.nume_afisat);
    expect(c.nisa).toBe(baza.nisa);
    expect(c.nisa_afisata).toBe(baza.nisa_afisata);
    expect(c.oras).toBe(baza.oras);
  });
});
