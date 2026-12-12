// GET /api/creator/:id?brand=:id → DetaliuCreator. Calcul local, fără AI (anexe/18).
// POST /api/creator/:id cu { amprenta } → același răspuns, pe amprenta corectată pe ecranul 3
// (aceeași cu care s-a calculat top-ul), ca scorul din panou să fie cel de pe card.
import { brandDupaId as brandFixDupaId } from "@/data/branduri";
import { construiesteAmprenta } from "@/lib/brand-job/job";
import { detaliuCuExtra } from "@/lib/engine/detaliu";
import { ECOU_FEST } from "@/lib/engine/fixtures/brand-03";
import { CREATORI } from "@/lib/engine/sursa-creatori";
import { valideazaCerere } from "@/lib/engine/validare";
import type { AmprentaBrand } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Amprenta fixă a unuia dintre cele 8 branduri, fără AI: brand-03 din fixture, restul din data/branduri.ts.
function amprentaFixa(id: string): AmprentaBrand | null {
  if (id === ECOU_FEST.id) return ECOU_FEST;
  const fix = brandFixDupaId(id);
  if (!fix) return null;
  return construiesteAmprenta({
    brand: fix,
    urlSite: "",
    citire: null,
    citireAi: null,
    publicAi: null,
    valoriAi: null,
    liniiAi: null,
  });
}

function raspunde(brand: AmprentaBrand, id: string): Response {
  const creator = CREATORI.find((c) => c.id === id);
  if (!creator) return Response.json({ eroare: `Creatorul „${id}” nu există.` }, { status: 404 });
  const detaliu = detaliuCuExtra(brand, creator, CREATORI);
  if (!detaliu) {
    return Response.json({ eroare: `Creatorul „${id}” nu a fost încă analizat.` }, { status: 409 });
  }
  return Response.json(detaliu);
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const brandId = new URL(req.url).searchParams.get("brand");
  if (!brandId) return Response.json({ eroare: "Lipsește parametrul ?brand=…" }, { status: 400 });

  const brand = amprentaFixa(brandId);
  if (!brand) return Response.json({ eroare: `Brandul „${brandId}” nu există.` }, { status: 404 });
  return raspunde(brand, id);
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  let corp: unknown;
  try {
    corp = await req.json();
  } catch {
    return Response.json({ eroare: "Corpul cererii nu e JSON valid." }, { status: 400 });
  }
  const v = valideazaCerere(corp);
  if (!v.ok) return Response.json({ eroare: v.eroare }, { status: 400 });
  return raspunde(v.amprenta, id);
}
