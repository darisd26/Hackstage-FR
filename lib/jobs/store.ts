// Magazinul de joburi: interfața, varianta în memorie (teste) și varianta Postgres (Drizzle).
import { randomUUID } from 'node:crypto';
import { and, asc, eq, gt, inArray, sql } from 'drizzle-orm';
import type { getDb } from '../db';
import { evenimenteJob, joburi, rapoarte, type Job } from '../db/schema';
import type { EvenimentProgres } from '../types';

export type { Job };

export interface JobNouDate {
  tip_job: EvenimentProgres['tip_job'];
  creator_id?: string | null;
  brand_id?: string | null;
}

export interface EvenimentRand {
  id: number;
  date: EvenimentProgres;
}

export interface MagazinJoburi {
  creeaza(date: JobNouDate): Promise<Job>;
  /** Preia atomic cel mai vechi job in_coada (îl trece in_lucru). null dacă nu e niciunul. */
  iaUrmatorulJob(): Promise<Job | null>;
  /** Întoarce id-ul rândului de eveniment. */
  adaugaEveniment(job_id: string, eveniment: EvenimentProgres): Promise<number>;
  evenimenteDupa(job_id: string, dupa_id: number): Promise<EvenimentRand[]>;
  stareJob(job_id: string): Promise<Job | null>;
  marcheazaGata(job_id: string): Promise<void>;
  marcheazaEsuat(job_id: string, mesaj: string): Promise<void>;
  /** La pornire: joburile rămase in_lucru se repun în coadă (evenimentele lor se șterg). Întoarce câte. */
  repuneInLucru(): Promise<number>;
  /** Upsert pe creator_id în rapoarte (opțional: doar analiza reală îl folosește). */
  salveazaRaport?(creator_id: string, job_id: string, date: Record<string, unknown>): Promise<void>;
  citesteRaport?(creator_id: string): Promise<{ job_id: string | null; date: Record<string, unknown> } | null>;
}

export function idJob(): string {
  return `job-${randomUUID()}`;
}

// ---------- În memorie ----------

export function magazinInMemorie(): MagazinJoburi {
  const joburiMap = new Map<string, Job>();
  let evenimente: { id: number; job_id: string; date: EvenimentProgres }[] = [];
  let urmatorulId = 1;
  const rapoarteMap = new Map<string, { job_id: string | null; date: Record<string, unknown> }>();

  return {
    async creeaza(date) {
      const job: Job = {
        id: idJob(),
        tip_job: date.tip_job,
        creator_id: date.creator_id ?? null,
        brand_id: date.brand_id ?? null,
        stare: 'in_coada',
        incercari: 0,
        eroare: null,
        creat_la: new Date(),
        inceput_la: null,
        terminat_la: null,
      };
      joburiMap.set(job.id, job);
      return { ...job };
    },
    async iaUrmatorulJob() {
      let gasit: Job | null = null;
      for (const j of joburiMap.values()) {
        if (j.stare !== 'in_coada') continue;
        if (!gasit || j.creat_la.getTime() < gasit.creat_la.getTime()) gasit = j;
      }
      if (!gasit) return null;
      gasit.stare = 'in_lucru';
      gasit.inceput_la = new Date();
      gasit.incercari += 1;
      return { ...gasit };
    },
    async adaugaEveniment(job_id, eveniment) {
      const id = urmatorulId++;
      evenimente.push({ id, job_id, date: eveniment });
      return id;
    },
    async evenimenteDupa(job_id, dupa_id) {
      return evenimente
        .filter((e) => e.job_id === job_id && e.id > dupa_id)
        .sort((a, b) => a.id - b.id)
        .map((e) => ({ id: e.id, date: e.date }));
    },
    async stareJob(job_id) {
      const j = joburiMap.get(job_id);
      return j ? { ...j } : null;
    },
    async marcheazaGata(job_id) {
      const j = joburiMap.get(job_id);
      if (!j) return;
      j.stare = 'gata';
      j.terminat_la = new Date();
    },
    async marcheazaEsuat(job_id, mesaj) {
      const j = joburiMap.get(job_id);
      if (!j) return;
      j.stare = 'esuat';
      j.eroare = mesaj;
      j.terminat_la = new Date();
    },
    async salveazaRaport(creator_id, job_id, date) {
      rapoarteMap.set(creator_id, { job_id, date });
    },
    async citesteRaport(creator_id) {
      return rapoarteMap.get(creator_id) ?? null;
    },
    async repuneInLucru() {
      let n = 0;
      for (const j of joburiMap.values()) {
        if (j.stare !== 'in_lucru') continue;
        j.stare = 'in_coada';
        j.inceput_la = null;
        evenimente = evenimente.filter((e) => e.job_id !== j.id);
        n += 1;
      }
      return n;
    },
  };
}

