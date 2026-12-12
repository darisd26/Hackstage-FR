// POST /api/campaign { brand_id, creator_id, retea? } -> ConceptCampanie (P4, ecranul 6).
// `retea` (tiktok | instagram | youtube) = rețeaua pe care postează creatorul, la campaniile pe mai multe rețele.
// Întâi cache-ul (perechile din demo), apoi AI live. Clientul Anthropic se creează doar aici, din ANTHROPIC_API_KEY.
import Anthropic from "@anthropic-ai/sdk";
import { brandDupaId, type BrandFix } from "@/data/branduri";
import { conceptDinCache, obtineConcept } from "@/lib/campanie/cache";
import { brandDinAmprenta, creatorDupaId, EroareCampanie, type ClientCampanie } from "@/lib/campanie/genereaza";
import { valideazaCerere } from "@/lib/engine/validare";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RETELE = ["tiktok", "instagram", "youtube"];

function json(status: number, corp: unknown) {
  return Response.json(corp, { status });
}

export async function POST(req: Request) {
  // `amprenta`: doar pentru brandurile din afara demo-ului (site lipit pe ecranul 2), trimisă din sesiunea browserului
  let corp: { brand_id?: unknown; creator_id?: unknown; retea?: unknown; amprenta?: unknown };
  try {
    corp = await req.json();
  } catch {
    return json(400, { eroare: "cerere_invalida", mesaj: "Trimite JSON cu brand_id și creator_id." });
  }
  const brand_id = typeof corp?.brand_id === "string" ? corp.brand_id : "";
  const creator_id = typeof corp?.creator_id === "string" ? corp.creator_id : "";
  const retea = typeof corp?.retea === "string" && RETELE.includes(corp.retea) ? corp.retea : undefined;
  if (!brand_id || !creator_id) {
    return json(400, { eroare: "cerere_invalida", mesaj: "Trimite brand_id și creator_id." });
  }
  let brandCustom: BrandFix | undefined;
  if (!brandDupaId(brand_id)) {
    const v = corp.amprenta === undefined ? null : valideazaCerere({ amprenta: corp.amprenta });
    if (!v || !v.ok || v.amprenta.id !== brand_id) {
      return json(404, {
        eroare: "brand_necunoscut",
        mesaj: "Brandul nu e în demo și nu am primit amprenta lui. Generează din nou amprenta brandului, apoi revino aici.",
      });
    }
    brandCustom = brandDinAmprenta(v.amprenta);
  }
  if (!creatorDupaId(creator_id)) return json(404, { eroare: "creator_necunoscut", mesaj: "Creator necunoscut." });

  const cache = brandCustom ? null : conceptDinCache(brand_id, creator_id, retea);
  if (cache) return json(200, cache);

  const cheie = process.env.ANTHROPIC_API_KEY;
  if (!cheie) {
    return json(503, {
      eroare: "ai_neconfigurat",
      mesaj: "Lipsește ANTHROPIC_API_KEY pe server; conceptul nu se poate genera pentru această pereche.",
    });
  }
  const client = new Anthropic({ apiKey: cheie }) as unknown as ClientCampanie;
  try {
    const r = await obtineConcept({ brand_id, creator_id, retea, client, brand: brandCustom });
    return json(200, r);
  } catch (e) {
    if (e instanceof EroareCampanie) {
      const status = e.cod === "ai_esuat" ? 502 : 404;
      return json(status, { eroare: e.cod, mesaj: e.message });
    }
    return json(500, { eroare: "eroare_interna", mesaj: "Conceptul nu s-a putut genera." });
  }
}
