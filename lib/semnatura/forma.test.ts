import { describe, expect, it } from "vitest";
import { caleBucla, construiesteSemnatura, distantaCentre, punctePeBucla, razaPentru } from "./forma";

const TON_BRAND = [0.5, 0.2, 0.9, 0.3, 0.8, 0.1];
const TON_CREATOR = [0.9, 0.15, 0.85, 0.2, 0.8, 0.15];

describe("caleBucla", () => {
  it("e o curbă închisă: începe cu M, are 6 segmente cubice și se termină cu Z", () => {
    const d = caleBucla(TON_BRAND, 100, 100, 40, 90);
    expect(d.startsWith("M")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
    expect(d.match(/C/g)).toHaveLength(6);
    expect(d.match(/M/g)).toHaveLength(1);
    // ultimul punct al curbei = primul (bucla se închide)
    const prim = d.match(/^M([\d.-]+),([\d.-]+)/)!;
    const ultim = d.match(/([\d.-]+),([\d.-]+)Z$/)!;
    expect(ultim[1]).toBe(prim[1]);
    expect(ultim[2]).toBe(prim[2]);
  });

  it("e deterministă: aceleași date dau aceeași cale, date diferite dau alta", () => {
    expect(caleBucla(TON_BRAND, 100, 100, 40, 90)).toBe(caleBucla([...TON_BRAND], 100, 100, 40, 90));
    expect(caleBucla(TON_BRAND, 100, 100, 40, 90)).not.toBe(caleBucla(TON_CREATOR, 100, 100, 40, 90));
  });

  it("nu conține NaN, nici pentru valori în afara 0–1", () => {
    const d = caleBucla([-1, 2, Number.NaN, 0.5, 1, 0], 50, 50, 20, 40);
    expect(d).not.toMatch(/NaN|Infinity/);
  });

  it("fără puncte suficiente nu desenează nimic", () => {
    expect(caleBucla([0.5, 0.5], 0, 0, 10, 20)).toBe("");
  });
});

describe("raza", () => {
  it("crește cu valoarea și nu coboară sub raza minimă", () => {
    expect(razaPentru(0, 40, 90)).toBe(40);
    expect(razaPentru(1, 40, 90)).toBe(90);
    expect(razaPentru(0.5, 40, 90)).toBeLessThan(razaPentru(0.8, 40, 90));
    expect(razaPentru(-3, 40, 90)).toBe(40);
  });

  it("fiecare punct de pe axă e la raza lui față de centru", () => {
    const pct = punctePeBucla(TON_BRAND, 100, 100, 40, 90);
    pct.forEach(([x, y], i) => {
      const r = Math.hypot(x - 100, y - 100);
      expect(r).toBeCloseTo(razaPentru(TON_BRAND[i]!, 40, 90), 6);
    });
    // axa 0 e sus
    expect(pct[0]![0]).toBeCloseTo(100, 6);
    expect(pct[0]![1]).toBeLessThan(100);
  });

  it("o bucla cu valori mari ocupă mai mult decât una cu valori mici", () => {
    const ext = (d: string) => Math.max(...(d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number));
    expect(ext(caleBucla(Array(6).fill(0.9), 100, 100, 40, 90))).toBeGreaterThan(ext(caleBucla(Array(6).fill(0.1), 100, 100, 40, 90)));
  });
});

describe("suprapunerea din scor", () => {
  it("distanța dintre centre scade când scorul crește", () => {
    const scoruri = [0, 25, 45, 70, 90, 100];
    const d = scoruri.map((s) => distantaCentre(s, 100));
    for (let i = 1; i < d.length; i++) expect(d[i]!).toBeLessThan(d[i - 1]!);
    expect(d[d.length - 1]!).toBeGreaterThan(0);
  });

  it("scorul din afara 0–100 e limitat", () => {
    expect(distantaCentre(150, 100)).toBe(distantaCentre(100, 100));
    expect(distantaCentre(-5, 100)).toBe(distantaCentre(0, 100));
  });

  it("construiește brandul în stânga, creatorul în dreapta, simetric față de mijloc", () => {
    const mare = construiesteSemnatura({ brand: TON_BRAND, creator: TON_CREATOR, scor: 90, latime: 480, inaltime: 250 });
    const mic = construiesteSemnatura({ brand: TON_BRAND, creator: TON_CREATOR, scor: 45, latime: 480, inaltime: 250 });
    expect(mare.centruBrand[0]).toBeLessThan(mare.centruCreator[0]);
    expect(mare.centruBrand[0] + mare.centruCreator[0]).toBeCloseTo(480, 6);
    expect(mare.distanta).toBeLessThan(mic.distanta);
    // zona comună (lățimea lentilei pentru raza medie) e mai mare la scor mare
    const lentila = (s: typeof mare) => 2 * ((s.rMin + s.rMax) / 2) - s.distanta;
    expect(lentila(mare)).toBeGreaterThan(lentila(mic));
    expect(mare.caleBrand).toBe(
      construiesteSemnatura({ brand: TON_BRAND, creator: TON_CREATOR, scor: 90, latime: 480, inaltime: 250 }).caleBrand,
    );
  });
});
