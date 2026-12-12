import { describe, expect, it } from "vitest";
import { aplicaFiltre } from "./filtre";
import { ECOU_FEST } from "./fixtures/brand-03";
import { CREATORI } from "./fixtures/creatori";
import type { CreatorMotor } from "./intrari";

const c = (id: string): CreatorMotor => CREATORI.find((x) => x.id === id)!;

describe("filtre dure", () => {
  it("c09 pică la linie roșie (pariuri), cu citatul ca dovadă, deși ar pica și la geografie", () => {
    const e = aplicaFiltre(ECOU_FEST, c("c09"))!;
    expect(e.motiv).toBe("linie_rosie");
    expect(e.text).toContain("pariuri");
    expect(e.dovada).toBe("biletul de azi, cota 3,20");
  });

  it("platforma e primul filtru: un creator doar pe Instagram pică la platformă", () => {
    expect(aplicaFiltre(ECOU_FEST, c("c02"))?.motiv).toBe("platforma");
    const cuPariuri: CreatorMotor = { ...c("c09"), platforme: { instagram: 1000 } };
    expect(aplicaFiltre(ECOU_FEST, cuPariuri)?.motiv).toBe("platforma");
  });

  it("exclusivitate înaintea liniei lui roșii, bugetului și geografiei", () => {
    const x: CreatorMotor = { ...c("c07"), exclusivitati: ["festivaluri de muzică"], linii_rosii_proprii: ["festival"], onorariu_eur: 99999 };
    expect(aplicaFiltre(ECOU_FEST, x)?.motiv).toBe("exclusivitate");
  });

  it("linia lui roșie vs industria brandului, apoi buget, apoi geografie", () => {
    const l: CreatorMotor = { ...c("c07"), linii_rosii_proprii: ["festivaluri"], onorariu_eur: 99999 };
    expect(aplicaFiltre(ECOU_FEST, l)?.motiv).toBe("linia_lui_rosie");
    const b: CreatorMotor = { ...c("c07"), onorariu_eur: 10001 };
    expect(aplicaFiltre(ECOU_FEST, b)?.motiv).toBe("buget");
    expect(aplicaFiltre(ECOU_FEST, c("c20"))?.motiv).toBe("geografie");
  });

  it("fără orașe țintă, geografia trece (țara)", () => {
    const brand = { ...ECOU_FEST, public_tinta: { ...ECOU_FEST.public_tinta, orase: [] } };
    expect(aplicaFiltre(brand, c("c20"))).toBeNull();
  });

  it("un creator curat trece", () => {
    expect(aplicaFiltre(ECOU_FEST, c("c04"))).toBeNull();
  });
});
