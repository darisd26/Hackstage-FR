// Seed idempotent pentru branduri și creatori.
// Listele sunt goale: se umplu la Pasul 3, din data/ (c01–c30 fixe, c31–c35 live).
import dotenv from "dotenv";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import type { CreatorMotor } from "../lib/engine/intrari";
import { branduri, creatori, rapoarte, type BrandNou, type CreatorNou, type RaportNou } from "../lib/db/schema";
import { BRANDURI as BRANDURI_FIXE } from "../data/branduri";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

// Cele 8 branduri fictive (anexe/25) vin din data/branduri.ts. Nu se inventează date aici.
const BRANDURI: BrandNou[] = BRANDURI_FIXE.map((b) => ({
  id: b.id,
  nume: b.nume,
  date: b as unknown as Record<string, unknown>,
}));

// Creatorii (c01–c35) vin din data/creatori.json, generat o singură dată de scripts/genereaza-creatori.ts.
// live = c31–c35; date = obiectul întreg. Upsert-ul de mai jos e idempotent.
function incarcaCreatori(): CreatorNou[] {
  const brut = JSON.parse(readFileSync(path.resolve(process.cwd(), "data/creatori.json"), "utf8")) as CreatorMotor[];
  return brut.map((c) => ({
    id: c.id,
    handle: c.handle,
    nisa: c.nisa,
    live: /^c3[1-5]$/.test(c.id),
    date: c as unknown as Record<string, unknown>,
  }));
}

const CREATORI: CreatorNou[] = incarcaCreatori();

// Rapoartele fixe c01–c30 vin din data/rapoarte/<id>.json (scripts/analizeaza-statice.ts, rulat o dată).
// Rapoartele live c31–c35 le scriu joburile; seed-ul nu le atinge niciodată.
function incarcaRapoarte(): RaportNou[] {
  const dir = path.resolve(process.cwd(), "data/rapoarte");
  if (!existsSync(dir)) return [];
  const ids = new Set(CREATORI.map((c) => c.id));
  return readdirSync(dir)
    .filter((f) => /^c\d{2}\.json$/.test(f))
    .map((f) => f.slice(0, -5))
    .filter((id) => ids.has(id) && !/^c3[1-5]$/.test(id))
    .map((id) => ({
      creator_id: id,
      date: JSON.parse(readFileSync(path.join(dir, `${id}.json`), "utf8")) as Record<string, unknown>,
      generat_cu_ai: true,
    }));
}

const RAPOARTE: RaportNou[] = incarcaRapoarte();

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL lipsește. Pune-l în .env.local sau în .env și rulează din nou.");
    process.exit(1);
  }

  const pool = new Pool({ connectionString: url, max: 2 });
  const db = drizzle(pool);

  try {
    let brandScrise = 0;
    let creatoriScrisi = 0;

    if (BRANDURI.length > 0) {
      const rez = await db
        .insert(branduri)
        .values(BRANDURI)
        .onConflictDoUpdate({
          target: branduri.id,
          set: {
            nume: sql`excluded.nume`,
            date: sql`excluded.date`,
            actualizat_la: sql`now()`,
          },
        })
        .returning({ id: branduri.id });
      brandScrise = rez.length;
    }

    if (CREATORI.length > 0) {
      const rez = await db
        .insert(creatori)
        .values(CREATORI)
        .onConflictDoUpdate({
          target: creatori.id,
          set: {
            handle: sql`excluded.handle`,
            nisa: sql`excluded.nisa`,
            live: sql`excluded.live`,
            date: sql`excluded.date`,
            actualizat_la: sql`now()`,
          },
        })
        .returning({ id: creatori.id });
      creatoriScrisi = rez.length;
    }

    let rapoarteScrise = 0;
    if (RAPOARTE.length > 0) {
      const rez = await db
        .insert(rapoarte)
        .values(RAPOARTE)
        .onConflictDoUpdate({
          target: rapoarte.creator_id,
          set: { date: sql`excluded.date`, generat_cu_ai: sql`excluded.generat_cu_ai` },
        })
        .returning({ id: rapoarte.id });
      rapoarteScrise = rez.length;
    }

    console.log(`Seed gata: ${brandScrise} branduri, ${creatoriScrisi} creatori, ${rapoarteScrise} rapoarte fixe scrise.`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Seed eșuat:", err instanceof Error ? err.message : err);
  process.exit(1);
});
