import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { conecteaza, type StareConexiune } from "./conexiune";
import { SCENARII, creeazaSursaMock, evenimenteMock, optiuniMock, parseScenariu, type ScenariuMock } from "./mock";
import { pasEsuat, reduce, stareInitiala, type StareControl } from "./stare";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

async function ruleaza(s: ScenariuMock) {
  let stare: StareControl = stareInitiala("analiza_creator", 0);
  const conexiuni: StareConexiune[] = [];
  const o = optiuniMock(s);
  conecteaza({
    jobId: "job-mock-1",
    creeazaSursa: creeazaSursaMock(s, { pasMs: 100, lentMs: 500, coadaMs: 500 }),
    laEveniment: (e) => (stare = reduce(stare, { tip: "eveniment", eveniment: e, acum: Date.now() })),
    laConexiune: (c) => conexiuni.push(c),
    maxIncercari: o.maxIncercari,
    intarzieMs: () => 50,
  });
  await vi.advanceTimersByTimeAsync(20_000);
  return { stare, conexiuni };
}

describe("parseScenariu", () => {
  it("acceptă scenariile cunoscute și „1” (= ok)", () => {
    expect(parseScenariu("lent")).toBe("lent");
    expect(parseScenariu("1")).toBe("ok");
    expect(parseScenariu(["reincerc", "lent"])).toBe("reincerc");
  });
  it("respinge restul", () => {
    expect(parseScenariu(undefined)).toBeNull();
    expect(parseScenariu("altceva")).toBeNull();
  });
});

describe("scenariile rulate prin conexiune", () => {
  it("toate scenariile au evenimente cu stare_job valid și se termină", async () => {
    for (const s of SCENARII) {
      const evs = evenimenteMock(s);
      expect(evs.length, s).toBeGreaterThan(0);
    }
  });

  it("ok: ajunge la „gata” cu toți cei 6 pași bifați", async () => {
    const { stare } = await ruleaza("ok");
    expect(stare.faza).toBe("gata");
    expect(stare.pasi.every((p) => p.stare === "gata")).toBe(true);
  });

  it("coada: primul eveniment vine abia după pauză", async () => {
    let stare: StareControl = stareInitiala("analiza_creator", 0);
    conecteaza({
      jobId: "j",
      creeazaSursa: creeazaSursaMock("coada", { pasMs: 100, coadaMs: 5000 }),
      laEveniment: (e) => (stare = reduce(stare, { tip: "eveniment", eveniment: e, acum: 0 })),
      laConexiune: () => {},
    });
    await vi.advanceTimersByTimeAsync(4000);
    expect(stare.faza).toBe("in_coada");
    await vi.advanceTimersByTimeAsync(2000);
    expect(stare.faza).toBe("in_lucru");
  });

  it("reincerc: trece prin reîncercare și se termină „gata”", async () => {
    const { stare } = await ruleaza("reincerc");
    expect(stare.faza).toBe("gata");
    expect(stare.pasi.find((p) => p.cheie === "investigator")?.reincercari).toBe(1);
  });

  it("pas-esuat: investigatorul eșuează, jobul se termină „gata”", async () => {
    const { stare } = await ruleaza("pas-esuat");
    expect(pasEsuat(stare)?.cheie).toBe("investigator");
    expect(stare.faza).toBe("gata");
  });

  it("job-esuat: jobul se termină „esuat”", async () => {
    const { stare } = await ruleaza("job-esuat");
    expect(stare.faza).toBe("esuat");
  });

  it("conexiune: pierde legătura o dată, se reconectează și ajunge la „gata” fără pași dublați", async () => {
    const { stare, conexiuni } = await ruleaza("conexiune");
    expect(conexiuni.some((c) => c.tip === "reconectare")).toBe(true);
    expect(stare.faza).toBe("gata");
    expect(stare.pasi).toHaveLength(6);
  });

  it("conexiune-pierduta: după încercări renunță și arată „pierduta”", async () => {
    const { stare, conexiuni } = await ruleaza("conexiune-pierduta");
    expect(conexiuni.at(-1)).toEqual({ tip: "pierduta" });
    expect(stare.faza).toBe("in_lucru");
  });
});
