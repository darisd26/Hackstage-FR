import { getDb } from '@/lib/db';
import { magazinPostgres } from '@/lib/jobs/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  if (!db) return Response.json({ eroare: 'db_neconfigurat' }, { status: 503 });

  const job = await magazinPostgres(db).stareJob(id);
  if (!job) return Response.json({ eroare: 'job_negasit' }, { status: 404 });
  return Response.json(job);
}
