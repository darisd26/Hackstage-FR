import Anthropic from "@anthropic-ai/sdk";
import { brandDupaId } from "@/data/branduri";
import { brandAreCache, ruleazaJobBrandDinCache } from "@/lib/brand-job/cache";
import { ruleazaJobBrand, type RezultatJob } from "@/lib/brand-job/job";
import type { ClientAi } from "@/lib/brand-job/pasi";
import type { EvenimentProgres } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(status: number, corp: unknown) {
  return Response.json(corp, { status });
}

/**
 * POST { brand_id } | { url } -> SSE: `event: progres` (EvenimentProgres), apoi `event: rezultat` { amprenta, potrivire }.
 * Brandurile complet fixate (azi brand-03) merg din cache, fără AI (anexe/05: „din cache, cu pașii bifați”).
 * `{ live: true }` forțează pașii AI și pentru ele.
 */
export async function POST(req: Request) {
  let corp: { brand_id?: unknown; url?: unknown; live?: unknown };
  try {
    corp = await req.json();
  } catch {
    return json(400, { eroare: "cerere_invalida", mesaj: "Trimite JSON cu brand_id sau url." });
  }
  const brand_id = typeof corp.brand_id === "string" ? corp.brand_id : undefined;
  const url = typeof corp.url === "string" ? corp.url : undefined;
  if (!brand_id && !url) return json(400, { eroare: "cerere_invalida", mesaj: "Trimite brand_id sau url." });
  const brand = brand_id ? brandDupaId(brand_id) : undefined;
  if (brand_id && !brand) return json(404, { eroare: "brand_necunoscut", mesaj: "Brand necunoscut." });
  const dinCache = brandAreCache(brand) && corp.live !== true;

  const cheie = process.env.ANTHROPIC_API_KEY;
  if (!cheie && !dinCache) {
    return json(503, { eroare: "ai_neconfigurat", mesaj: "Lipsește ANTHROPIC_API_KEY pe server; jobul de brand nu poate rula." });
  }
  const client = cheie ? (new Anthropic({ apiKey: cheie }) as unknown as ClientAi) : null;
  const origin = new URL(req.url).origin;

  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const trimite = (ev: string, date: unknown) => {
        try {
          controller.enqueue(enc.encode(`event: ${ev}\ndata: ${JSON.stringify(date)}\n\n`));
        } catch {
          /* clientul a plecat */
        }
      };
      try {
        const emite = (e: EvenimentProgres) => trimite("progres", e);
        const r: RezultatJob =
          dinCache && brand
            ? await ruleazaJobBrandDinCache({ brand, emite })
            : await ruleazaJobBrand({ brand_id, url: brand_id ? undefined : url, client: client!, origin, emite });
        if (!r.amprenta) throw new Error("fara_amprenta");
        trimite("rezultat", { amprenta: r.amprenta, potrivire: r.potrivire });
      } catch {
        trimite("eroare", { mesaj: "Jobul de brand a eșuat." });
      } finally {
        try {
          controller.close();
        } catch {
          /* deja închis */
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
