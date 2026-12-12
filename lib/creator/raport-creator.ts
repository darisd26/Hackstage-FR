// Amprenta salvată după analiza live (tabelul rapoarte), citită pe server pentru ecranul creatorului.
// Orice problemă (fără DB, fără raport, raport stricat sau parțial) → null: ecranul arată „încă neanalizat”.
import { eq } from "drizzle-orm";
import { RaportSchema } from "@/lib/analiza/raport";
import { getDb } from "@/lib/db";
import { rapoarte } from "@/lib/db/schema";
import type { AmprentaCreator } from "@/lib/engine/intrari";

export async function amprentaSalvata(creatorId: string): Promise<AmprentaCreator | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const [rand] = await db.select().from(rapoarte).where(eq(rapoarte.creator_id, creatorId)).limit(1);
    if (!rand) return null;
    const v = RaportSchema.safeParse(rand.date);
    if (!v.success) return null;
    return v.data.amprenta ?? null;
  } catch {
    return null;
  }
}
