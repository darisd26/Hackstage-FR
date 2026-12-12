import { getDb } from '@/lib/db';
import { magazinPostgres } from '@/lib/jobs/store';
import { HEADERE_SSE, PING, citesteDupa, esteTerminal, formateazaEveniment } from '@/lib/jobs/sse';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const INTERVAL_VERIFICARE_MS = 300;
const INTERVAL_PING_MS = 15_000;

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();
  if (!db) return Response.json({ eroare: 'db_neconfigurat' }, { status: 503 });

  const magazin = magazinPostgres(db);
  const job = await magazin.stareJob(id);
  if (!job) return Response.json({ eroare: 'job_negasit' }, { status: 404 });

  const url = new URL(req.url);
  let ultim = citesteDupa(req.headers.get('last-event-id'), url.searchParams.get('dupa'));
  const enc = new TextEncoder();

  let inchis = false;
  let inchide: () => void = () => {};

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let timerVerificare: ReturnType<typeof setTimeout> | null = null;
      const timerPing = setInterval(() => trimite(PING), INTERVAL_PING_MS);

      inchide = () => {
        if (inchis) return;
        inchis = true;
        if (timerVerificare) clearTimeout(timerVerificare);
        clearInterval(timerPing);
        try {
          controller.close();
        } catch {
          // deja închis
        }
      };

      function trimite(text: string) {
        if (inchis) return;
        try {
          controller.enqueue(enc.encode(text));
        } catch {
          inchide();
        }
      }

      async function verifica() {
        if (inchis) return;
        try {
          // starea se citește înaintea evenimentelor: un job terminal are deja toate evenimentele scrise
          const stare = await magazin.stareJob(id);
          const evenimente = await magazin.evenimenteDupa(id, ultim);
          let terminat = false;
          for (const e of evenimente) {
            trimite(formateazaEveniment(e.id, e.date));
            ultim = e.id;
            if (esteTerminal(e.date.stare_job)) terminat = true;
          }
          const jobTerminal = !stare || stare.stare === 'gata' || stare.stare === 'esuat';
          if (terminat || (jobTerminal && evenimente.length === 0)) {
            inchide();
            return;
          }
        } catch {
          // clientul reia cu Last-Event-ID
          inchide();
          return;
        }
        if (!inchis) timerVerificare = setTimeout(verifica, INTERVAL_VERIFICARE_MS);
      }

      if (req.signal.aborted) {
        inchide();
        return;
      }
      req.signal.addEventListener('abort', () => inchide());
      void verifica();
    },
    cancel() {
      inchide();
    },
  });

  return new Response(stream, { headers: HEADERE_SSE });
}
