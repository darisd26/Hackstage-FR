// Încărcarea listei c31–c35, pe server. Folosește codul existent: lib/db (getDb, schema) și, dacă baza nu e disponibilă,
// lib/data/creatori (aceleași profiluri, din fișier). Nu modifică nimic din lib/.
import { asc, eq } from "drizzle-orm";
import { CREATORI } from "@/lib/data/creatori";
import { getDb } from "@/lib/db";
import { creatori as tabelCreatori, rapoarte } from "@/lib/db/schema";
import { dinRand, type CreatorLiveUi } from "./creatori";

export type SursaLista = "baza" | "fisier";

export async function incarcaCreatoriLive(): Promise<{ creatori: CreatorLiveUi[]; sursa: SursaLista }> {
  const db = getDb();
  if (db) {
    try {
      const rows = await db
        .select({
          id: tabelCreatori.id,
          handle: tabelCreatori.handle,
          nisa: tabelCreatori.nisa,
          date: tabelCreatori.date,
          raport: rapoarte.date,
        })
        .from(tabelCreatori)
        .leftJoin(rapoarte, eq(rapoarte.creator_id, tabelCreatori.id))
        .where(eq(tabelCreatori.live, true))
        .orderBy(asc(tabelCreatori.id));
      if (rows.length > 0) return { creatori: rows.map((r) => dinRand(r)), sursa: "baza" };
    } catch {
      // baza nu răspunde: cădem pe fișier
    }
  }
  const fisier = CREATORI.filter((c) => c.live).map((c) =>
    dinRand({ id: c.id, handle: c.handle, nisa: c.nisa, date: c, raport: null }),
  );
  return { creatori: fisier, sursa: "fisier" };
}
