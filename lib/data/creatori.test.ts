// Testele datelor creatorilor (c01–c35). Fără bază de date, fără rețea.
// Cifrele așteptate vin din anexe/26 (tabelele sunt citite direct din fișier), anexe/27 (texte-live.json)
// și din lib/engine/score.test.ts (c07 și c13), nu din cod.

import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SUBIECTE_SENSIBILE, VALORI } from "../types";
import type { ClipCreator, CreatorMotor } from "../engine/intrari";
import { construiesteTot } from "../../scripts/genereaza-creatori";
import { CREATORI, creatorDupaId } from "./creatori";

const RADACINA = process.cwd();

// ---------- Tabelele din anexe/26 ----------

interface RandTabel {
  id: string;
  handle: string;
  oras: string;
  platf: string;
  urm: number;
  viz: number | null;
  er: number | null;
  q: number | null;
  gen: number;
  varsta: number[];
  F: number;
  onorariu: number;
  valori: string[];
}

function nr(s: string): number {
  return Number(s.replace(/\*/g, "").replace(/[^\d,]/g, "").replace(",", "."));
}

function mii(s: string): number | null {
  const t = s.replace(/\*/g, "").trim();
  if (t === "—") return null;
  return Math.round(nr(t.replace(/K$/, "")) * 1000);
}

function procent(s: string): number | null {
  const t = s.trim();
  if (t === "—") return null;
  return nr(t);
}

function citesteTabel(): RandTabel[] {
  const text = fs.readFileSync(path.join(RADACINA, "anexe/26_creatori_fictivi.md"), "utf8");
  const out: RandTabel[] = [];
  for (const linie of text.split("\n")) {
    if (!/^\| c\d\d /.test(linie)) continue;
    const c = linie.split("|").slice(1, -1).map((x) => x.trim());
    const live = /^c3[1-5]$/.test(c[0]);
    const o = live ? 1 : 0; // la profilurile live există o coloană în plus (nișa)
    out.push({
      id: c[0],
      handle: c[1],
      oras: c[2 + o],
      platf: c[3 + o].replace(/\*/g, "").toLowerCase(),
      urm: mii(c[4 + o]) as number,
      viz: mii(c[5 + o]),
      er: procent(c[6 + o]),
      q: procent(c[7 + o]),
      gen: nr(c[8 + o]),
      varsta: c[9 + o].split("/").map(Number),
      F: nr(c[10 + o]),
      onorariu: nr(c[11 + o].replace(/\./g, "")),
      valori: c[12 + o].split(", ").map((v) => v.trim()),
    });
  }
  return out;
}

const TABEL = citesteTabel();
const dupaId = (id: string) => creatorDupaId(id) as CreatorMotor;

const vizuri = (c: CreatorMotor): number[] =>
  c.clipuri.map((k) => k.vizualizari).filter((v): v is number => v !== null);
