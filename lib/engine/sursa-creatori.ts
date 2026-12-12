// De unde ia ruta lista de creatori.
// Acum: cei 35 din fixture (lib/engine/fixtures/creatori.ts, scriși după anexe/26).
// LA INTEGRARE: aici se leagă de datele lui Daris (data/creatori), mapate pe `CreatorMotor`; motorul nu se schimbă.
//
// Campanii pe mai multe rețele: fixture-ul păstrează doar rețeaua principală a fiecărui creator. Urmăritorii de pe
// celelalte rețele vin din datele fixe ale lui Daris (data/creatori.json), aceleași cifre, nimic inventat.
// Rețeaua principală și urmăritorii ei rămân cei din fixture (verificat: coincid la toți cei 35).
import date from "@/data/creatori.json";
import { CREATORI as FIXTURE } from "./fixtures/creatori";
import type { CreatorMotor } from "./intrari";

type DatePlatforme = { id: string; platforme: Record<string, number | null> };

const PLATFORME_DIN_DATE = new Map((date as DatePlatforme[]).map((x) => [x.id, x.platforme]));

function cuToateRetelele(c: CreatorMotor): CreatorMotor {
  const dinDate = PLATFORME_DIN_DATE.get(c.id);
  if (!dinDate) return c;
  const platforme: Record<string, number> = {};
  for (const [p, n] of Object.entries(dinDate)) if (typeof n === "number" && n > 0) platforme[p.toLowerCase()] = n;
  return { ...c, platforme: { ...platforme, ...c.platforme } };
}

export const CREATORI: CreatorMotor[] = FIXTURE.map(cuToateRetelele);
