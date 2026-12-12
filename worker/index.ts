// Worker-ul de analiză: proces Node separat (pm2). Doar pornirea, bucla și oprirea;
// logica testabilă e în lib/jobs.
import 'dotenv/config';
import { creeazaClientAnthropic, type ClientAi } from '../lib/analiza/ai';
import { getDb, getPool } from '../lib/db';
import { creeazaBucla } from '../lib/jobs/bucla';
import { ruleazaJobAnaliza, ruleazaJobSimulat } from '../lib/jobs/ruleaza';
import { magazinPostgres } from '../lib/jobs/store';

let seOpreste = false;
let curata: () => Promise<void> = async () => {};

async function opreste() {
  if (seOpreste) return;
  seOpreste = true;
  console.log('[worker] opresc');
  try {
    await curata();
  } catch {
    // oprire best-effort
  }
  console.log('[worker] oprit');
  process.exit(0);
}

process.on('SIGINT', () => {
  void opreste();
});
process.on('SIGTERM', () => {
  void opreste();
});

function citesteConcurenta(): number {
  const n = Number.parseInt(process.env.WORKER_CONCURRENCY ?? '', 10);
  return Number.isFinite(n) && n >= 1 ? n : 2;
}

function citesteIntarziere(): number | (() => number) {
  const n = Number.parseInt(process.env.SIM_PAS_MS ?? '', 10);
  if (Number.isFinite(n) && n >= 0) return n;
  return () => 600 + Math.floor(Math.random() * 601);
}

async function main() {
  const db = getDb();
  if (!db) {
    console.log('[worker] DATABASE_URL lipsește: nu pot prelua joburi. Rămân pornit, fără să încerc nimic.');
    const viu = setInterval(() => {}, 60_000);
    curata = async () => clearInterval(viu);
    return;
  }

  const magazin = magazinPostgres(db);
  const concurenta = citesteConcurenta();
  const intarziereMs = citesteIntarziere();

  // Cu cheie AI, analizele creatorilor rulează real; fără ea, simulat (o singură dată în log).
  let clientAi: ClientAi | null = null;
  if (process.env.ANTHROPIC_API_KEY) {
    clientAi = creeazaClientAnthropic();
  } else {
    console.log('[worker] fără cheie AI: pași simulați');
  }

  try {
    const repuse = await magazin.repuneInLucru();
    if (repuse > 0) console.log(`[worker] repuse în coadă: ${repuse}`);
  } catch {
    console.log('[worker] nu am putut repune joburile rămase in_lucru');
  }

  const bucla = creeazaBucla({
    magazin,
    concurenta,
    log: (m) => console.log(m),
    ruleaza: async (job) => {
      console.log(`[worker] încep ${job.id} (${job.tip_job})`);
      if (clientAi && job.tip_job === 'analiza_creator') {
        await ruleazaJobAnaliza(job, { magazin, client: clientAi, db });
      } else {
        await ruleazaJobSimulat(job, { magazin, intarziereMs });
      }
      console.log(`[worker] terminat ${job.id}`);
    },
  });

  curata = async () => {
    await bucla.opreste();
    await getPool()?.end();
  };

  bucla.porneste();
  console.log(`[worker] pornit, concurență ${concurenta}`);
}

main().catch(() => {
  console.log('[worker] eroare la pornire');
});
