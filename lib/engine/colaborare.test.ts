// „Cum colaborați” pe Ecou Fest: c04 (verde, are un format care merge), c13 (roșu, urmăritori cumpărați).

import { describe, expect, it } from "vitest";
import { reguliColaborare } from "./colaborare";
import { ECOU_FEST } from "./fixtures/brand-03";
import { CREATORI } from "./fixtures/creatori";
import type { CreatorMotor } from "./intrari";
import { scoreaza } from "./potrivire";

const AZI = "2026-12-12";
const get = (id: string) => CREATORI.find((c) => c.id === id)!;
const reguli = (c: CreatorMotor) => reguliColaborare(ECOU_FEST, c, scoreaza(ECOU_FEST, c, AZI).card);
const tip = (r: ReturnType<typeof reguli>, t: string) => r.filter((x) => x.tip === t);

describe("reguliColaborare", () => {
  it("fiecare regulă are tip, text și sursă", () => {
    for (const id of ["c04", "c07", "c13", "c19"]) {
      for (const r of reguli(get(id))) {
        expect(["cere", "evita", "verifica"]).toContain(r.tip);
        expect(r.text.length).toBeGreaterThan(15);
        expect(r.sursa.length).toBeGreaterThan(5);
      }
    }
  });

  it("c04: îi ceri formatul care merge, cu multiplicatorul din date, și nu are nimic de verificat la integritate", () => {
    const r = reguli(get("c04"));
    const cere = tip(r, "cere");
    expect(cere[0]!.text).toContain("vlog din culise");
    expect(cere[0]!.text).toContain("1,7×");
    expect(r.some((x) => x.sursa.includes("integritate"))).toBe(false);
  });

  it("c13: semafor roșu, deci verificare în loc de colaborare, fără nimic de cerut", () => {
    const r = reguli(get("c13"));
    expect(tip(r, "cere")).toHaveLength(0);
    const v = tip(r, "verifica");
    expect(v[0]!.text).toContain("Nu recomandăm colaborarea");
    expect(v[0]!.text).toContain("+200K urmăritori într-o lună");
    expect(v[0]!.sursa).toContain("Semafor roșu");
  });

  it("date ascunse (c19, fără vizualizări și like-uri): cere statisticile înainte de contract", () => {
    const v = tip(reguli(get("c19")), "verifica");
    expect(v.some((x) => x.text.includes("ascunse") && x.text.includes("statisticile"))).toBe(true);
  });

  it("liniile roșii proprii și exclusivitățile merg la „evită”", () => {
    const x: CreatorMotor = { ...get("c04"), linii_rosii_proprii: ["alcool"], exclusivitati: ["băuturi"] };
    const e = tip(reguli(x), "evita").map((r) => r.text);
    expect(e.some((t) => t.includes("alcool") && t.includes("liniile sale roșii"))).toBe(true);
    expect(e.some((t) => t.includes("exclusivitate activă în băuturi"))).toBe(true);
  });

  it("competitorul recent apare la „verifică”, cu luna din date", () => {
    const x: CreatorMotor = {
      ...get("c04"),
      campanii: [{ brand: "Ritm Fest", industrie: "festival de muzică", data: "2026-11", vizualizari: 20000, la_timp: true }],
    };
    const v = tip(reguli(x), "verifica");
    expect(v.some((r) => r.text.includes("noiembrie") && r.text.includes("Ritm Fest"))).toBe(true);
  });

  it("reclama la cameră se evită doar dacă sponsorizatele merg sub 0,75× față de cele obișnuite", () => {
    const clip = (id: string, viz: number, sponsorizat: string | null) => ({
      id,
      data: "2026-11-01",
      format: "clip",
      vizualizari: viz,
      sponsorizat,
      intrebari_produs: null,
      descriere: "x",
    });
    const slab: CreatorMotor = { ...get("c04"), clipuri: [clip("a", 10000, null), clip("b", 10000, null), clip("c", 4000, "Brand fictiv")] };
    const ok: CreatorMotor = { ...get("c04"), clipuri: [clip("a", 10000, null), clip("b", 10000, null), clip("c", 9500, "Brand fictiv")] };
    expect(tip(reguli(slab), "evita").some((r) => r.text.includes("reclamă la cameră") && r.text.includes("0,4×"))).toBe(true);
    expect(tip(reguli(ok), "evita").some((r) => r.text.includes("reclamă la cameră"))).toBe(false);
  });

  it("e deterministă", () => {
    expect(reguli(get("c13"))).toEqual(reguli(get("c13")));
  });
});
