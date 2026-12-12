import { getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

type StareDb = "ok" | "neconfigurat" | "eroare";

async function verificaDb(): Promise<StareDb> {
  const pool = getPool();
  if (!pool) return "neconfigurat";
  try {
    await Promise.race([
      pool.query("select 1"),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 2000)),
    ]);
    return "ok";
  } catch {
    return "eroare";
  }
}

export async function GET() {
  const db = await verificaDb();
  return Response.json(
    { status: db === "eroare" ? "degradat" : "ok", serviciu: "ovrlap", db, ora: new Date().toISOString() },
    { status: db === "eroare" ? 503 : 200 },
  );
}
