import { describe, expect, it } from 'vitest';
import { magazinInMemorie } from './store';

describe('magazinInMemorie', () => {
  it('două preluări simultane nu iau același job', async () => {
    const magazin = magazinInMemorie();
    await magazin.creeaza({ tip_job: 'analiza_creator', creator_id: 'c31' });
    const [a, b] = await Promise.all([magazin.iaUrmatorulJob(), magazin.iaUrmatorulJob()]);
    expect([a, b].filter((j) => j !== null)).toHaveLength(1);
  });

  it('preia joburile în ordinea creării și numără încercările', async () => {
    const magazin = magazinInMemorie();
    const primul = await magazin.creeaza({ tip_job: 'analiza_creator', creator_id: 'c31' });
    await new Promise((r) => setTimeout(r, 5));
    const al2lea = await magazin.creeaza({ tip_job: 'analiza_creator', creator_id: 'c32' });
    const a = (await magazin.iaUrmatorulJob())!;
    const b = (await magazin.iaUrmatorulJob())!;
    expect(a.id).toBe(primul.id);
    expect(b.id).toBe(al2lea.id);
    expect(a.stare).toBe('in_lucru');
    expect(a.incercari).toBe(1);
    expect(await magazin.iaUrmatorulJob()).toBeNull();
  });

  it('id-ul jobului începe cu job-', async () => {
    const magazin = magazinInMemorie();
    const j = await magazin.creeaza({ tip_job: 'brand', brand_id: 'brand-01' });
    expect(j.id).toMatch(/^job-/);
  });

  it('repuneInLucru repune jobul în coadă și șterge evenimentele lui', async () => {
    const magazin = magazinInMemorie();
    const j = await magazin.creeaza({ tip_job: 'analiza_creator', creator_id: 'c33' });
    await magazin.iaUrmatorulJob();
    expect(await magazin.repuneInLucru()).toBe(1);
    expect((await magazin.stareJob(j.id))!.stare).toBe('in_coada');
    expect((await magazin.iaUrmatorulJob())!.id).toBe(j.id);
  });

  it('evenimenteDupa întoarce doar id-urile mai mari', async () => {
    const magazin = magazinInMemorie();
    const j = await magazin.creeaza({ tip_job: 'analiza_creator', creator_id: 'c34' });
    const ev = {
      job_id: j.id,
      tip_job: 'analiza_creator' as const,
      pas: 'x',
      eticheta: 'X',
      index: 1,
      total: 1,
      stare_pas: 'gata' as const,
      stare_job: 'gata' as const,
      mesaj: null,
      model: null,
      timestamp: new Date().toISOString(),
    };
    const id1 = await magazin.adaugaEveniment(j.id, ev);
    const id2 = await magazin.adaugaEveniment(j.id, ev);
    expect(id2).toBeGreaterThan(id1);
    expect((await magazin.evenimenteDupa(j.id, id1)).map((e) => e.id)).toEqual([id2]);
  });
});
