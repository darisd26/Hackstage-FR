import { describe, expect, it } from "vitest";
import { formatCompact, formatEur, formatNumar, formatProcent } from "./format";

describe("formatNumar", () => {
  it("folosește punct la mii și virgulă la zecimale", () => {
    expect(formatNumar(8000)).toBe("8.000");
    expect(formatNumar(1234.5)).toBe("1.234,5");
    expect(formatNumar(45000)).toBe("45.000");
    expect(formatNumar(7.8)).toBe("7,8");
    expect(formatNumar(72)).toBe("72");
  });
  it("respectă numărul cerut de zecimale", () => {
    expect(formatNumar(1234.5, 2)).toBe("1.234,50");
    expect(formatNumar(1234.567, 0)).toBe("1.235");
    expect(formatNumar(1234567.891, 1)).toBe("1.234.567,9");
  });
  it("tratează negativele și valorile nefinite", () => {
    expect(formatNumar(-1234.5)).toBe("-1.234,5");
    expect(formatNumar(Number.NaN)).toBe("–");
  });
});

describe("formatEur", () => {
  it("scrie euro întregi", () => {
    expect(formatEur(8000)).toBe("8.000 €");
    expect(formatEur(1234.5)).toBe("1.235 €");
    expect(formatEur(0)).toBe("0 €");
  });
});

describe("formatProcent", () => {
  it("scrie procentul fără „,0” la întregi", () => {
    expect(formatProcent(7.8)).toBe("7,8%");
    expect(formatProcent(72)).toBe("72%");
    expect(formatProcent(72.04)).toBe("72%");
    expect(formatProcent(7.84, 2)).toBe("7,84%");
    expect(formatProcent(100, 0)).toBe("100%");
  });
});

describe("formatCompact", () => {
  it("scrie K și M", () => {
    expect(formatCompact(45000)).toBe("45K");
    expect(formatCompact(1200000)).toBe("1,2M");
    expect(formatCompact(1234)).toBe("1,2K");
    expect(formatCompact(950)).toBe("950");
    expect(formatCompact(1000000)).toBe("1M");
    expect(formatCompact(999999)).toBe("1M");
  });
});
