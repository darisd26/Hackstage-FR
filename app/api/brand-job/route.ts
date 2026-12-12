import Anthropic from "@anthropic-ai/sdk";
import { brandDupaId } from "@/data/branduri";
import { brandAreCache, ruleazaJobBrandDinCache } from "@/lib/brand-job/cache";
import { ruleazaJobBrand, type RezultatJob } from "@/lib/brand-job/job";
import { ruleazaJobBrandLocal } from "@/lib/brand-job/local";
import type { ClientAi } from "@/lib/brand-job/pasi";
import { potrivire } from "@/lib/engine/potrivire";
import { CREATORI } from "@/lib/engine/sursa-creatori";
import { valideazaCerere } from "@/lib/engine/validare";
import type { AmprentaBrand, EvenimentProgres } from "@/lib/types";

/** Aceeași validare și același calcul ca POST /api/match, dar direct în proces: fără cerere HTTP prin nginx. */
function potriveste(a: AmprentaBrand) {
  const v = valideazaCerere({ amprenta: a });
  if (!v.ok) throw new Error(`amprentă invalidă: ${v.eroare}`);
  return potrivire(v.amprenta, CREATORI);
}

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
  let corp: { brand_id?: unknown; url?: unknown; produs?: unknown; detalii?: unknown; brief?: unknown; live?: unknown };
  try {
    corp = await req.json();
  } catch {
    return json(400, { eroare: "cerere_invalida", mesaj: "Trimite JSON cu brand_id, url sau detaliile firmei." });
  }
  const brand_id = typeof corp.brand_id === "string" && corp.brand_id.trim() ? corp.brand_id.trim() : undefined;
  const url = typeof corp.url === "string" && corp.url.trim() ? corp.url.trim() : undefined;
  const produs = typeof corp.produs === "string" && corp.produs.trim() ? corp.produs.trim() : undefined;
  const detalii = typeof corp.detalii === "string" && corp.detalii.trim() ? corp.detalii.trim() : undefined;
  const brief = typeof corp.brief === "string" && corp.brief.trim() ? corp.brief.trim() : undefined;
  const areCustom = Boolean(url || produs || detalii || brief);
  if (!brand_id && !areCustom) {
    return json(400, { eroare: "cerere_invalida", mesaj: "Trimite un brand, adresa unui site sau detalii despre firmă." });
  }
  const brand = brand_id ? brandDupaId(brand_id) : undefined;
  if (brand_id && !brand) return json(404, { eroare: "brand_necunoscut", mesaj: "Brand necunoscut." });
  const dinCache = brandAreCache(brand) && corp.live !== true;

  const cheie = process.env.ANTHROPIC_API_KEY;
  const folosesteLocal = !cheie && !dinCache;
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
      // ultimul pas picat, ca mesajul de eroare să spună unde s-a oprit
      const urma = { pasPicat: null as string | null };
      try {
        const emite = (e: EvenimentProgres) => {
          if (e.stare_pas === "esuat") urma.pasPicat = e.eticheta;
          trimite("progres", e);
        };
        let r: RezultatJob;
        if (dinCache && brand) {
          r = await ruleazaJobBrandDinCache({ brand, emite });
        } else if (folosesteLocal) {
          r = await ruleazaJobBrandLocal({
            intrare: brand
              ? { url: `${origin}/site/${brand.id}`, produs: brand.produs_promovat, detalii: brand.detalii, brief: brand.brief }
              : { url, produs, detalii, brief },
            origin,
            emite,
          });
        } else {
          r = await ruleazaJobBrand({
            brand_id,
            potriveste,
            url: brand_id ? undefined : url,
            produs,
            detalii,
            brief,
            client: client!,
            origin,
            emite,
          });
        }
        if (!r.amprenta) throw new Error("fara_amprenta");
        trimite("rezultat", { amprenta: r.amprenta, potrivire: r.potrivire });
      } catch (e) {
        const motiv = e instanceof Error ? e.message : "eroare";
        console.error(`[brand-job] eșuat${urma.pasPicat ? ` la „${urma.pasPicat}”` : ""}: ${motiv.replace(/sk-[A-Za-z0-9_-]+/g, "[ascuns]")}`);
        trimite("eroare", {
          mesaj: urma.pasPicat
            ? `AI-ul nu a răspuns la pasul „${urma.pasPicat}”. Încearcă din nou peste câteva secunde.`
            : "Jobul de brand a eșuat.",
        });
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
