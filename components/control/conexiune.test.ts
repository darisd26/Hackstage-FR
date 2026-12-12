import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { EvenimentProgres, StareJob } from "@/lib/types";
import { conecteaza, type CreeazaSursa, type HandlereSursa, type StareConexiune } from "./conexiune";

interface SursaFalsa {
  dupa: number;
  h: HandlereSursa;
  inchisa: boolean;
}

function fabrica() {
  const surse: SursaFalsa[] = [];
  const creeaza: CreeazaSursa = (_jobId, dupa, h) => {
    const s: SursaFalsa = { dupa, h, inchisa: false };
    surse.push(s);
    return {
      close() {
        s.inchisa = true;
      },
    };
  };
  return { surse, creeaza };
}

function ev(pas: string, stare_job: StareJob = "in_lucru"): EvenimentProgres {
  return {
    job_id: "j1",
    tip_job: "analiza_creator",
    pas,
    eticheta: pas,
    index: 1,
    total: 6,
    stare_pas: "in_lucru",
    stare_job,
    mesaj: null,
    model: null,
    timestamp: "2026-12-12T10:00:00+02:00",
  };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("conecteaza", () => {
  it("trimite evenimentele și ignoră duplicatele după id", () => {
    const { surse, creeaza } = fabrica();
    const primite: string[] = [];
    conecteaza({ jobId: "j1", creeazaSursa: creeaza, laEveniment: (e) => primite.push(e.pas), laConexiune: () => {} });
    surse[0]!.h.onEveniment(ev("a"), 1);
    surse[0]!.h.onEveniment(ev("a"), 1);
    surse[0]!.h.onEveniment(ev("b"), 2);
    expect(primite).toEqual(["a", "b"]);
  });

  it("la eroare se reconectează cu pauză și reia de la ultimul id", () => {
    const { surse, creeaza } = fabrica();
    const stari: StareConexiune[] = [];
    conecteaza({ jobId: "j1", creeazaSursa: creeaza, laEveniment: () => {}, laConexiune: (c) => stari.push(c) });
    surse[0]!.h.onEveniment(ev("a"), 1);
    surse[0]!.h.onEveniment(ev("b"), 2);
    surse[0]!.h.onEroare();
    expect(surse[0]!.inchisa).toBe(true);
    expect(stari.at(-1)).toEqual({ tip: "reconectare", incercare: 1, max: 5 });
    expect(surse).toHaveLength(1);
    vi.advanceTimersByTime(1000);
    expect(surse).toHaveLength(2);
    expect(surse[1]!.dupa).toBe(2);
    surse[1]!.h.onDeschis();
    expect(stari.at(-1)).toEqual({ tip: "ok" });
  });

  it("pauza crește la fiecare încercare eșuată", () => {
    const { surse, creeaza } = fabrica();
    conecteaza({ jobId: "j1", creeazaSursa: creeaza, laEveniment: () => {}, laConexiune: () => {} });
    surse[0]!.h.onEroare();
    vi.advanceTimersByTime(999);
    expect(surse).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(surse).toHaveLength(2);
    surse[1]!.h.onEroare();
    vi.advanceTimersByTime(1999);
    expect(surse).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(surse).toHaveLength(3);
  });

  it("la un eveniment terminal închide sursa și nu mai reconectează", () => {
    const { surse, creeaza } = fabrica();
    const primite: string[] = [];
    conecteaza({ jobId: "j1", creeazaSursa: creeaza, laEveniment: (e) => primite.push(e.pas), laConexiune: () => {} });
    surse[0]!.h.onEveniment(ev("sinteza", "gata"), 1);
    expect(surse[0]!.inchisa).toBe(true);
    surse[0]!.h.onEroare();
    surse[0]!.h.onEveniment(ev("x"), 2);
    vi.advanceTimersByTime(60_000);
    expect(surse).toHaveLength(1);
    expect(primite).toEqual(["sinteza"]);
  });

  it("după prea multe încercări renunță, apoi verifică starea jobului", async () => {
    const { surse, creeaza } = fabrica();
    const stari: StareConexiune[] = [];
    const stariJob: StareJob[] = [];
    conecteaza({
      jobId: "j1",
      creeazaSursa: creeaza,
      laEveniment: () => {},
      laConexiune: (c) => stari.push(c),
      laStareJob: (s) => stariJob.push(s),
      verificaStare: async () => "gata",
      maxIncercari: 2,
      intarzieMs: () => 10,
    });
    surse[0]!.h.onEroare();
    vi.advanceTimersByTime(10);
    surse[1]!.h.onEroare();
    vi.advanceTimersByTime(10);
    surse[2]!.h.onEroare();
    expect(stari.some((c) => c.tip === "pierduta")).toBe(true);
    await vi.advanceTimersByTimeAsync(0);
    expect(stariJob).toEqual(["gata"]);
    expect(stari.at(-1)).toEqual({ tip: "ok" });
  });

  it("reincearca() redeschide sursa de la ultimul id, cu contorul resetat", () => {
    const { surse, creeaza } = fabrica();
    const c = conecteaza({
      jobId: "j1",
      creeazaSursa: creeaza,
      laEveniment: () => {},
      laConexiune: () => {},
      maxIncercari: 1,
      intarzieMs: () => 10,
    });
    surse[0]!.h.onEveniment(ev("a"), 7);
    surse[0]!.h.onEroare();
    vi.advanceTimersByTime(10);
    surse[1]!.h.onEroare(); // depășește maximul: pierdută
    c.reincearca();
    expect(surse).toHaveLength(3);
    expect(surse[2]!.dupa).toBe(7);
  });

  it("inchide() oprește tot, inclusiv reconectarea planificată", () => {
    const { surse, creeaza } = fabrica();
    const c = conecteaza({ jobId: "j1", creeazaSursa: creeaza, laEveniment: () => {}, laConexiune: () => {} });
    surse[0]!.h.onEroare();
    c.inchide();
    vi.advanceTimersByTime(60_000);
    expect(surse).toHaveLength(1);
  });
});
