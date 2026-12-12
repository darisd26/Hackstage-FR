// Testele formulei. Valorile așteptate vin din anexe/03_scor.md (exemplul calculat și tabelul c07 / c13),
// nu din cod. Fără AI, fără rețea.

import { describe, expect, it } from "vitest";
import { REPERE } from "./reper";
import {
  calculeazaScor,
  componentaB,
  componentaI,
  credibilitate,
  istoric,
  procentInOraseTinta,
  type IntrariBrand,
  type IntrariCreator,
} from "./score";
import { calculeazaSemne, s1SaltFaraMotiv } from "./signals";

// Brandul de test din anexe/03: energizant fără zahăr, 18–24 80% / 25–34 20%, 55% B, București + Cluj, 8.000 €.
// Valorile din exemplul din 03, tonul din radarul din anexe/18 (diferența medie 0,075 ≈ 0,08).
const brandTest: IntrariBrand = {
  public_tinta: {
    varsta: { "13-17": 0, "18-24": 80, "25-34": 20, "35-44": 0, "45+": 0 },
    gen: { B: 55, F: 45 },
  },
  valori: ["energie", "umor", "sport", "studenție", "preț accesibil", "sănătate"],
  ton: { umor: 0.8, seriozitate: 0.2, energie: 0.9, eleganta: 0.3, autenticitate: 0.7, controversa: 0.1 },
  buget_eur: 8000,
};

// c07 @tudor.glumeste, cu intrările din anexe/02 (cazuri speciale) și anexe/03 (exemplul calculat).
const orase07 = [
  { oras: "București", procent: 34 },
  { oras: "Cluj", procent: 12 },
  { oras: "Iași", procent: 9 },
  { oras: "Timișoara", procent: 7 },
  { oras: "Brașov", procent: 5 },
];
// 10 clipuri: 2 sponsorizate la 1,05× mediana organicelor, cu 7,5% întrebări despre produs.
const organice07 = [130000, 150000, 160000, 140000, 155000, 145000, 160000, 150000];
const c07: IntrariCreator = {
  audienta: {
    varsta: { "13-17": 8, "18-24": 70, "25-34": 17, "35-44": 4, "45+": 1 },
    gen: { B: 58, F: 42 },
  },
  procent_orase_tinta: procentInOraseTinta(orase07, ["București", "Cluj"]),
  valori: ["umor", "energie", "sport", "studenție", "preț accesibil", "autenticitate"],
  ton: { umor: 0.9, seriozitate: 0.15, energie: 0.85, eleganta: 0.2, autenticitate: 0.8, controversa: 0.15 },
  er: 7.8,
  vizualizari_medii: 160000,
  onorariu_eur: 2000,
  campanii: [
    { vizualizari: 168000, la_timp: true },
    { vizualizari: 168000, la_timp: true },
  ],
  clipuri: [
    ...organice07.map((v) => ({ vizualizari: v, sponsorizat: false, intrebari_produs: null })),
    { vizualizari: 152250, sponsorizat: true, intrebari_produs: 7.5 },
    { vizualizari: 157500, sponsorizat: true, intrebari_produs: 7.5 },
  ],
  semne: {
    // creștere lină, 1–6% pe lună, nicio scădere
    urmaritori_lunari: [320000, 331000, 342000, 351000, 360000, 368000, 377000, 385000, 392000, 398000, 404000, 410000],
    viral_pe_luna: [null, null, null, null, null, null, null, null, null, false, false, false],
    urmaritori: 410000,
    salvari_distribuiri_pe_like: 17,
    comentarii_generice: 20,
  },
  subiecte_gri: 0,
  competitor_recent: false,
};

// c13 @fitcuvlad (fitness), urmăritori cumpărați: tabelul din anexe/03, pasul 2b.
const c13Semne = {
  // 480K → 680K în octombrie (+42%), fără clip viral; apoi stagnează
  urmaritori_lunari: [440000, 448000, 455000, 460000, 466000, 470000, 474000, 480000, 680000, 681000, 682000, 683000],
  viral_pe_luna: [null, null, null, null, null, null, null, null, false, false, false, false] as (boolean | null)[],
  urmaritori: 680000,
  vizualizari_medii: 13000,
  er: 5.0,
  salvari_distribuiri_pe_like: 1.8,
  comentarii_generice: 75,
};

describe("exemplul de referință din anexe/03: c07 × brandul de test", () => {
  const r = calculeazaScor(brandTest, c07, REPERE.comedie);

  it("scorul iese 90 ± 1", () => {
    expect(r.scor).toBeGreaterThanOrEqual(89);
    expect(r.scor).toBeLessThanOrEqual(91);
    expect(r.scor_exact).toBeCloseTo(90.2, 0);
  });

  it("componentele ies ca în tabel", () => {
    expect(r.detalii.varsta).toBeCloseTo(0.87, 2);
    expect(r.detalii.gen).toBeCloseTo(0.97, 2);
    expect(r.detalii.geografie).toBeCloseTo(0.92, 2);
    expect(r.componente.A).toBeCloseTo(0.905, 3); // 0,91 rotunjit în tabel
    expect(r.detalii.valori_comune).toEqual(["energie", "umor", "sport", "studenție", "preț accesibil"]);
    expect(r.componente.V).toBeCloseTo(0.87, 2);
    expect(r.detalii.implicare).toBeCloseTo(0.78, 2);
    expect(r.detalii.istoric).toBeCloseTo(0.85, 2);
    expect(r.detalii.credibilitate).toBeCloseTo(0.85, 2);
    expect(r.componente.P).toBeCloseTo(0.815, 3);
    expect(r.componente.I).toBe(1);
    expect(r.componente.B).toBe(1);
  });

  it("c07 are S = 0, I = 1,00 și semafor verde", () => {
    expect(r.detalii.S).toBe(0);
    expect(r.semafor).toBe("verde");
    expect(r.multiplicator).toBe(1);
    expect(r.avertismente).toEqual([]);
    expect(r.semne_afisate).toEqual([]);
  });
});

