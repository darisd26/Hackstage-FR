// GET /api/exemple -> ExempluRapid[] (anexe/18). Cele 8 branduri fictive din data/branduri.ts.
import { BRANDURI } from "@/data/branduri";
import type { ExempluRapid } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const exemple: ExempluRapid[] = BRANDURI.map((b) => ({
    id: b.id,
    nume: b.nume,
    site: `/site/${b.id}`,
    produs: b.produs_promovat,
    detalii: b.detalii,
    brief: b.brief,
  }));
  return Response.json(exemple);
}