// ---------- Postgres ----------

export type Db = NonNullable<ReturnType<typeof getDb>>;

export function magazinPostgres(db: Db): MagazinJoburi {
  return {
    async creeaza(date) {
      const [r] = await db
        .insert(joburi)
        .values({
          id: idJob(),
          tip_job: date.tip_job,
          creator_id: date.creator_id ?? null,
          brand_id: date.brand_id ?? null,
        })
        .returning();
      if (!r) throw new Error('inserare_job_esuata');
      return r;
    },
    async iaUrmatorulJob() {
      const r = await db.execute(sql`
        UPDATE joburi
        SET stare = 'in_lucru', inceput_la = now(), incercari = incercari + 1
        WHERE id = (
          SELECT id FROM joburi
          WHERE stare = 'in_coada'
          ORDER BY creat_la
          FOR UPDATE SKIP LOCKED
          LIMIT 1
        )
        RETURNING *
      `);
      const rand = r.rows[0];
      return rand ? (rand as unknown as Job) : null;
    },
    async adaugaEveniment(job_id, eveniment) {
      const [r] = await db
        .insert(evenimenteJob)
        .values({ job_id, date: eveniment })
        .returning({ id: evenimenteJob.id });
      if (!r) throw new Error('inserare_eveniment_esuata');
      return r.id;
    },
    async evenimenteDupa(job_id, dupa_id) {
      return db
        .select({ id: evenimenteJob.id, date: evenimenteJob.date })
        .from(evenimenteJob)
        .where(and(eq(evenimenteJob.job_id, job_id), gt(evenimenteJob.id, dupa_id)))
        .orderBy(asc(evenimenteJob.id));
    },
    async stareJob(job_id) {
      const [r] = await db.select().from(joburi).where(eq(joburi.id, job_id)).limit(1);
      return r ?? null;
    },
    async marcheazaGata(job_id) {
      await db.update(joburi).set({ stare: 'gata', terminat_la: new Date() }).where(eq(joburi.id, job_id));
    },
    async marcheazaEsuat(job_id, mesaj) {
      await db
        .update(joburi)
        .set({ stare: 'esuat', eroare: mesaj, terminat_la: new Date() })
        .where(eq(joburi.id, job_id));
    },
    async salveazaRaport(creator_id, job_id, date) {
      await db
        .insert(rapoarte)
        .values({ creator_id, job_id, date, generat_cu_ai: true })
        .onConflictDoUpdate({
          target: rapoarte.creator_id,
          set: { job_id, date, generat_cu_ai: true, creat_la: new Date() },
        });
    },
    async citesteRaport(creator_id) {
      const [r] = await db.select().from(rapoarte).where(eq(rapoarte.creator_id, creator_id)).limit(1);
      return r ? { job_id: r.job_id, date: r.date } : null;
    },
    async repuneInLucru() {
      const randuri = await db
        .update(joburi)
        .set({ stare: 'in_coada', inceput_la: null })
        .where(eq(joburi.stare, 'in_lucru'))
        .returning({ id: joburi.id });
      const ids = randuri.map((r) => r.id);
      if (ids.length > 0) {
        await db.delete(evenimenteJob).where(inArray(evenimenteJob.job_id, ids));
      }
      return ids.length;
    },
  };
}