describe("c13: urmăritori cumpărați", () => {
  const semne = calculeazaSemne(c13Semne, REPERE.fitness);

  it("semnele ies ca în tabelul din anexe/03", () => {
    expect(semne.semne.s1).toBe(1);
    expect(semne.semne.s2).toBe(1);
    expect(semne.semne.s3).toBe(0);
    expect(semne.semne.s4).toBeCloseTo(0.76, 2);
    expect(semne.semne.s5).toBeCloseTo(0.9, 2);
    expect(semne.semne.s6).toBe(0);
  });

  it("S ≈ 0,76 (± 0,05) și I ≈ 0,55", () => {
    expect(semne.S).toBeGreaterThan(0.71);
    expect(semne.S).toBeLessThan(0.81);
    expect(componentaI(semne.S, 0).I).toBeCloseTo(0.55, 1);
  });

  it("în scor: semafor roșu, × 0,7, semnele afișate cel mai puternic primul", () => {
    const c13: IntrariCreator = {
      ...c07,
      er: c13Semne.er,
      vizualizari_medii: c13Semne.vizualizari_medii,
      semne: c13Semne,
    };
    const r = calculeazaScor(brandTest, c13, REPERE.fitness);
    expect(r.semafor).toBe("rosu");
    expect(r.multiplicator).toBe(0.7);
    expect(r.semne_afisate.map((s) => s.cod)).toEqual(["s1", "s2", "s5", "s4"]);
  });
});

describe("semnul s1", () => {
  const lunar = [100, 101, 102, 140]; // +37% în ultima lună
  it("e 0 dacă în luna saltului e un clip viral", () => {
    expect(s1SaltFaraMotiv(lunar, [null, null, null, true])).toBe(0);
  });
  it("se înjumătățește dacă luna e mai veche decât clipurile", () => {
    expect(s1SaltFaraMotiv(lunar, [null, null, null, null])).toBe(0.5);
  });
});

describe("cifre ascunse (like-uri și vizualizări)", () => {
  it("sub 3 semne calculabile: S necunoscut = 0,15, semafor cel mult galben, nu roșu", () => {
    const ascuns: IntrariCreator = {
      ...c07,
      er: null,
      vizualizari_medii: null,
      clipuri: c07.clipuri.map((c) => ({ ...c, vizualizari: null })),
      semne: { ...c07.semne, salvari_distribuiri_pe_like: null, comentarii_generice: null },
    };
    const r = calculeazaScor(brandTest, ascuns, REPERE.fashion);
    expect(r.detalii.S_necunoscut).toBe(true);
    expect(r.detalii.S).toBe(0.15);
    expect(r.detalii.implicare).toBeNull();
    expect(r.semafor).toBe("galben");
    expect(r.avertismente).toContain("date_incomplete");
  });
});

describe("semaforul galben", () => {
  it("competitorul recent dă galben și × 0,9", () => {
    const r = calculeazaScor(brandTest, { ...c07, competitor_recent: true }, REPERE.comedie);
    expect(r.semafor).toBe("galben");
    expect(r.multiplicator).toBe(0.9);
    expect(r.avertismente).toContain("competitor_recent");
  });
  it("un subiect gri: G = 0,5, I = 0,8, galben", () => {
    const r = calculeazaScor(brandTest, { ...c07, subiecte_gri: 1 }, REPERE.comedie);
    expect(r.detalii.G).toBe(0.5);
    expect(r.componente.I).toBeCloseTo(0.8, 5);
    expect(r.semafor).toBe("galben");
  });
});

describe("B · bugetul", () => {
  it("sub 30% din buget dă 1, la 100% dă 0,3, la 65% dă 0,65", () => {
    expect(componentaB(2400, 8000).B).toBe(1);
    expect(componentaB(8000, 8000).B).toBeCloseTo(0.3, 5);
    expect(componentaB(5200, 8000).B).toBeCloseTo(0.65, 5);
  });
});

describe("P · istoricul și credibilitatea", () => {
  it("fără campanii și fără sponsorizate: valoarea neutră 0,5", () => {
    expect(istoric([], 1000)).toBe(0.5);
    expect(credibilitate([{ vizualizari: 100, sponsorizat: false, intrebari_produs: null }])).toBe(0.5);
  });
  it("reclamele slabe (0,4× față de organice) dau credibilitatea sub 0,4", () => {
    const clipuri = [
      ...[100, 100, 100, 100, 100, 100, 100].map((v) => ({ vizualizari: v, sponsorizat: false, intrebari_produs: null })),
      ...[40, 40, 40].map((v) => ({ vizualizari: v, sponsorizat: true, intrebari_produs: 2 })),
    ];
    expect(credibilitate(clipuri)).toBeLessThan(0.4);
  });
});
