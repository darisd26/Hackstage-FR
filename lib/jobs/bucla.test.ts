import { describe, expect, it } from 'vitest';
import { creeazaBucla } from './bucla';
import { magazinInMemorie } from './store';

const somn = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

async function asteaptaPana(conditie: () => boolean, limitaMs = 3000) {
  const start = Date.now();
  while (!conditie()) {
    if (Date.now() - start > limitaMs) throw new Error('timeout in test');
    await somn(5);
  }
}

describe('creeazaBucla', () => {
  it('respectă limita de concurență și duce toate joburile la capăt', async () => {
    const magazin = magazinInMemorie();
    for (let k = 0; k < 5; k++) {
      await magazin.creeaza({ tip_job: 'analiza_creator', creator_id: `c3${k}` });
    }
    let curent = 0;
    let maxim = 0;
    let terminate = 0;
    const bucla = creeazaBucla({
      magazin,
      concurenta: 2,
      intervalMs: 5,
      ruleaza: async (job) => {
        curent += 1;
        maxim = Math.max(maxim, curent);
        await somn(30);
        curent -= 1;
        await magazin.marcheazaGata(job.id);
        terminate += 1;
      },
    });
    bucla.porneste();
    await asteaptaPana(() => terminate === 5);
    await bucla.opreste();
    expect(maxim).toBe(2);
  });

  it('opreste() așteaptă joburile în curs', async () => {
    const magazin = magazinInMemorie();
    await magazin.creeaza({ tip_job: 'analiza_creator', creator_id: 'c31' });
    let pornit = false;
    let gata = false;
    const bucla = creeazaBucla({
      magazin,
      concurenta: 1,
      intervalMs: 5,
      ruleaza: async () => {
        pornit = true;
        await somn(60);
        gata = true;
      },
    });
    bucla.porneste();
    await asteaptaPana(() => pornit);
    await bucla.opreste();
    expect(gata).toBe(true);
  });

  it('după opreste() nu mai preia joburi', async () => {
    const magazin = magazinInMemorie();
    const bucla = creeazaBucla({ magazin, concurenta: 1, intervalMs: 5, ruleaza: async () => {} });
    bucla.porneste();
    await bucla.opreste();
    const j = await magazin.creeaza({ tip_job: 'analiza_creator', creator_id: 'c35' });
    await somn(40);
    expect((await magazin.stareJob(j.id))!.stare).toBe('in_coada');
  });
});
