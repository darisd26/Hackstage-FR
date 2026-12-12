// Scenarii de dezvoltare, construite din data/mock-sse.json (doar citit). Nu pornesc niciun job real.
import mockSse from "@/data/mock-sse.json";
import type { EvenimentProgres } from "@/lib/types";
import type { CreeazaSursa } from "./conexiune";
import { PRAG_COADA_MS, PRAG_LENT_MS } from "./stare";

export const SCENARII = [
  "ok",
  "coada",
  "reincerc",
  "pas-esuat",
  "job-esuat",
  "lent",
  "conexiune",
  "conexiune-pierduta",
] as const;
export type ScenariuMock = (typeof SCENARII)[number];

export function parseScenariu(v: string | string[] | undefined): ScenariuMock | null {
  const s = Array.isArray(v) ? v[0] : v;
  if (!s) return null;
  if (s === "1" || s === "true") return "ok";
  return (SCENARII as readonly string[]).includes(s) ? (s as ScenariuMock) : null;
}

const BAZA = (mockSse as unknown as { analiza_creator: EvenimentProgres[] }).analiza_creator;

function idx(pas: string, stare: string): number {
  const i = BAZA.findIndex((e) => e.pas === pas && e.stare_pas === stare);
  if (i < 0) throw new Error(`mock-sse.json: lipsește ${pas}/${stare}`);
  return i;
}

function clon(e: EvenimentProgres, schimbari: Partial<EvenimentProgres>): EvenimentProgres {
  return { ...e, ...schimbari };
}

export function evenimenteMock(s: ScenariuMock): EvenimentProgres[] {
  switch (s) {
    case "reincerc": {
      const i = idx("investigator", "in_lucru");
      return [
        ...BAZA.slice(0, i + 1),
        clon(BAZA[i]!, { stare_pas: "reincerc", mesaj: "Răspunsul AI a întârziat; reîncerc." }),
        clon(BAZA[i]!, {}),
        ...BAZA.slice(i + 1),
      ];
    }
    case "pas-esuat": {
      const i = idx("investigator", "in_lucru");
      const j = idx("sinteza", "gata");
      return [
        ...BAZA.slice(0, i + 1),
        clon(BAZA[i]!, { stare_pas: "esuat", mesaj: "Pasul a depășit timpul de două ori. Continui fără el." }),
        ...BAZA.slice(i + 2, j),
        clon(BAZA[j]!, { mesaj: "Raport gata · fără verificarea riscurilor" }),
      ];
    }
    case "job-esuat": {
      const i = idx("citire_profil", "in_lucru");
      return [
        ...BAZA.slice(0, i + 1),
        clon(BAZA[i]!, { stare_pas: "esuat", stare_job: "esuat", mesaj: "Nu pot citi profilul.", model: null }),
      ];
    }
    default:
      return BAZA;
  }
}

export interface OptiuniMock {
  pasMs?: number;
  lentMs?: number;
  coadaMs?: number;
}

/** Sursă falsă, cu aceeași formă ca EventSource-ul real: id-urile sunt 1, 2, 3… și se reia de la `dupa`. */
export function creeazaSursaMock(s: ScenariuMock, opt: OptiuniMock = {}): CreeazaSursa {
  const pasMs = opt.pasMs ?? 900;
  const lentMs = opt.lentMs ?? 7000;
  const coadaMs = opt.coadaMs ?? 6000;
  const evs = evenimenteMock(s);
  const idxInvGata = evs.findIndex((e) => e.pas === "investigator" && e.stare_pas === "gata");
  const eroareLa = s === "conexiune" || s === "conexiune-pierduta" ? evs.findIndex((e) => e.pas === "valori") : -1;
  let cazut = false;

  return (jobId, dupa, h) => {
    let inchis = false;
    let i = Math.max(0, dupa);
    let timer: ReturnType<typeof setTimeout> | null = null;

    const planifica = (ms: number) => {
      timer = setTimeout(urmatorul, ms);
    };
    const urmatorul = () => {
      timer = null;
      if (inchis || i >= evs.length) return;
      if (i === eroareLa && (s === "conexiune-pierduta" || !cazut)) {
        cazut = true;
        h.onEroare();
        return;
      }
      const e = { ...evs[i]!, job_id: jobId };
      i++;
      h.onEveniment(e, i);
      planifica(s === "lent" && i === idxInvGata ? lentMs : pasMs);
    };

    timer = setTimeout(() => {
      if (inchis) return;
      h.onDeschis();
      planifica(i === 0 && s === "coada" ? coadaMs : 300);
    }, 0);

    return {
      close() {
        inchis = true;
        if (timer) clearTimeout(timer);
        timer = null;
      },
    };
  };
}

/** Pragurile și reconectarea potrivite scenariului, ca să se vadă stările fără să aștepți 25 de secunde. */
export function optiuniMock(s: ScenariuMock) {
  return {
    pragLentMs: s === "lent" ? 3000 : PRAG_LENT_MS,
    pragCoadaMs: s === "coada" ? 3000 : PRAG_COADA_MS,
    maxIncercari: s === "conexiune-pierduta" ? 3 : 5,
    intarzieMs: () => 800,
  };
}
