import { z } from 'zod';
import { getDb } from '@/lib/db';
import { magazinPostgres } from '@/lib/jobs/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const Cerere = z.object({ creator_id: z.string().regex(/^c\d{2}$/) });

export async function POST(req: Request) {
  const db = getDb();
  if (!db) return Response.json({ eroare: 'db_neconfigurat' }, { status: 503 });

  let corp: unknown;
  try {
    corp = await req.json();
  } catch {
    return Response.json({ eroare: 'body_invalid' }, { status: 400 });
  }
  const rezultat = Cerere.safeParse(corp);
  if (!rezultat.success) return Response.json({ eroare: 'body_invalid' }, { status: 400 });

  const job = await magazinPostgres(db).creeaza({
    tip_job: 'analiza_creator',
    creator_id: rezultat.data.creator_id,
  });
  return Response.json({ job_id: job.id, stare: 'in_coada' }, { status: 202 });
}
