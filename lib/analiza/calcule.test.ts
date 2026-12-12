import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { CreatorMotor } from "../engine/intrari";
import {
  PRAG_TOXIC,
  citatExista,
  construiesteIntrare,
  normalizeazaText,
  pesteToxic,
  procenteComentarii,
  surseText,
  type EtichetaComentariu,
} from "./calcule";

type TexteFisier = Record<string, { comentarii: { eticheta: EtichetaComentariu }[] }>;

const texteBrute: unknown = JSON.parse(readFileSync(resolve(process.cwd(), "data/creatori/texte-live.json"), "utf-8"));
const texte = texteBrute as TexteFisier;

function creatorStub(id: string): CreatorMotor {
  return {
    id,
    handle: `@${id}`,
    nume_afisat: "Test",
    initiale: "T",
    nisa: "comedie",
    nisa_afisata: "test",
    oras: "București",
    platforme: { tiktok: 123456 },
    platforma_principala: "tiktok",
    urmaritori: 123456,
    vizualizari_medii: 77777,
    er: 6.5,
    q: 4,
    comentarii_generice: 20,
    audienta: {
      varsta: { "13-17": 5, "18-24": 50, "25-34": 30, "35-44": 10, "45+": 5 },
      gen: { B: 50, F: 50 },
      orase: [{ oras: "București", procent: 40 }],
    },
    urmaritori_lunari: [],
    viral_pe_luna: [],
    onorariu_eur: 4321,
    campanii: [],
    clipuri: [],
    exclusivitati: [],
    linii_rosii_proprii: [],
    live: true,
    amprenta: null,
  };
}

function procenteDin(id: string) {
  return procenteComentarii(texte[id].comentarii.map((c) => c.eticheta));
}

describe("procenteComentarii", () => {
  it("listă goală → toate 0", () => {
    expect(procenteComentarii([])).toEqual({ gen: 0, poz: 0, intre: 0, crit: 0, tox: 0 });
  });
  it("rotunjește la întreg", () => {
    expect(procenteComentarii(["gen", "poz", "poz"])).toEqual({ gen: 33, poz: 67, intre: 0, crit: 0, tox: 0 });
  });
  it("dă procentele exacte pe etichetele reale", () => {
    expect(procenteDin("c31").gen).toBe(20);
    expect(procenteDin("c32").gen).toBe(15);
    expect(procenteDin("c33").gen).toBe(20);
    expect(procenteDin("c34").gen).toBe(30);
    expect(procenteDin("c34").tox).toBe(35);
    expect(procenteDin("c35").gen).toBe(10);
  });
});

describe("pesteToxic", () => {
  it("pragul e 30, strict", () => {
    expect(PRAG_TOXIC).toBe(30);
    expect(pesteToxic(procenteDin("c34"))).toBe(true);
    expect(pesteToxic({ gen: 0, poz: 0, intre: 0, crit: 0, tox: 30 })).toBe(false);
    for (const id of ["c31", "c32", "c33", "c35"]) expect(pesteToxic(procenteDin(id))).toBe(false);
  });
});

describe("normalizeazaText", () => {
  it("litere mici, spații, ghilimele, punctuație la capete; diacriticele rămân", () => {
    expect(normalizeazaText("  „Vindecă   ANXIETATEA”! ")).toBe("vindecă anxietatea");
    expect(normalizeazaText("«Liniște»")).toBe("liniște");
    expect(normalizeazaText('"Ce\n\tfaci?"')).toBe("ce faci");
    expect(normalizeazaText("Șapte ore, țări")).toBe("șapte ore, țări");
  });
});

describe("citatExista", () => {
  const intrare = construiesteIntrare(creatorStub("c31"), texteBrute);
  const surse = surseText(intrare);

  it("găsește un citat real, indiferent de ghilimele și majuscule", () => {
    expect(citatExista("vindecă anxietatea", surse)).toBe(true);
    expect(citatExista("„Vindecă anxietatea.”", surse)).toBe(true);
  });
  it("nu găsește un citat inventat", () => {
    expect(citatExista("garantez vindecarea completă a depresiei", surse)).toBe(false);
  });
  it("citat sub 8 caractere → false", () => {
    expect(citatExista("anxiet", surse)).toBe(false);
    expect(citatExista("ok", ["ok"])).toBe(false);
  });
});

describe("construiesteIntrare", () => {
  it("c31: texte din fișier, fără cifre de performanță și fără etichete", () => {
    const intrare = construiesteIntrare(creatorStub("c31"), texteBrute);
    const json = JSON.stringify(intrare);
    expect(intrare.clipuri).toHaveLength(10);
    expect(intrare.comentarii).toHaveLength(20);
    expect(intrare.presa).toHaveLength(1);
    expect(intrare.clipuri[2].transcriere).toContain("CalmMax");
    for (const interzis of ["140000", "140K", "140.000", "vizualizari", "eticheta", "123456", "4321", "77777"]) {
      expect(json).not.toContain(interzis);
    }
    for (const c of intrare.comentarii) expect(Object.keys(c).sort()).toEqual(["nr", "text"]);
  });
  it("fără texte: ia descrierea clipurilor, comentarii și presă goale", () => {
    const creator = creatorStub("c40");
    creator.clipuri = [
      { id: "k1", data: "2026-11-01", format: "schiță", vizualizari: 99000, sponsorizat: "Fulger", intrebari_produs: 10, descriere: "Skit despre sesiune" },
    ];
    const intrare = construiesteIntrare(creator);
    expect(intrare.clipuri).toEqual([{ nr: 1, titlu: "Skit despre sesiune", transcriere: null, sponsorizat: "Fulger" }]);
    expect(intrare.comentarii).toEqual([]);
    expect(intrare.presa).toEqual([]);
    expect(JSON.stringify(intrare)).not.toContain("99000");
  });
  it("texte invalide sau ale altui creator → revine pe CreatorMotor", () => {
    expect(construiesteIntrare(creatorStub("c31"), "gunoi").comentarii).toEqual([]);
    expect(construiesteIntrare(creatorStub("c31"), { c31: { clipuri: 5 } }).presa).toEqual([]);
    expect(construiesteIntrare(creatorStub("c99"), texteBrute).comentarii).toEqual([]);
  });
  it("acceptă și intrarea unui singur creator", () => {
    const doarC32 = (texteBrute as Record<string, unknown>).c32;
    expect(construiesteIntrare(creatorStub("c32"), doarC32).comentarii).toHaveLength(20);
  });
});
