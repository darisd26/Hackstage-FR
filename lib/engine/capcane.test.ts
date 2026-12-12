// Testele de acceptare pe brandul-demo Ecou Fest (brand-03), prin potrivire().
// Creatorii vin din fixture-ul provizoriu (fixtures/creatori.ts), brandul din fixtures/brand-03.ts.
// Testele pică acum din cauza stubului („neimplementat”) și trec când motorul e gata.
// Rezultatul se calculează în beforeAll, nu la colectare, ca eroarea stubului să cadă pe teste.

import { beforeAll, describe, expect, it } from "vitest";
import { potrivire } from "./potrivire";
import { ECOU_FEST } from "./fixtures/brand-03";
import { CREATORI, analizat } from "./fixtures/creatori";
import type { CreatorMotor } from "./intrari";
import type { PotrivireCreator, RezultatPotrivire } from "@/lib/types";

const AZI = "2026-12-12";
const LIVE = ["c31", "c32", "c33", "c34", "c35"];

function rezultat(creatori: CreatorMotor[] = CREATORI): RezultatPotrivire {
  return potrivire(ECOU_FEST, creatori, { azi: AZI });
}

/** Întoarce o funcție care dă rezultatul calculat o singură dată, în beforeAll. */
function ruleaza(): () => RezultatPotrivire {
  let cache: RezultatPotrivire | undefined;
  beforeAll(() => {
    cache = rezultat();
  });
  return () => {
    if (!cache) throw new Error("rezultatul nu e calculat");
    return cache;
  };
}

function gasit(r: RezultatPotrivire, id: string): PotrivireCreator | undefined {
  return [...r.top, ...(r.semnalati ?? [])].find((p) => p.creator_id === id);
}

describe("Ecou Fest: clasamentul de bază", () => {
  const R = ruleaza();

  it("c04 e în top", () => {
    expect(R().top.map((p) => p.creator_id)).toContain("c04");
  });

  it("top are exact 5 creatori, sortați descrescător după scor", () => {
    const top = R().top;
    expect(top).toHaveLength(5);
    const scoruri = top.map((p) => p.scor);
    expect([...scoruri].sort((a, b) => b - a)).toEqual(scoruri);
  });

  it("scorurile din top sunt întregi între 0 și 100", () => {
    for (const p of R().top) {
      expect(Number.isInteger(p.scor)).toBe(true);
      expect(p.scor).toBeGreaterThanOrEqual(0);
      expect(p.scor).toBeLessThanOrEqual(100);
    }
  });

  it("componentele A, V, P, I, B sunt între 0 și 1", () => {
    for (const p of R().top) {
      for (const k of ["A", "V", "P", "I", "B"] as const) {
        expect(p.componente[k]).toBeGreaterThanOrEqual(0);
        expect(p.componente[k]).toBeLessThanOrEqual(1);
      }
    }
  });

  it("fiecare semafor din top e verde sau galben", () => {
    for (const p of R().top) {
      expect(["verde", "galben"]).toContain(p.semafor);
    }
  });

  it("de_ce conține cel puțin o cifră", () => {
    for (const p of R().top) {
      expect(p.de_ce).toMatch(/\d/);
    }
  });

  it("combinația din buget nu depășește 10.000 €", () => {
    expect(R().combinatie.total_eur).toBeLessThanOrEqual(ECOU_FEST.buget_eur);
  });
});

describe("capcana Ritm Fest (c03): competitor recent", () => {
  const R = ruleaza();
  const c03 = () => gasit(R(), "c03");

  it("c03 e în top", () => {
    expect(R().top.map((p) => p.creator_id)).toContain("c03");
  });

  it("c03 are semafor galben și avertismentul competitor_recent", () => {
    expect(c03()?.semafor).toBe("galben");
    expect(c03()?.avertismente.map((a) => a.cod)).toContain("competitor_recent");
  });

  it("atenția pomenește Ritm Fest", () => {
    expect(c03()?.atentie).toContain("Ritm Fest");
  });
});

