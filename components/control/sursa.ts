// Partea de rețea a camerei de control: EventSource spre /api/jobs/[id]/events și pornirea jobului prin POST /api/jobs.
import type { EvenimentProgres, StareJob } from "@/lib/types";
import type { CreeazaSursa } from "./conexiune";

/** SSE real. Evenimentele au numele „progres” și id-ul rândului (lib/jobs/sse.ts). */
export const creeazaEventSource: CreeazaSursa = (jobId, dupa, h) => {
  const es = new EventSource(`/api/jobs/${encodeURIComponent(jobId)}/events?dupa=${dupa}`);
  es.onopen = () => h.onDeschis();
  es.addEventListener("progres", (ev) => {
    const m = ev as MessageEvent<string>;
    try {
      const e = JSON.parse(m.data) as EvenimentProgres;
      const id = Number(m.lastEventId);
      h.onEveniment(e, Number.isFinite(id) ? id : 0);
    } catch {
      // un eveniment stricat se ignoră; următorul îl înlocuiește
    }
  });
  es.onerror = () => h.onEroare();
  return { close: () => es.close() };
};

export class EroarePornire extends Error {}

/** POST /api/jobs { creator_id } → job_id. Mesajele sunt scrise pentru om. */
export async function pornesteAnaliza(creatorId: string): Promise<string> {
  let r: Response;
  try {
    r = await fetch("/api/jobs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ creator_id: creatorId }),
    });
  } catch {
    throw new EroarePornire("Nu mă pot conecta la server. Verifică rețeaua și încearcă din nou.");
  }
  const corp = (await r.json().catch(() => null)) as { job_id?: unknown } | null;
  if (r.ok && corp && typeof corp.job_id === "string") return corp.job_id;
  if (r.status === 503) throw new EroarePornire("Baza de date nu e configurată, deci analiza nu poate porni.");
  if (r.status === 400) {
    throw new EroarePornire("Cererea nu a fost acceptată: doar profilurile live (c31–c35) pot fi analizate.");
  }
  throw new EroarePornire("Nu am putut porni analiza. Încearcă din nou.");
}

/** GET /api/jobs/[id]: starea jobului, folosită când SSE nu se mai poate reconecta. */
export async function citesteStareJob(jobId: string): Promise<StareJob | null> {
  try {
    const r = await fetch(`/api/jobs/${encodeURIComponent(jobId)}`);
    if (!r.ok) return null;
    const j = (await r.json()) as { stare?: unknown };
    return j.stare === "in_coada" || j.stare === "in_lucru" || j.stare === "gata" || j.stare === "esuat"
      ? j.stare
      : null;
  } catch {
    return null;
  }
}
