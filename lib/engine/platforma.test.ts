import { describe, expect, it } from "vitest";
import { alegeCombinatia, type CandidatCombinatie } from "./buget";
import { ECOU_FEST } from "./fixtures/brand-03";
import { estimatDinAltaRetea, peCampanie, reteaDeCampanie } from "./platforma";
import { potrivire } from "./potrivire";
import { CREATORI } from "./sursa-creatori";

const marius = CREATORI.find((c) => c.id === "c01")!; // TikTok 820K, Instagram 205K, YouTube 239K
const brand = (platforme: string[]) => ({ ...ECOU_FEST, platforme, platforma_principala: platforme[0]! });

describe("campanii pe mai multe rețele", () => {
  it("lista de creatori are urmăritorii de pe toate rețelele, din datele fixe", () => {
    expect(marius.platforme).toMatchObject({ tiktok: 820000, instagram: 205000 });
  });

  it("creatorul postează pe rețeaua lui principală dacă brandul a ales-o", () => {
    expect(reteaDeCampanie(brand(["instagram", "tiktok"]), marius)).toBe("tiktok");
    expect(peCampanie(brand(["instagram", "tiktok"]), marius)).toBe(marius);
  });

  it("pe altă rețea, cifrele absolute scad cu raportul de urmăritori, iar rapoartele rămân la fel", () => {
    const b = brand(["instagram"]);
    const pe = peCampanie(b, marius);
    const r = 205000 / 820000;
    expect(pe.platforma_principala).toBe("instagram");
    expect(pe.urmaritori).toBe(205000);
    expect(pe.vizualizari_medii).toBe(Math.round(marius.vizualizari_medii! * r));
    expect(pe.onorariu_eur % 50).toBe(0);
    expect(pe.onorariu_eur).toBeLessThan(marius.onorariu_eur);
    expect(pe.vizualizari_medii! / pe.urmaritori).toBeCloseTo(marius.vizualizari_medii! / marius.urmaritori, 3);
    expect(estimatDinAltaRetea(b, marius)).toBe(true);
    expect(peCampanie(b, pe)).toBe(pe); // idempotent
  });

  it("cardul spune pe ce rețea ar posta și că cifrele sunt estimate", () => {
    const r = potrivire(brand(["instagram"]), CREATORI);
    const card = [...r.top, ...(r.semnalati ?? [])].find((c) => c.creator_id === "c01");
    expect(card?.platforma).toBe("instagram");
    expect(card?.atentie).toContain("estimate din TikTok");
  });

  it("cu TikTok + Instagram, combinația are cel puțin un creator pe fiecare rețea și spune împărțirea", () => {
    const r = potrivire(brand(["tiktok", "instagram"]), CREATORI);
    expect(r.combinatie.total_eur).toBeLessThanOrEqual(ECOU_FEST.buget_eur);
    expect(r.buget_mesaj).toMatch(/Pe rețele: \d+ pe TikTok, \d+ pe Instagram\./);
  });

  it("acoperirea pe rețele nu scoate singurul micro și nu depășește bugetul", () => {
    const k = (id: string, p: string, scor: number, urm: number, fee: number, viz: number): CandidatCombinatie => ({
      creator_id: id, scor, urmaritori: urm, onorariu_eur: fee, vizualizari: viz, credibilitate: 0.5, platforma: p,
    });
    const r = alegeCombinatia(
      [k("t1", "tiktok", 90, 400000, 2000, 300000), k("m", "tiktok", 85, 40000, 300, 20000), k("t2", "tiktok", 80, 300000, 1500, 150000), k("i1", "instagram", 70, 200000, 1200, 40000)],
      { buget_eur: 3800, max_creatori: 3, obiectiv: "notorietate", retele: ["tiktok", "instagram"] },
    );
    expect(r.creatori).toContain("i1");
    expect(r.creatori).toContain("m");
    expect(r.total_eur).toBeLessThanOrEqual(3800);
  });
});
