import { describe, expect, it } from 'vitest';
import { ruleazaJobSimulat } from './ruleaza';
import { magazinInMemorie } from './store';

const ETICHETE_CREATOR = [
  ['citire_profil', 'Citesc profilul'],
  ['public', 'Public'],
  ['valori', 'Valori'],
  ['linii_rosii', 'Linii roșii'],
  ['investigator', 'Verific riscurile'],
  ['sinteza', 'Scriu raportul'],
] as const;

describe('ruleazaJobSimulat', () => {
  it('analiza_creator dă 12 evenimente în ordine și jobul devine gata', async () => {
    const magazin = magazinInMemorie();
    const creat = await magazin.creeaza({ tip_job: 'analiza_creator', creator_id: 'c31' });
    const job = (await magazin.iaUrmatorulJob())!;
    await ruleazaJobSimulat(job, { magazin, intarziereMs: 0 });

    const evenimente = (await magazin.evenimenteDupa(creat.id, 0)).map((e) => e.date);
    expect(evenimente).toHaveLength(12);

    evenimente.forEach((ev, k) => {
      const [cheie, eticheta] = ETICHETE_CREATOR[Math.floor(k / 2)]!;
      const esteGata = k % 2 === 1;
      expect(ev.job_id).toBe(creat.id);
      expect(ev.tip_job).toBe('analiza_creator');
      expect(ev.pas).toBe(cheie);
      expect(ev.eticheta).toBe(eticheta);
      expect(ev.index).toBe(Math.floor(k / 2) + 1);
      expect(ev.total).toBe(6);
      expect(ev.stare_pas).toBe(esteGata ? 'gata' : 'in_lucru');
      expect(ev.mesaj).toBe(esteGata ? 'Pas simulat.' : null);
      expect(ev.model).toBeNull();
      expect(Number.isNaN(Date.parse(ev.timestamp))).toBe(false);
      expect(ev.stare_job).toBe(k === 11 ? 'gata' : 'in_lucru');
    });

    expect((await magazin.stareJob(creat.id))!.stare).toBe('gata');
  });

  it('jobul de brand are 5 pași', async () => {
    const magazin = magazinInMemorie();
    const creat = await magazin.creeaza({ tip_job: 'brand', brand_id: 'brand-01' });
    const job = (await magazin.iaUrmatorulJob())!;
    await ruleazaJobSimulat(job, { magazin, intarziereMs: 0 });
    const evenimente = (await magazin.evenimenteDupa(creat.id, 0)).map((e) => e.date);
    expect(evenimente).toHaveLength(10);
    expect(evenimente.map((e) => e.eticheta).filter((_, k) => k % 2 === 0)).toEqual([
      'Citesc site-ul',
      'Public',
      'Valori',
      'Linii roșii',
      'Caut creatori',
    ]);
    expect(evenimente[9]!.stare_job).toBe('gata');
  });

  it('la eroare emite esuat și marchează jobul esuat cu mesajul', async () => {
    const magazin = magazinInMemorie();
    const creat = await magazin.creeaza({ tip_job: 'analiza_creator', creator_id: 'c32' });
    const job = (await magazin.iaUrmatorulJob())!;
    await ruleazaJobSimulat(job, {
      magazin,
      intarziereMs: 0,
      executaPas: async (_pas, index) => {
        if (index === 3) throw new Error('pas_picat');
      },
    });

    const evenimente = (await magazin.evenimenteDupa(creat.id, 0)).map((e) => e.date);
    const ultimul = evenimente[evenimente.length - 1]!;
    expect(ultimul.stare_pas).toBe('esuat');
    expect(ultimul.stare_job).toBe('esuat');
    expect(ultimul.pas).toBe('valori');
    expect(ultimul.mesaj).toBe('pas_picat');
    expect(evenimente).toHaveLength(6);

    const dupa = (await magazin.stareJob(creat.id))!;
    expect(dupa.stare).toBe('esuat');
    expect(dupa.eroare).toBe('pas_picat');
  });
});
