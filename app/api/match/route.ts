// POST /api/match: { amprenta } → RezultatPotrivire. Calcul local, fără AI, sub 1 s (anexe/18).
import { potrivire } from "@/lib/engine/potrivire";
import { CREATORI } from "@/lib/engine/sursa-creatori";
import { valideazaCerere } from "@/lib/engine/validare";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let corp: unknown;
  try {
    corp = await req.json();
  } catch {
    return Response.json({ eroare: "Corpul cererii nu e JSON valid." }, { status: 400 });
  }
  const v = valideazaCerere(corp);
  if (!v.ok) return Response.json({ eroare: v.eroare }, { status: 400 });
  return Response.json(potrivire(v.amprenta, CREATORI));
}
