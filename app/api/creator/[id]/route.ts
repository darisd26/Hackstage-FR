// GET /api/creator/:id?brand=:id → DetaliuCreator. Calcul local, fără AI (anexe/18).
import { detaliuCreator } from "@/lib/engine/detaliu";
import { ECOU_FEST } from "@/lib/engine/fixtures/brand-03";
import { CREATORI } from "@/lib/engine/sursa-creatori";
import type { AmprentaBrand } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// DEOCAMDATĂ doar brandul-demo. LA INTEGRARE: amprenta brandului vine din jobul de brand (cache sau bază de date).
function brandDupaId(id: string): AmprentaBrand | null {
  return id === ECOU_FEST.id ? ECOU_FEST : null;
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const brandId = new URL(req.url).searchParams.get("brand");
  if (!brandId) return Response.json({ eroare: "Lipsește parametrul ?brand=…" }, { status: 400 });

  const brand = brandDupaId(brandId);
  if (!brand) {
    return Response.json({ eroare: `Brandul „${brandId}” nu e disponibil încă; în demo există doar brand-03.` }, { status: 404 });
  }
  const creator = CREATORI.find((c) => c.id === id);
  if (!creator) return Response.json({ eroare: `Creatorul „${id}” nu există.` }, { status: 404 });

  const detaliu = detaliuCreator(brand, creator, CREATORI);
  if (!detaliu) {
    return Response.json({ eroare: `Creatorul „${id}” nu a fost încă analizat.` }, { status: 409 });
  }
  return Response.json(detaliu);
}
