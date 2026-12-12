import { eq } from 'drizzle-orm';
import { getDb } from '@/lib/db';
import { rapoarte } from '@/lib/db/schema';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Raportul de analiză al unui creator (RaportAnaliza), din tabelul rapoarte. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  if (!db) return Response.json({ eroare: 'db_neconfigurat' }, { status: 503 });

  const [rand] = await db.select().from(rapoarte).where(eq(rapoarte.creator_id, id)).limit(1);
  if (!rand) return Response.json({ eroare: 'fara_raport' }, { status: 404 });
  return Response.json(rand.date);
}
