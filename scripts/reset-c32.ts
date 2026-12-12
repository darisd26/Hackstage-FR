// Resetul pentru repetițiile de demo: șterge raportul lui c32 și joburile lui (evenimentele pleacă în cascadă).
// Pornire: npx tsx scripts/reset-c32.ts (din rădăcina repo-ului).
import { config } from 'dotenv';
import { eq } from 'drizzle-orm';
import path from 'node:path';
import { getDb, getPool } from '../lib/db';
import { joburi, rapoarte } from '../lib/db/schema';

const radacina = process.cwd();
config({ path: path.join(radacina, '.env.local') });
config({ path: path.join(radacina, '.env') });

const ID = 'c32';

async function main() {
  const db = getDb();
  if (!db) {
    console.log('DATABASE_URL lipsește (în .env.local sau .env). Nu am șters nimic.');
    process.exitCode = 1;
    return;
  }
  try {
    // întâi rapoartele (job_id din rapoarte e oricum „set null”), apoi joburile
    const rapoarteSterse = await db.delete(rapoarte).where(eq(rapoarte.creator_id, ID)).returning({ id: rapoarte.id });
    const joburiSterse = await db.delete(joburi).where(eq(joburi.creator_id, ID)).returning({ id: joburi.id });
    console.log(`${ID}: șterse ${rapoarteSterse.length} rapoarte și ${joburiSterse.length} joburi.`);
    for (const j of joburiSterse) console.log(`  job ${j.id}`);
  } finally {
    await getPool()?.end();
  }
}

main().catch(() => {
  console.log('Eroare la ștergere.');
  process.exitCode = 1;
});
