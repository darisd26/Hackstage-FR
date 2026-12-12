import { describe, expect, it } from "vitest";
import mockSse from "@/data/mock-sse.json";
import type { EvenimentProgres } from "@/lib/types";
import { evenimenteMock, type ScenariuMock } from "./mock";
import {
  coadaLenta,
  esteLent,
  numarGata,
  pasCurent,
  pasEsuat,
  reduce,
  stareInitiala,
  type StareControl,
} from "./stare";

const BAZA = (mockSse as unknown as { analiza_creator: EvenimentProgres[] }).analiza_creator;

function aplica(evs: EvenimentProgres[], acum = 0): StareControl {
  return evs.reduce((s, e) => reduce(s, { tip: "eveniment", eveniment: e, acum }), stareInitiala("analiza_creator", 0));
}

function scenariu(s: ScenariuMock) {
  return aplica(evenimenteMock(s));
}

describe("stare inițială", () => {
  it("are cei 6 pași ai analizei, în ordinea din contract, toți în așteptare", () => {
    const s = stareInitiala("analiza_creator", 0);
    expect(s.faza).toBe("in_coada");
    expect(s.pasi.map((p) => p.eticheta)).toEqual([
      "Citesc profilul",
      "Public",
      "Valori",
      "Linii roșii",
      "Verific riscurile",
      "Scriu raportul",
    ]);
    expect(s.pasi.every((p) => p.stare === "asteapta")).toBe(true);
  });
});

describe("succesiunea pașilor din mock-sse.json", () => {
  it("bifează pașii pe rând, în ordine", () => {
    let s = stareInitiala("analiza_creator", 0);
    const gataLa: string[] = [];
    for (const e of BAZA) {
      s = reduce(s, { tip: "eveniment", eveniment: e, acum: 0 });
      if (e.stare_pas === "gata") gataLa.push(e.pas);
      // niciodată doi pași în lucru în același timp
      expect(s.pasi.filter((p) => p.stare === "in_lucru").length).toBeLessThanOrEqual(1);
    }
    expect(gataLa).toEqual(["citire_profil", "public", "valori", "linii_rosii", "investigator", "sinteza"]);
    expect(s.faza).toBe("gata");
    expect(numarGata(s)).toBe(6);
  });

  it("după primul eveniment jobul e în lucru, iar pasul curent e primul", () => {
    const s = aplica(BAZA.slice(0, 1));
    expect(s.faza).toBe("in_lucru");
    expect(pasCurent(s)?.cheie).toBe("citire_profil");
  });

  it("păstrează mesajul pasului terminat și modelul folosit", () => {
    const s = aplica(BAZA.slice(0, 4));
    const pub = s.pasi.find((p) => p.cheie === "public");
    expect(pub?.stare).toBe("gata");
    expect(pub?.mesaj).toContain("72%");
    expect(pub?.model).toBe("claude-haiku-5-5");
  });
});

describe("stări de eroare", () => {
  it("reîncercare: pasul trece prin „reincerc” și numără încercările", () => {
    const evs = evenimenteMock("reincerc");
    const laReincercare = aplica(evs.slice(0, evs.findIndex((e) => e.stare_pas === "reincerc") + 1));
    expect(pasCurent(laReincercare)?.stare).toBe("reincerc");
    const final = aplica(evs);
    expect(final.faza).toBe("gata");
    expect(final.pasi.find((p) => p.cheie === "investigator")?.reincercari).toBe(1);
  });

  it("pas eșuat: jobul merge mai departe și se termină „gata”", () => {
    const s = scenariu("pas-esuat");
    expect(pasEsuat(s)?.cheie).toBe("investigator");
    expect(s.faza).toBe("gata");
    expect(s.pasi.find((p) => p.cheie === "sinteza")?.stare).toBe("gata");
  });

  it("job eșuat: se oprește și ignoră evenimentele care ar veni după", () => {
    const s = scenariu("job-esuat");
    expect(s.faza).toBe("esuat");
    expect(pasEsuat(s)?.mesaj).toBe("Nu pot citi profilul.");
    const dupa = reduce(s, { tip: "eveniment", eveniment: BAZA[2]!, acum: 5 });
    expect(dupa).toBe(s);
  });

  it("stare_job (după ce SSE a renunțat) închide jobul, o singură dată", () => {
    const s = reduce(aplica(BAZA.slice(0, 3)), { tip: "stare_job", stare: "gata", acum: 9 });
    expect(s.faza).toBe("gata");
    expect(reduce(s, { tip: "stare_job", stare: "esuat", acum: 10 }).faza).toBe("gata");
  });
});

describe("AI lent și coadă lungă", () => {
  it("AI lent apare doar după prag, doar cât jobul e în lucru", () => {
    const s = aplica(BAZA.slice(0, 9), 1000); // investigator în lucru
    expect(esteLent(s, 1000 + 24_999, 25_000).lent).toBe(false);
    const lent = esteLent(s, 1000 + 30_000, 25_000);
    expect(lent.lent).toBe(true);
    expect(lent.pas?.cheie).toBe("investigator");
    expect(lent.secunde).toBe(30);
    expect(esteLent(scenariu("ok"), 999_999, 25_000).lent).toBe(false);
  });

  it("un eveniment nou resetează cronometrul de AI lent", () => {
    const s = aplica(BAZA.slice(0, 9), 1000);
    const s2 = reduce(s, { tip: "eveniment", eveniment: BAZA[9]!, acum: 40_000 });
    expect(esteLent(s2, 41_000, 25_000).lent).toBe(false);
  });

  it("coada lungă: doar în „in_coada”, după prag", () => {
    const s = stareInitiala("analiza_creator", 0);
    expect(coadaLenta(s, 19_000, 20_000).lenta).toBe(false);
    expect(coadaLenta(s, 21_000, 20_000)).toEqual({ lenta: true, secunde: 21 });
    expect(coadaLenta(aplica(BAZA.slice(0, 1)), 99_000, 20_000).lenta).toBe(false);
  });
});
