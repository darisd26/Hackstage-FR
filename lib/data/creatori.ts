// Cei 35 de creatori fictivi (c01–c35), citiți din data/creatori.json (generat o singură dată de
// scripts/genereaza-creatori.ts, cu sămânță fixă). Forma e CreatorMotor, din lib/engine/intrari.ts.
// Toate datele sunt FICTIVE; nicio persoană reală.

import type { CreatorMotor } from "../engine/intrari";
import creatoriJson from "../../data/creatori.json";

export const CREATORI: CreatorMotor[] = creatoriJson as unknown as CreatorMotor[];

export function creatorDupaId(id: string): CreatorMotor | undefined {
  return CREATORI.find((c) => c.id === id);
}