describe("capcana pariuri (c09): linie roșie", () => {
  const R = ruleaza();

  it("c09 e în exclusi cu motivul linie_rosie", () => {
    const exclusi = R().exclusi.filter((e) => e.creator_id === "c09");
    expect(exclusi).toHaveLength(1);
    expect(exclusi[0].motiv).toBe("linie_rosie");
  });

  it("c09 apare o singură dată în tot rezultatul, deși ar pica și la geografie", () => {
    const r = R();
    const aparitii = [...r.top, ...(r.semnalati ?? []), ...r.exclusi].filter((x) =>
      "creator_id" in x ? x.creator_id === "c09" : false,
    );
    expect(aparitii).toHaveLength(1);
  });

  it("textul sau dovada conțin „pariuri” sau citatul", () => {
    const e = R().exclusi.find((x) => x.creator_id === "c09");
    expect(e).toBeDefined();
    const sursa = `${e?.text} ${e?.dovada}`;
    expect(sursa.includes("pariuri") || sursa.includes("biletul de azi, cota 3,20")).toBe(true);
  });
});

describe("urmăritori cumpărați (c13): semafor roșu, nu în top", () => {
  const R = ruleaza();

  it("c13 nu e în top", () => {
    expect(R().top.map((p) => p.creator_id)).not.toContain("c13");
  });

  it("c13 e în semnalati cu semafor roșu (formula prin motor)", () => {
    const c13 = R().semnalati?.find((p) => p.creator_id === "c13");
    expect(c13).toBeDefined();
    expect(c13?.semafor).toBe("rosu");
  });
});

describe("profilurile live (c31–c35)", () => {
  const R = ruleaza();

  it("c31–c35 sunt în profiluri_live", () => {
    const ids = (R().profiluri_live ?? []).map((p) => p.creator_id);
    for (const id of LIVE) {
      expect(ids).toContain(id);
    }
  });

  it("c31–c35 nu au scor și nu apar în top, exclusi sau semnalati", () => {
    const r = R();
    for (const id of LIVE) {
      expect(r.top.map((p) => p.creator_id)).not.toContain(id);
      expect(r.exclusi.map((e) => e.creator_id)).not.toContain(id);
      expect(r.semnalati?.map((p) => p.creator_id) ?? []).not.toContain(id);
    }
  });
});

describe("după analiză", () => {
  it("c32 analizat intră în top înaintea lui c04 (doar ordinea)", () => {
    const creatori = CREATORI.map((c) => (c.id === "c32" ? analizat("c32") : c));
    const ordine = rezultat(creatori).top.map((p) => p.creator_id);
    expect(ordine).toContain("c32");
    expect(ordine).toContain("c04");
    expect(ordine.indexOf("c32")).toBeLessThan(ordine.indexOf("c04"));
  });

  it("c35 analizat are semafor verde (evaluat singur, fără filtrul de oraș)", () => {
    // c35 e din Iași: la Ecou Fest pică la geografie și nu intră în top 5, deci semaforul se verifică
    // pe el singur, cu brandul fără orașe țintă. Testul privește doar culoarea, nu clasamentul.
    const brand = { ...ECOU_FEST, public_tinta: { ...ECOU_FEST.public_tinta, orase: [] } };
    const r = potrivire(brand, [analizat("c35")], { azi: AZI });
    const c35 = gasit(r, "c35");
    expect(c35, "c35 trebuie să treacă filtrele și să aibă semafor").toBeDefined();
    expect(c35?.semafor).toBe("verde");
  });
});

describe("c19: cifre ascunse", () => {
  it("evaluat singur pe Instagram: semafor nu e roșu, er null, predicție din urmăritori × R, încredere nu e ridicată", () => {
    // c19 e doar pe Instagram, deci la Ecou Fest (TikTok) pică la platformă; îl verificăm pe un brand pe Instagram.
    const brand = { ...ECOU_FEST, platforme: ["instagram"], platforma_principala: "instagram" };
    const c19 = gasit(potrivire(brand, CREATORI.filter((c) => c.id === "c19"), { azi: AZI }), "c19");
    expect(c19, "c19 trebuie să treacă filtrele pe Instagram").toBeDefined();
    expect(c19?.semafor).not.toBe("rosu");
    expect(c19?.er).toBeNull();
    expect(c19?.predictie.vizualizari).not.toBeNull();
    expect(c19?.incredere).not.toBe("ridicata");
  });
});