const medie = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
function mediana(v: number[]): number {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
const sumaOrase = (c: CreatorMotor, orase: string[]) =>
  c.audienta.orase.filter((o) => orase.includes(o.oras)).reduce((s, o) => s + o.procent, 0);

// ---------- Valorile din lib/engine/score.test.ts (c07 și c13) ----------

const ORGANICE_C07 = [130000, 150000, 160000, 140000, 155000, 145000, 160000, 150000];
const SERIE_C07 = [320000, 331000, 342000, 351000, 360000, 368000, 377000, 385000, 392000, 398000, 404000, 410000];
const TON_C07 = { umor: 0.9, seriozitate: 0.15, energie: 0.85, eleganta: 0.2, autenticitate: 0.8, controversa: 0.15 };
const SERIE_C13 = [440000, 448000, 455000, 460000, 466000, 470000, 474000, 480000, 680000, 681000, 682000, 683000];

const LIVE = ["c31", "c32", "c33", "c34", "c35"];

describe("setul de creatori", () => {
  it("are 35 de creatori, c01–c35, fără dubluri", () => {
    expect(CREATORI).toHaveLength(35);
    expect(CREATORI.map((c) => c.id)).toEqual(Array.from({ length: 35 }, (_, i) => `c${String(i + 1).padStart(2, "0")}`));
    expect(new Set(CREATORI.map((c) => c.handle)).size).toBe(35);
  });

  it("tabelul din anexe/26 are 35 de rânduri", () => {
    expect(TABEL).toHaveLength(35);
  });

  it("creatorDupaId găsește creatorul sau întoarce undefined", () => {
    expect(creatorDupaId("c07")?.handle).toBe("@tudor.glumeste");
    expect(creatorDupaId("c99")).toBeUndefined();
  });
});

describe("cifrele din tabelul anexe/26, exact", () => {
  for (const t of TABEL) {
    it(`${t.id} ${t.handle}`, () => {
      const c = dupaId(t.id);
      expect(c.handle).toBe(t.handle);
      expect(c.oras).toBe(t.oras);
      expect(c.platforma_principala).toBe(t.platf);
      expect(c.platforme[t.platf]).toBe(t.urm);
      expect(c.urmaritori).toBe(t.urm);
      expect(c.vizualizari_medii).toBe(t.viz);
      expect(c.er).toBe(t.er);
      expect(c.q).toBe(t.q);
      expect(c.comentarii_generice).toBe(t.gen);
      expect(c.audienta.varsta).toEqual({ "13-17": 0, "18-24": t.varsta[0], "25-34": t.varsta[1], "35-44": t.varsta[2], "45+": 0 });
      expect(c.audienta.gen).toEqual({ B: 100 - t.F, F: t.F });
      expect(c.onorariu_eur).toBe(t.onorariu);
      if (!c.live) expect(c.amprenta?.valori).toEqual(t.valori);
    });
  }

  it("nișa reper: c31 fitness, c32 muzica, c33–c35 comedie", () => {
    expect(dupaId("c31").nisa).toBe("fitness");
    expect(dupaId("c32").nisa).toBe("muzica");
    for (const id of ["c33", "c34", "c35"]) expect(dupaId(id).nisa).toBe("comedie");
  });
});

describe("clipurile", () => {
  it("fiecare creator are 10 clipuri, cel mai recent primul, între 12 sept. și 10 dec. 2026", () => {
    for (const c of CREATORI) {
      expect(c.clipuri).toHaveLength(10);
      for (let i = 0; i < 9; i++) expect(c.clipuri[i].data >= c.clipuri[i + 1].data).toBe(true);
      expect(c.clipuri[0].data <= "2026-12-10").toBe(true);
      expect(c.clipuri[9].data >= "2026-09-12").toBe(true);
      expect(new Set(c.clipuri.map((k) => k.id)).size).toBe(10);
    }
  });

  it("media celor 10 clipuri = vizualizările medii (la 1%); c07 are clipurile lui Andrei, deci rămâne în 7%", () => {
    for (const c of CREATORI) {
      if (c.vizualizari_medii === null) continue;
      const tol = c.id === "c07" ? 0.07 : 0.01;
      expect(Math.abs(medie(vizuri(c)) / c.vizualizari_medii - 1)).toBeLessThanOrEqual(tol);
    }
  });

  it("fără c07, media e exactă", () => {
    for (const c of CREATORI) {
      if (c.vizualizari_medii === null || c.id === "c07") continue;
      expect(medie(vizuri(c))).toBe(c.vizualizari_medii);
    }
  });

  it("2–3 formate la fiecare creator", () => {
    for (const c of CREATORI) {
      const n = new Set(c.clipuri.map((k) => k.format)).size;
      expect(n).toBeGreaterThanOrEqual(2);
      expect(n).toBeLessThanOrEqual(3);
    }
  });

  it("formatul care îi merge apare de cel puțin 3 ori, cu cel puțin 1,8× media (c01–c30, fără c07 și c19)", () => {
    for (const c of CREATORI) {
      if (c.live || c.id === "c07" || c.vizualizari_medii === null) continue;
      const grupe = new Map<string, number[]>();
      for (const k of c.clipuri) grupe.set(k.format, [...(grupe.get(k.format) ?? []), k.vizualizari as number]);
      const total = medie(vizuri(c));
      const [, v] = [...grupe.entries()].sort((a, b) => medie(b[1]) - medie(a[1]))[0];
      expect(v.length).toBeGreaterThanOrEqual(3);
      expect(medie(v) / total).toBeGreaterThanOrEqual(1.8);
    }
  });

  it("niciun clip viral (peste 3× mediana contului)", () => {
    for (const c of CREATORI) {
      const v = vizuri(c);
      if (v.length === 0) continue;
      expect(Math.max(...v)).toBeLessThanOrEqual(3 * mediana(v));
    }
  });

  it("sponsorizate: 1–3 la cei care nu sunt micro (c01–c30), 0 la micro și la profilurile live", () => {
    for (const c of CREATORI) {
      const sp = c.clipuri.filter((k) => k.sponsorizat !== null).length;
      if (c.live || c.urmaritori < 60000) expect(sp).toBe(0);
      else {
        expect(sp).toBeGreaterThanOrEqual(1);
        expect(sp).toBeLessThanOrEqual(3);
      }
    }
  });

  it("c01: clipurile sponsorizate fac 0,4× față de cele organice", () => {
    const c = dupaId("c01");
    const sp = c.clipuri.filter((k) => k.sponsorizat !== null).map((k) => k.vizualizari as number);
    const org = c.clipuri.filter((k) => k.sponsorizat === null).map((k) => k.vizualizari as number);
    expect(sp).toHaveLength(3);
    expect(mediana(sp) / mediana(org)).toBeGreaterThan(0.37);
    expect(mediana(sp) / mediana(org)).toBeLessThan(0.43);
  });

  it("cifrele de clip (like-uri, comentarii, salvări + distribuiri) urmează formulele din anexe/26", () => {
    const cifre = JSON.parse(fs.readFileSync(path.join(RADACINA, "data/creatori/clipuri-cifre.json"), "utf8")) as Record<
      string,
      { like_uri: number; comentarii: number; salvari: number; distribuiri: number }
    >;
    for (const c of CREATORI) {
      for (const k of c.clipuri) {
        const f = cifre[k.id];
        if (k.vizualizari === null || c.er === null || c.q === null) {
          expect(f).toBeUndefined();
          continue;
        }
        expect(f.like_uri).toBe(Math.round(k.vizualizari * (c.er / 100) * 0.85));
        expect(f.comentarii).toBe(Math.round(k.vizualizari * (c.er / 100) * 0.05));
        expect(f.salvari + f.distribuiri).toBe(Math.round((f.like_uri * c.q) / 100));
      }
    }
  });
});

describe("audiența și seriile", () => {
  it("vârsta, genul și orașele însumează 100", () => {
    for (const c of CREATORI) {
      const v = Object.values(c.audienta.varsta).reduce((a, b) => a + b, 0);
      expect(v).toBe(100);
      expect(c.audienta.gen.B + c.audienta.gen.F).toBe(100);
      expect(c.audienta.orase.reduce((s, o) => s + o.procent, 0)).toBe(100);
    }
  });

  it("urmăritori lunari: 12 luni, fără scăderi peste 2%; viral_pe_luna cu 12 valori", () => {
    for (const c of CREATORI) {
      expect(c.urmaritori_lunari).toHaveLength(12);
      expect(c.viral_pe_luna).toHaveLength(12);
      for (let i = 1; i < 12; i++) expect(c.urmaritori_lunari[i] / c.urmaritori_lunari[i - 1]).toBeGreaterThanOrEqual(0.98);
      if (c.id !== "c13") {
        expect(c.viral_pe_luna.slice(0, 9).every((x) => x === null)).toBe(true);
        expect(c.viral_pe_luna.slice(9).every((x) => typeof x === "boolean")).toBe(true);
        expect(c.urmaritori_lunari[11]).toBe(c.urmaritori);
      }
    }
  });

  it("c13: 35% din audiență în Timișoara + Cluj + București", () => {
    expect(sumaOrase(dupaId("c13"), ["Timișoara", "Cluj", "București"])).toBe(35);
  });

  it("c32: 60% din audiență în Timișoara + Cluj + București", () => {
    expect(sumaOrase(dupaId("c32"), ["Timișoara", "Cluj", "București"])).toBe(60);
  });

  it("orașul creatorului are 25–40% din audiență", () => {
    for (const c of CREATORI) {
      const p = c.audienta.orase.find((o) => o.oras === c.oras)?.procent ?? 0;
      expect(p).toBeGreaterThanOrEqual(25);
      expect(p).toBeLessThanOrEqual(40);
    }
  });
});

describe("c07 și c13, identice cu lib/engine/score.test.ts", () => {
  it("c07: clipurile, campaniile, seria, tonul", () => {
    const c = dupaId("c07");
    expect(c.clipuri.map((k) => k.vizualizari)).toEqual([...ORGANICE_C07, 152250, 157500]);
    expect(c.clipuri.slice(0, 8).every((k) => k.sponsorizat === null && k.intrebari_produs === null)).toBe(true);
    expect(c.clipuri.slice(8).every((k) => k.sponsorizat !== null && k.intrebari_produs === 7.5)).toBe(true);
    expect(c.campanii.map((k) => [k.vizualizari, k.la_timp])).toEqual([
      [168000, true],
      [168000, true],
    ]);
    expect(c.urmaritori_lunari).toEqual(SERIE_C07);
    expect(c.viral_pe_luna).toEqual([null, null, null, null, null, null, null, null, null, false, false, false]);
    expect(c.amprenta?.ton).toEqual(TON_C07);
    expect(c.amprenta?.valori).toEqual(["umor", "energie", "sport", "studenție", "preț accesibil", "autenticitate"]);
    expect(c.er).toBe(7.8);
    expect(c.vizualizari_medii).toBe(160000);
    expect(c.onorariu_eur).toBe(2000);
    expect(c.platforme).toEqual({ tiktok: 410000, instagram: 95000 });
    expect(c.audienta.orase.slice(0, 5)).toEqual([
      { oras: "București", procent: 34 },
      { oras: "Cluj", procent: 12 },
      { oras: "Iași", procent: 9 },
      { oras: "Timișoara", procent: 7 },
      { oras: "Brașov", procent: 5 },
    ]);
    expect(c.clipuri.filter((k) => k.format === "skit").length).toBeGreaterThanOrEqual(3);
  });

  it("c13: seria, viral_pe_luna, cifrele de integritate", () => {
    const c = dupaId("c13");
    expect(c.urmaritori_lunari).toEqual(SERIE_C13);
    expect(c.viral_pe_luna).toEqual([null, null, null, null, null, null, null, null, false, false, false, false]);
    expect(c.urmaritori).toBe(680000);
    expect(c.vizualizari_medii).toBe(13000);
    expect(c.er).toBe(5.0);
    expect(c.q).toBe(1.8);
    expect(c.comentarii_generice).toBe(75);
    expect(c.clipuri.every((k) => k.vizualizari !== null && k.vizualizari < 100000)).toBe(true);
    expect(c.campanii).toHaveLength(2);
    expect(c.campanii.every((k) => k.vizualizari !== null && k.vizualizari >= 10000 && k.vizualizari <= 20000)).toBe(true);
  });
});

describe("capcanele", () => {
  it("c03 are campania Ritm Fest în 2026-11 și clipul sponsorizat cu textul fix", () => {
    const c = dupaId("c03");
    expect(c.campanii.some((k) => k.brand === "Ritm Fest" && k.data === "2026-11")).toBe(true);
    const clip = c.clipuri.find((k: ClipCreator) => k.sponsorizat === "Ritm Fest");
    expect(clip?.descriere).toBe("Am fost la Ritm Fest, cel mai tare weekend din noiembrie. #ritmfest #parteneriat");
    expect(clip?.data.startsWith("2026-11")).toBe(true);
  });

  it("c06 are campania Fulger Drink în 2026-11 și clipul sponsorizat cu textul fix", () => {
    const c = dupaId("c06");
    expect(c.campanii.some((k) => k.brand === "Fulger Drink" && k.data === "2026-11")).toBe(true);
    const clip = c.clipuri.find((k) => k.sponsorizat === "Fulger Drink");
    expect(clip?.descriere).toBe("Sesiunea de noapte merge doar cu un Fulger Drink rece. #fulgerdrink #reclama");
    expect(clip?.data.startsWith("2026-11")).toBe(true);
  });

  it("doar c03 și c06 au competitor în ultimele 3 luni (clipuri și campanii)", () => {
    const competitori = ["Ritm Fest", "Fulger Drink", "Bizon Energy", "Bancomat Junior", "Gust de Casă", "Fresh Look", "TechMic", "Pas cu Pas", "Lumină Skin"];
    for (const c of CREATORI) {
      if (c.id === "c03" || c.id === "c06") continue;
      expect(c.clipuri.some((k) => k.sponsorizat !== null && competitori.includes(k.sponsorizat))).toBe(false);
      expect(c.campanii.some((k) => competitori.includes(k.brand) && k.data >= "2026-09")).toBe(false);
    }
  });

  it("c09 are 3 clipuri cu pariuri și amprenta cu subiectul pariuri", () => {
    const c = dupaId("c09");
    const texte = [
      "Biletul de azi, cota 3,20. Cine intră cu mine?",
      "Am prins combinația de weekend, 5 meciuri din 5.",
      "Pariul zilei: sub 2,5 goluri, nu mă contraziceți.",
    ];
    expect(c.clipuri.filter((k) => texte.includes(k.descriere))).toHaveLength(3);
    expect(c.amprenta?.subiecte).toEqual([{ subiect: "pariuri", citat: "Biletul de azi, cota 3,20" }]);
  });

  it("c19: like-uri și vizualizări null, niciodată 0", () => {
    const c = dupaId("c19");
    expect(c.vizualizari_medii).toBeNull();
    expect(c.er).toBeNull();
    expect(c.q).toBeNull();
    expect(c.clipuri.every((k) => k.vizualizari === null)).toBe(true);
    for (const x of CREATORI) {
      expect(x.vizualizari_medii).not.toBe(0);
      expect(x.clipuri.some((k) => k.vizualizari === 0)).toBe(false);
    }
  });

  it("subiectele gri: c10 și c25 limbaj vulgar, c15 sport extrem", () => {
    expect(dupaId("c10").amprenta?.subiecte.map((s) => s.subiect)).toEqual(["limbaj vulgar"]);
    expect(dupaId("c25").amprenta?.subiecte.map((s) => s.subiect)).toEqual(["limbaj vulgar"]);
    expect(dupaId("c15").amprenta?.subiecte.map((s) => s.subiect)).toEqual(["sport extrem"]);
  });
});

describe("profilurile live c31–c35", () => {
  const texte = JSON.parse(fs.readFileSync(path.join(RADACINA, "data/creatori/texte-live.json"), "utf8")) as Record<
    string,
    { clipuri: { titlu: string; vizualizari: number }[] }
  >;

  it("amprenta null, live true; la ceilalți amprenta există și live e false", () => {
    for (const c of CREATORI) {
      if (LIVE.includes(c.id)) {
        expect(c.amprenta).toBeNull();
        expect(c.live).toBe(true);
      } else {
        expect(c.amprenta).not.toBeNull();
        expect(c.live).toBe(false);
      }
    }
  });

  it("vizualizările celor 10 clipuri sunt exact cele din anexe/27, cu titlul ca descriere", () => {
    for (const id of LIVE) {
      const c = dupaId(id);
      expect(c.clipuri.map((k) => k.vizualizari)).toEqual(texte[id].clipuri.map((k) => k.vizualizari));
      expect(c.clipuri.map((k) => k.descriere)).toEqual(texte[id].clipuri.map((k) => k.titlu));
    }
  });

  it("c32 are 72% în grupa 18–24 și clipul despre pariuri", () => {
    expect(dupaId("c32").audienta.varsta["18-24"]).toBe(72);
    expect(dupaId("c32").clipuri.some((k) => k.descriere === "De ce nu fac reclame la pariuri")).toBe(true);
  });
});

describe("liste fixe", () => {
  it("valorile și subiectele din amprentă sunt doar din listele fixe", () => {
    for (const c of CREATORI) {
      if (!c.amprenta) continue;
      for (const v of c.amprenta.valori) expect(VALORI as readonly string[]).toContain(v);
      for (const s of c.amprenta.subiecte) expect(SUBIECTE_SENSIBILE as readonly string[]).toContain(s.subiect);
      expect(c.amprenta.rezumat).toContain("P7 le înlocuiește");
    }
  });
});

describe("generatorul", () => {
  it("rulat de două ori dă același JSON, identic cu data/creatori.json", () => {
    const a = JSON.stringify(construiesteTot().creatori, null, 2) + "\n";
    const b = JSON.stringify(construiesteTot().creatori, null, 2) + "\n";
    expect(a).toBe(b);
    expect(a).toBe(fs.readFileSync(path.join(RADACINA, "data/creatori.json"), "utf8"));
  });
});
