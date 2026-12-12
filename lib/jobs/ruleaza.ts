// Rulează joburile: varianta simulată (fără AI) și analiza reală a unui creator (cu AI).
import type { ClientAi, ModeleAi, Semafor } from '../analiza/ai';
import { EroareFatala, executaAnaliza, type Observator } from '../analiza/pasi';
import type { RaportAnaliza } from '../analiza/raport';
import { rapoarte } from '../db/schema';
import type { CreatorMotor } from '../engine/intrari';
import type { EvenimentProgres, StareJob, StarePas } from '../types';
import { PASI, type PasDef } from './pasi';
import type { Db, Job, MagazinJoburi } from './store';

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

// ---------- Analiza reală a unui creator ----------

type RezolvaCreator = (id: string) => CreatorMotor | null | undefined | Promise<CreatorMotor | null | undefined>;

export interface OptiuniAnaliza {
  magazin: MagazinJoburi;
  /** Clientul AI (injectabil în teste). */
  client: ClientAi;
  /** Folosit pentru scrierea raportului doar dacă magazinul nu are salveazaRaport. */
  db?: Db;
  modele?: ModeleAi;
  timeoutMs?: number;
  semafor?: Semafor;
  /** Implicit: creatorDupaId din lib/data/creatori. */
  creatorDupaId?: RezolvaCreator;
  /** Implicit: data/creatori/texte-live.json. */
  texte?: unknown;
}

class EroareJob extends Error {
  constructor(cod: string) {
    super(cod);
    this.name = 'EroareJob';
  }
}

// Calea ține de variabilă, ca testele (care dau creatorDupaId) să nu depindă de lib/data/creatori.
const MODUL_CREATORI = '../data/creatori';
async function creatorImplicit(id: string): Promise<CreatorMotor | null | undefined> {
  const m = (await import(/* @vite-ignore */ MODUL_CREATORI)) as {
    creatorDupaId: (id: string) => CreatorMotor | null | undefined;
  };
  return m.creatorDupaId(id);
}

async function salveazaRaport(optiuni: OptiuniAnaliza, job: Job, raport: RaportAnaliza): Promise<void> {
  const date = raport as unknown as Record<string, unknown>;
  try {
    if (optiuni.magazin.salveazaRaport) {
      await optiuni.magazin.salveazaRaport(raport.creator_id, job.id, date);
      return;
    }
    if (optiuni.db) {
      await optiuni.db
        .insert(rapoarte)
        .values({ creator_id: raport.creator_id, job_id: job.id, date, generat_cu_ai: true })
        .onConflictDoUpdate({
          target: rapoarte.creator_id,
          set: { job_id: job.id, date, generat_cu_ai: true, creat_la: new Date() },
        });
      return;
    }
  } catch {
    throw new EroareJob('salvare_raport_esuata');
  }
  throw new EroareJob('fara_loc_pentru_raport');
}

/**
 * Rulează analiza unui creator (jobul analiza_creator). Fiecare pas emite in_lucru → gata („reincerc” la a doua
 * încercare, „esuat” la eșec). Un pas AI eșuat nu blochează jobul (raport parțial). Doar citire_profil eșuat
 * (creator inexistent) sau o eroare la salvarea raportului îl face esuat.
 */
export async function ruleazaJobAnaliza(job: Job, optiuni: OptiuniAnaliza): Promise<void> {
  const { magazin } = optiuni;
  const pasi = PASI.analiza_creator;
  const total = pasi.length;
  let curent = 1;

  const eveniment = (
    pas: PasDef,
    index: number,
    stare_pas: StarePas,
    stare_job: StareJob,
    mesaj: string | null,
    model: string | null,
  ): EvenimentProgres => ({
    job_id: job.id,
    tip_job: 'analiza_creator',
    pas: pas.cheie,
    eticheta: pas.eticheta,
    index,
    total,
    stare_pas,
    stare_job,
    mesaj,
    model,
    timestamp: new Date().toISOString(),
  });

  const observator: Observator = {
    async inceput(pas, index, model) {
      curent = index;
      await magazin.adaugaEveniment(job.id, eveniment(pas, index, 'in_lucru', 'in_lucru', null, model));
    },
    async reincerc(pas, index, model) {
      await magazin.adaugaEveniment(job.id, eveniment(pas, index, 'reincerc', 'in_lucru', 'Reîncerc.', model));
    },
    async sfarsit(info) {
      // raportul se scrie înainte de evenimentul final, ca ecranul să-l găsească imediat
      if (info.raport) await salveazaRaport(optiuni, job, info.raport);
      const stareJob: StareJob = info.fatal ? 'esuat' : info.stare === 'gata' && info.index === total ? 'gata' : 'in_lucru';
      await magazin.adaugaEveniment(
        job.id,
        eveniment(info.pas, info.index, info.stare, stareJob, info.mesaj, info.model),
      );
    },
  };

  try {
    if (job.tip_job !== 'analiza_creator') throw new EroareJob('tip_job_nesuportat');
    const rezolva: RezolvaCreator = optiuni.creatorDupaId ?? creatorImplicit;
    const creatorId = job.creator_id;
    await executaAnaliza(
      async () => (creatorId ? rezolva(creatorId) : null),
      { client: optiuni.client, modele: optiuni.modele, timeoutMs: optiuni.timeoutMs, semafor: optiuni.semafor, texte: optiuni.texte },
      observator,
    );
    await magazin.marcheazaGata(job.id);
  } catch (e) {
    // Mesajele sunt coduri scurte; nu trecem mai departe texte de eroare externe.
    const cod = e instanceof EroareFatala || e instanceof EroareJob ? e.message : 'eroare_necunoscuta';
    if (!(e instanceof EroareFatala)) {
      const pas = pasi[Math.min(Math.max(curent, 1), total) - 1]!;
      try {
        await magazin.adaugaEveniment(job.id, eveniment(pas, curent, 'esuat', 'esuat', cod, null));
      } catch {
        // dacă nici evenimentul nu se poate scrie, marcăm totuși jobul
      }
    }
    await magazin.marcheazaEsuat(job.id, cod);
  }
}
