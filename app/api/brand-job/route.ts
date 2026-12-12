import Anthropic from "@anthropic-ai/sdk";
import { brandDupaId } from "@/data/branduri";
import { ruleazaJobBrand } from "@/lib/brand-job/job";
import type { ClientAi } from "@/lib/brand-job/pasi";
import type { EvenimentProgres } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(status: number, corp: unknown) {
  return Response.json(corp, { status });
}

/** POST { brand_id } | { url } -> SSE: `event: progres` (EvenimentProgres), apoi `event: rezultat` { amprenta, potrivire }. */
export async function POST(req: Request) {
  let corp: { brand_id?: unknown; url?: unknown };
  try {
    corp = await req.json();
  } catch {
    return json(400, { eroare: "cerere_invalida", mesaj: "Trimite JSON cu brand_id sau url." });
  }
  const brand_id = typeof corp.brand_id === "string" ? corp.brand_id : undefined;
  const url = typeof corp.url === "string" ? corp.url : undefined;
  if (!brand_id && !url) return json(400, { eroare: "cerere_invalida", mesaj: "Trimite brand_id sau url." });
  if (brand_id && !brandDupaId(brand_id)) return json(404, { eroare: "brand_necunoscut", mesaj: "Brand necunoscut." });

  const cheie = process.env.ANTHROPIC_API_KEY;
  if (!cheie) {
    return json(503, { eroare: "ai_neconfigurat", mesaj: "Lipsește ANTHROPIC_API_KEY pe server; jobul de brand nu poate rula." });
  }
  const client = new Anthropic({ apiKey: cheie }) as unknown as ClientAi;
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
        const r = await ruleazaJobBrand({
          brand_id,
          url: brand_id ? undefined : url,
          client,
          origin,
          emite: (e: EvenimentProgres) => trimite("progres", e),
        });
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
