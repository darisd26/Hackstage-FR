// Semaforul unui creator deja analizat, din riscurile raportului (rapoarte.date.riscuri).
// PROVIZORIU: raportul nu are un câmp „semafor”, iar semaforul de integritate al motorului (lib/engine) lucrează pe alte
// date. Regula de mai jos e doar pentru lista din camera de control; dacă backend-ul adaugă semaforul în raport, se înlocuiește.
import type { Semafor } from "@/lib/types";

export interface RiscAfisat {
  semafor: Semafor;
  motiv: string;
}

function text(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

export function semaforDinRiscuri(riscuri: unknown): RiscAfisat {
  const lista = Array.isArray(riscuri)
    ? riscuri.filter((r): r is Record<string, unknown> => typeof r === "object" && r !== null)
    : [];
  const dupa = (g: string) => lista.find((r) => r.gravitate === g);
  const mare = dupa("mare");
  if (mare) return { semafor: "rosu", motiv: text(mare.text) || "Risc mare găsit în analiză." };
  const medie = dupa("medie");
  if (medie) return { semafor: "galben", motiv: text(medie.text) || "Risc mediu găsit în analiză." };
  const istoric = dupa("istoric");
  if (istoric) {
    return { semafor: "verde", motiv: `Doar un risc vechi: ${text(istoric.text) || "fără detalii"}` };
  }
  return { semafor: "verde", motiv: "Niciun risc găsit în analiză." };
}
