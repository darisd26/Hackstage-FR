// Starea camerei de control: funcții pure, fără React. Pașii vin din lib/jobs/pasi.ts, evenimentele din anexe/18.
import { PASI, type TipJob } from "@/lib/jobs/pasi";
import type { EvenimentProgres, StareJob, StarePas } from "@/lib/types";

/** După cât timp fără niciun eveniment într-un job „în lucru” afișăm mesajul „AI lent”. */
export const PRAG_LENT_MS = 25_000;
/** După cât timp în coadă spunem că worker-ul întârzie. */
export const PRAG_COADA_MS = 20_000;

export interface PasUi {
  cheie: string;
  eticheta: string;
  stare: StarePas;
  mesaj: string | null;
  model: string | null;
  reincercari: number;
}

export interface StareControl {
  tipJob: TipJob;
  /** Starea jobului, cu aceleași valori ca în contract: in_coada, in_lucru, gata, esuat. */
  faza: StareJob;
  pasi: PasUi[];
  /** Ceasul local (ms) la crearea stării. */
  creatLa: number;
  /** Ceasul local (ms) al ultimului eveniment primit. */
  ultimaActivitateLa: number;
}

export type Actiune =
  | { tip: "reset"; tipJob: TipJob; acum: number }
  | { tip: "eveniment"; eveniment: EvenimentProgres; acum: number }
  | { tip: "stare_job"; stare: StareJob; acum: number };

export function stareInitiala(tipJob: TipJob, acum: number): StareControl {
  return {
    tipJob,
    faza: "in_coada",
    pasi: PASI[tipJob].map((p) => ({
      cheie: p.cheie,
      eticheta: p.eticheta,
      stare: "asteapta" as StarePas,
      mesaj: null,
      model: null,
      reincercari: 0,
    })),
    creatLa: acum,
    ultimaActivitateLa: acum,
  };
}

export function esteTerminal(faza: StareJob): boolean {
  return faza === "gata" || faza === "esuat";
}

export function reduce(s: StareControl, a: Actiune): StareControl {
  switch (a.tip) {
    case "reset":
      return stareInitiala(a.tipJob, a.acum);
    case "stare_job":
      if (esteTerminal(s.faza)) return s;
      return { ...s, faza: a.stare, ultimaActivitateLa: a.acum };
    case "eveniment": {
      if (esteTerminal(s.faza)) return s;
      const e = a.eveniment;
      let gasit = false;
      const pasi = s.pasi.map((p) => {
        if (p.cheie !== e.pas) return p;
        gasit = true;
        return {
          ...p,
          stare: e.stare_pas,
          mesaj: e.mesaj,
          model: e.model ?? p.model,
          reincercari: p.reincercari + (e.stare_pas === "reincerc" ? 1 : 0),
        };
      });
      if (!gasit) {
        pasi.push({
          cheie: e.pas,
          eticheta: e.eticheta,
          stare: e.stare_pas,
          mesaj: e.mesaj,
          model: e.model,
          reincercari: e.stare_pas === "reincerc" ? 1 : 0,
        });
      }
      return { ...s, faza: e.stare_job, pasi, ultimaActivitateLa: a.acum };
    }
  }
}

/** Pasul care lucrează acum (în lucru sau la reîncercare). */
export function pasCurent(s: StareControl): PasUi | null {
  return s.pasi.find((p) => p.stare === "in_lucru" || p.stare === "reincerc") ?? null;
}

export function numarGata(s: StareControl): number {
  return s.pasi.filter((p) => p.stare === "gata").length;
}

/** Ultimul pas eșuat, dacă există. */
export function pasEsuat(s: StareControl): PasUi | null {
  for (let i = s.pasi.length - 1; i >= 0; i--) {
    const p = s.pasi[i];
    if (p && p.stare === "esuat") return p;
  }
  return null;
}

export interface RezultatLent {
  lent: boolean;
  pas: PasUi | null;
  secunde: number;
}

/** AI lent: jobul e în lucru, dar de peste `prag` ms nu a mai venit niciun eveniment. */
export function esteLent(s: StareControl, acum: number, prag: number = PRAG_LENT_MS): RezultatLent {
  const scurs = Math.max(0, acum - s.ultimaActivitateLa);
  const lent = s.faza === "in_lucru" && scurs >= prag;
  const pas = pasCurent(s) ?? s.pasi.find((p) => p.stare === "asteapta") ?? null;
  return { lent, pas, secunde: Math.floor(scurs / 1000) };
}

export interface RezultatCoada {
  lenta: boolean;
  secunde: number;
}

/** Coadă lungă: jobul stă în coadă de peste `prag` ms. */
export function coadaLenta(s: StareControl, acum: number, prag: number = PRAG_COADA_MS): RezultatCoada {
  const scurs = Math.max(0, acum - s.creatLa);
  return { lenta: s.faza === "in_coada" && scurs >= prag, secunde: Math.floor(scurs / 1000) };
}
