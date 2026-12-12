import { describe, expect, it } from "vitest";
import { gasesteProfil, normalizeazaHandle } from "./profil";

const PROFILURI = [
  { id: "c31", handle: "@gym.cu.george" },
  { id: "c32", handle: "@tm.vibes" },
];

describe("normalizeazaHandle", () => {
  it("scoate @, spațiile și literele mari", () => {
    expect(normalizeazaHandle("  @Tm.Vibes ")).toBe("tm.vibes");
  });
  it("înțelege linkurile de profil", () => {
    expect(normalizeazaHandle("https://www.tiktok.com/@tm.vibes/")).toBe("tm.vibes");
    expect(normalizeazaHandle("instagram.com/gym.cu.george?hl=ro")).toBe("gym.cu.george");
  });
  it("gol rămâne gol", () => {
    expect(normalizeazaHandle("   ")).toBe("");
    expect(normalizeazaHandle("@")).toBe("");
  });
});

describe("gasesteProfil", () => {
  it("găsește profilul după oricare dintre conturi", () => {
    expect(gasesteProfil(["", "@altcineva", "TM.VIBES"], PROFILURI)).toBe("c32");
  });
  it("null când niciun cont nu e profil live", () => {
    expect(gasesteProfil(["@altcineva", ""], PROFILURI)).toBeNull();
  });
});
