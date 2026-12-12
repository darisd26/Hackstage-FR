// Rulează un job simulat: emite evenimente de progres pas cu pas. Fără AI, fără cifre.
import type { EvenimentProgres, StareJob, StarePas } from '../types';
import { PASI, type PasDef } from './pasi';
import type { Job, MagazinJoburi } from './store';

export interface OptiuniRuleaza {
  magazin: MagazinJoburi;
  /** Durata unui pas (ms), fixă sau calculată la fiecare pas. */
  intarziereMs: number | (() => number);
  /** Înlocuiește așteptarea implicită (folosit în teste, pentru drumul de eroare). */
  executaPas?: (pas: PasDef, index: number) => Promise<void>;
}

function asteapta(ms: number): Promise<void> {
  return ms <= 0 ? Promise.resolve() : new Promise((r) => setTimeout(r, ms));
}

export async function ruleazaJobSimulat(job: Job, optiuni: OptiuniRuleaza): Promise<void> {
  const { magazin } = optiuni;
  const pasi = PASI[job.tip_job];
  const total = pasi.length;
  let curent = 0;

  const eveniment = (
    pas: PasDef,
    index: number,
    stare_pas: StarePas,
    stare_job: StareJob,
    mesaj: string | null,
  ): EvenimentProgres => ({
    job_id: job.id,
    tip_job: job.tip_job,
    pas: pas.cheie,
    eticheta: pas.eticheta,
    index,
    total,
    stare_pas,
    stare_job,
    mesaj,
    model: null,
    timestamp: new Date().toISOString(),
  });

  try {
    for (let i = 0; i < total; i++) {
      const pas = pasi[i]!;
      curent = i;
      await magazin.adaugaEveniment(job.id, eveniment(pas, i + 1, 'in_lucru', 'in_lucru', null));
      if (optiuni.executaPas) {
        await optiuni.executaPas(pas, i + 1);
      } else {
        const ms =
          typeof optiuni.intarziereMs === 'function' ? optiuni.intarziereMs() : optiuni.intarziereMs;
        await asteapta(ms);
      }
      const ultimul = i === total - 1;
      await magazin.adaugaEveniment(
        job.id,
        eveniment(pas, i + 1, 'gata', ultimul ? 'gata' : 'in_lucru', 'Pas simulat.'),
      );
    }
    await magazin.marcheazaGata(job.id);
  } catch (e) {
    const mesaj = e instanceof Error ? e.message : 'eroare_necunoscuta';
    const pas = pasi[curent]!;
    try {
      await magazin.adaugaEveniment(job.id, eveniment(pas, curent + 1, 'esuat', 'esuat', mesaj));
    } catch {
      // dacă nici evenimentul nu se poate scrie, marcăm totuși jobul
    }
    await magazin.marcheazaEsuat(job.id, mesaj);
  }
}
