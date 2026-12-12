import { describe, expect, it } from "vitest";
import { imparteInRanduri, numeFisierCard, svgBucleCard, ZONA_BUCLE } from "./card";

const masoara = (s: string) => s.length * 10;
const TON = [0.5, 0.2, 0.9, 0.3, 0.8, 0.1];

describe("imparteInRanduri", () => {
  it("împarte pe cuvinte, fără rânduri mai late decât limita", () => {
    const r = imparteInRanduri("unu doi trei patru cinci șase", 100, masoara, 5);
    expect(r.length).toBeGreaterThan(1);
    for (const x of r) expect(masoara(x)).toBeLessThanOrEqual(100);
    expect(r.join(" ")).toBe("unu doi trei patru cinci șase");
  });

  it("taie cu „…” când nu încape în numărul de rânduri", () => {
    const r = imparteInRanduri("unu doi trei patru cinci șase șapte opt nouă zece", 80, masoara, 2);
    expect(r).toHaveLength(2);
    expect(r[1]!.endsWith("…")).toBe(true);
    for (const x of r) expect(masoara(x)).toBeLessThanOrEqual(80);
  });

  it("un text scurt rămâne întreg, fără „…”", () => {
    expect(imparteInRanduri("scurt", 100, masoara, 3)).toEqual(["scurt"]);
  });
});

describe("svgBucleCard", () => {
  it("are dimensiunea zonei, un clipPath și intersecția portocalie", () => {
    const { svg, centruIntersectie } = svgBucleCard({ tonBrand: TON, tonCreator: TON, scor: 90 });
    expect(svg).toContain(`width="${ZONA_BUCLE.latime}"`);
    expect(svg).toContain("<clipPath");
    expect(svg).toContain('clip-path="url(#b)"');
    expect(svg).not.toMatch(/NaN/);
    expect(centruIntersectie).toEqual([ZONA_BUCLE.latime / 2, ZONA_BUCLE.inaltime / 2]);
  });

  it("e deterministă", () => {
    expect(svgBucleCard({ tonBrand: TON, tonCreator: TON, scor: 70 }).svg).toBe(svgBucleCard({ tonBrand: TON, tonCreator: TON, scor: 70 }).svg);
  });
});

describe("numeFisierCard", () => {
  it("dă un nume de fișier sigur", () => {
    expect(numeFisierCard("brand-03", "c04")).toBe("ovrlap-brand-03-c04.png");
  });
});
