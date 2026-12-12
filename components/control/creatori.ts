// Forma unui creator live în lista camerei de control. Fără dependențe de server: o folosesc și componentele.
import { semaforDinRiscuri, type RiscAfisat } from "./semafor";

export interface CreatorLiveUi {
  id: string;
  handle: string;
  nume_afisat: string;
  initiale: string;
  nisa_afisata: string;
  oras: string | null;
  platforma: string | null;
  urmaritori: number | null;
  analizat: boolean;
  /** doar la cei deja analizați */
  risc: RiscAfisat | null;
}

export interface RandCreator {
  id: string;
  handle: string;
  nisa: string;
  /** rândul din tabelul creatori (date) sau un CreatorMotor */
  date: unknown;
  /** rapoarte.date, sau null dacă creatorul nu are raport */
  raport: unknown;
}

function obiect(v: unknown): Record<string, unknown> {
  return typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};
}

function sir(v: unknown): string | null {
  return typeof v === "string" && v.trim() !== "" ? v : null;
}

export function dinRand(r: RandCreator): CreatorLiveUi {
  const d = obiect(r.date);
  const analizat = r.raport !== null && r.raport !== undefined;
  const nume = sir(d.nume_afisat) ?? r.handle;
  return {
    id: r.id,
    handle: r.handle,
    nume_afisat: nume,
    initiale: sir(d.initiale) ?? nume.slice(0, 2).toUpperCase(),
    nisa_afisata: sir(d.nisa_afisata) ?? r.nisa,
    oras: sir(d.oras),
    platforma: sir(d.platforma_principala),
    urmaritori: typeof d.urmaritori === "number" && Number.isFinite(d.urmaritori) ? d.urmaritori : null,
    analizat,
    risc: analizat ? semaforDinRiscuri(obiect(r.raport).riscuri) : null,
  };
}
