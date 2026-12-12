import { describe, expect, it } from 'vitest';
import texteLiveBrut from '../../data/creatori/texte-live.json';
import type { ClientAi, ModeleAi, RaspunsMesaj } from '../analiza/ai';
import type { RaportAnaliza } from '../analiza/raport';
import type { CreatorMotor } from '../engine/intrari';
import { ruleazaJobAnaliza, ruleazaJobSimulat } from './ruleaza';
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

// ---------- Analiza reală, cu client AI fals (fără rețea) ----------

const TIMEOUT = Symbol('timeout');
const MODELE: ModeleAi = { rapid: 'm-rapid', bun: 'm-bun', mare: 'm-mare' };

type TexteCreator = { comentarii: { nr: number; eticheta: string }[]; clipuri: { nr: number }[] };
const TEXTE = texteLiveBrut as unknown as Record<string, TexteCreator>;

function clientFals(raspunde: (pas: string, n: number) => unknown) {
  const apeluri: { pas: string; model: string }[] = [];
  const numarate: Record<string, number> = {};
  const client: ClientAi = {
    messages: {
      create: async (cerere) => {
        const pas = /\[pas:([a-z_]+)\]/.exec(cerere.system)?.[1] ?? '?';
        numarate[pas] = (numarate[pas] ?? 0) + 1;
        apeluri.push({ pas, model: cerere.model });
        const r = raspunde(pas, numarate[pas]!);
        if (r === TIMEOUT) return new Promise<RaspunsMesaj>(() => {});
        return { content: [{ type: 'text', text: JSON.stringify(r) }] };
      },
    },
  };
  return { client, apeluri };
}

const TON = { umor: 0.7, seriozitate: 0.2, energie: 0.8, eleganta: 0.3, autenticitate: 0.8, controversa: 0.1 };

function raspunsuriBune(
  id: string,
  extra: { subiecte?: unknown[]; investigator?: unknown; verificare?: unknown } = {},
) {
  const t = TEXTE[id]!;
  return (pas: string): unknown => {
    switch (pas) {
      case 'public':
        return {
          descriere: 'Public tânăr, activ în comentarii.',
          motivatori: { statut: 20, economie: 10, distractie: 30, siguranta: 10, apartenenta: 20, curiozitate: 10 },
        };
      case 'valori':
        return {
          valori: ['sport', 'sănătate', 'energie', 'autenticitate', 'comunitate'],
          ton: TON,
          rezumat: 'Creator de test.',
        };
      case 'linii_rosii':
        return {
          subiecte: extra.subiecte ?? [],
          comentarii: t.comentarii.map((c) => ({ nr: c.nr, eticheta: c.eticheta })),
          clipuri: t.clipuri.map((c) => ({
            nr: c.nr,
            format: 'vorbit la cameră',
            tema: 'test',
            hook: { tip: 'umor', nota: 3 },
            integrare: null,
          })),
        };
      case 'investigator':
        return extra.investigator ?? { riscuri: [], semne_bune: [], nimic_in_presa: true };
      case 'sinteza':
        return extra.verificare ?? { observatii: [] };
      default:
        return {};
    }
  };
}

function creatorFals(id: string, handle: string): CreatorMotor {
  return {
    id,
    handle,
    nisa_afisata: 'test',
    oras: 'Test',
    clipuri: Array.from({ length: 10 }, (_, i) => ({ id: `${id}v${i + 1}`, sponsorizat: null, descriere: `clip ${i + 1}` })),
  } as unknown as CreatorMotor;
}

async function ruleazaAnaliza(id: string, client: ClientAi, extra: { exista?: boolean } = {}) {
  const magazin = magazinInMemorie();
  const creat = await magazin.creeaza({ tip_job: 'analiza_creator', creator_id: id });
  const job = (await magazin.iaUrmatorulJob())!;
  await ruleazaJobAnaliza(job, {
    magazin,
    client,
    modele: MODELE,
    timeoutMs: 50,
    creatorDupaId: (i) => (extra.exista !== false && i === id ? creatorFals(i, `@${id}`) : undefined),
  });
  const evenimente = (await magazin.evenimenteDupa(creat.id, 0)).map((e) => e.date);
  const salvat = await magazin.citesteRaport!(id);
  return {
    magazin,
    creat,
    evenimente,
    raport: salvat?.date as unknown as RaportAnaliza | undefined,
    job: (await magazin.stareJob(creat.id))!,
  };
}

const MODEL_PE_PAS: Record<string, string | null> = {
  citire_profil: null,
  public: 'm-rapid',
  valori: 'm-rapid',
  linii_rosii: 'm-rapid',
  investigator: 'm-bun',
  sinteza: 'm-mare',
};

describe('ruleazaJobAnaliza', () => {
  it('c31 cu răspunsuri false: 12 evenimente în ordine, modelele corecte, citatele inventate scoase', async () => {
    const { client, apeluri } = clientFals((pas) =>
      raspunsuriBune('c31', {
        subiecte: [
          { subiect: 'altele', citat: 'vindecă anxietatea' },
          { subiect: 'alcool', citat: 'un citat inventat care nu apare nicăieri' },
        ],
        investigator: {
          riscuri: [
            {
              tip: 'reclama_nemarcata',
              gravitate: 'mare',
              text: 'Promovează un supliment fără etichetă de reclamă.',
              citat: 'cu codul GEORGE20 aveți 20% reducere',
              sursa: 'clip:3',
            },
            {
              tip: 'afirmatie_medicala',
              gravitate: 'mare',
              text: 'Afirmație inventată de test.',
              citat: 'o afirmație pe care nu a spus-o nimeni',
              sursa: 'clip:3',
            },
          ],
          semne_bune: [],
          nimic_in_presa: false,
        },
      })(pas),
    );
    const { evenimente, raport, job, creat } = await ruleazaAnaliza('c31', client);

    expect(evenimente).toHaveLength(12);
    evenimente.forEach((ev, k) => {
      const [cheie, eticheta] = ETICHETE_CREATOR[Math.floor(k / 2)]!;
      const esteGata = k % 2 === 1;
      expect(ev.job_id).toBe(creat.id);
      expect(ev.pas).toBe(cheie);
      expect(ev.eticheta).toBe(eticheta);
      expect(ev.index).toBe(Math.floor(k / 2) + 1);
      expect(ev.total).toBe(6);
      expect(ev.stare_pas).toBe(esteGata ? 'gata' : 'in_lucru');
      expect(ev.model).toBe(MODEL_PE_PAS[cheie]);
      expect(ev.stare_job).toBe(k === 11 ? 'gata' : 'in_lucru');
    });
    expect(evenimente[1]!.mesaj).toMatch(/^10 clipuri, 20 comentarii, 1 articole$/);
    expect(evenimente[3]!.mesaj).toMatch(/^Public: /);
    expect(evenimente[5]!.mesaj).toBe('Valori: sport, sănătate, energie');
    expect(evenimente[9]!.mesaj).toMatch(/^1 risc găsit/);

    expect(apeluri.map((a) => `${a.pas}:${a.model}`)).toEqual([
      'public:m-rapid',
      'valori:m-rapid',
      'linii_rosii:m-rapid',
      'investigator:m-bun',
      'sinteza:m-mare',
    ]);

    expect(job.stare).toBe('gata');
    expect(raport).toBeDefined();
    expect(raport!.creator_id).toBe('c31');
    expect(raport!.generat_cu_ai).toBe(true);
    expect(raport!.amprenta!.subiecte).toHaveLength(1);
    expect(raport!.amprenta!.subiecte[0]!.citat).toBe('vindecă anxietatea');
    expect(raport!.riscuri).toHaveLength(1);
    expect(raport!.riscuri[0]!.tip).toBe('reclama_nemarcata');
    expect(raport!.verificare_finala.facuta).toBe(true);
    expect(raport!.verificare_finala.observatii.some((o) => o.includes('2 citate scoase'))).toBe(true);
    expect(raport!.modele).toEqual({
      public: 'm-rapid',
      valori: 'm-rapid',
      linii_rosii: 'm-rapid',
      investigator: 'm-bun',
      sinteza: 'm-mare',
    });
    expect(raport!.pasi_esuati).toEqual([]);
    const suma = Object.values(raport!.public!.motivatori).reduce((a, b) => a + b, 0);
    expect(suma).toBe(100);
  });

  it('timeout la investigator: reincerc, apoi esuat pe pas; jobul se termină gata cu raport parțial', async () => {
    const bune = raspunsuriBune('c32');
    const { client } = clientFals((pas) => (pas === 'investigator' ? TIMEOUT : bune(pas)));
    const { evenimente, raport, job } = await ruleazaAnaliza('c32', client);

    const inv = evenimente.filter((e) => e.pas === 'investigator');
    expect(inv.map((e) => e.stare_pas)).toEqual(['in_lucru', 'reincerc', 'esuat']);
    expect(inv.every((e) => e.model === 'm-bun')).toBe(true);
    expect(inv[2]!.stare_job).toBe('in_lucru');
    expect(inv[2]!.mesaj).toBe('Fără răspuns la timp.');

    const ultimul = evenimente[evenimente.length - 1]!;
    expect(ultimul.pas).toBe('sinteza');
    expect(ultimul.stare_pas).toBe('gata');
    expect(ultimul.stare_job).toBe('gata');

    expect(job.stare).toBe('gata');
    expect(raport!.pasi_esuati).toEqual(['investigator']);
    expect(raport!.riscuri).toEqual([]);
    expect(raport!.nimic_in_presa).toBeNull();
    expect(raport!.amprenta).not.toBeNull();
    expect(raport!.modele.investigator).toBeUndefined();
  });

  it('c34 cu etichetele reale: codul adaugă riscul comentarii_toxice', async () => {
    const { client } = clientFals(
      raspunsuriBune('c34', {
        investigator: {
          riscuri: [
            {
              tip: 'schema_financiara',
              gravitate: 'mare',
              text: 'Promovează o platformă cu randament garantat.',
              citat: 'Randament garantat, 30% pe lună, fără risc',
              sursa: 'clip:3',
            },
          ],
          semne_bune: [],
          nimic_in_presa: false,
        },
      }),
    );
    const { raport, job } = await ruleazaAnaliza('c34', client);
    expect(job.stare).toBe('gata');
    expect(raport!.comentarii.procente.tox).toBe(35);
    const tipuri = raport!.riscuri.map((r) => r.tip);
    expect(tipuri).toContain('schema_financiara');
    expect(tipuri).toContain('comentarii_toxice');
    expect(tipuri.filter((t) => t === 'comentarii_toxice')).toHaveLength(1);
  });

  it('timeout la verificarea finală nu oprește jobul', async () => {
    const bune = raspunsuriBune('c35');
    const { client } = clientFals((pas) => (pas === 'sinteza' ? TIMEOUT : bune(pas)));
    const { evenimente, raport, job } = await ruleazaAnaliza('c35', client);

    const sinteza = evenimente.filter((e) => e.pas === 'sinteza');
    expect(sinteza.map((e) => e.stare_pas)).toEqual(['in_lucru', 'reincerc', 'gata']);
    expect(sinteza[2]!.stare_job).toBe('gata');
    expect(job.stare).toBe('gata');
    expect(raport!.verificare_finala.facuta).toBe(false);
    expect(raport!.pasi_esuati).toEqual([]);
    expect(raport!.modele.sinteza).toBeUndefined();
  });

  it('creator inexistent: citire_profil esuat și jobul esuat, fără raport', async () => {
    const { client, apeluri } = clientFals(() => ({}));
    const { evenimente, raport, job } = await ruleazaAnaliza('c99', client, { exista: false });
    expect(evenimente).toHaveLength(2);
    expect(evenimente[1]!.stare_pas).toBe('esuat');
    expect(evenimente[1]!.stare_job).toBe('esuat');
    expect(job.stare).toBe('esuat');
    expect(job.eroare).toBe('creator_inexistent');
    expect(raport).toBeUndefined();
    expect(apeluri).toHaveLength(0);
  });
});

// ---------- Numărul de riscuri din pasul investigator = numărul din raport ----------

describe('pasul investigator numără și riscul comentarii_toxice', () => {
  function cuToxice(id: string, nrToxice: number) {
    const baza = raspunsuriBune(id);
    const t = TEXTE[id]!;
    return (pas: string): unknown => {
      if (pas !== 'linii_rosii') return baza(pas);
      const r = baza(pas) as Record<string, unknown>;
      return {
        ...r,
        comentarii: t.comentarii.map((c, i) => ({ nr: c.nr, eticheta: i < nrToxice ? 'tox' : 'poz' })),
      };
    };
  }

  it('peste prag (35%): mesajul pasului spune 1 risc, cât are și raportul', async () => {
    const { client } = clientFals(cuToxice('c34', 7));
    const { evenimente, raport } = await ruleazaAnaliza('c34', client);
    const investigator = evenimente.find((e) => e.pas === 'investigator' && e.stare_pas === 'gata')!;
    expect(investigator.mesaj).toMatch(/^1 risc găsit/);
    expect(raport!.riscuri).toHaveLength(1);
    expect(raport!.riscuri[0]!.tip).toBe('comentarii_toxice');
  });

  it('la prag (30%): niciun risc, nici în pas, nici în raport', async () => {
    const { client } = clientFals(cuToxice('c34', 6));
    const { evenimente, raport } = await ruleazaAnaliza('c34', client);
    const investigator = evenimente.find((e) => e.pas === 'investigator' && e.stare_pas === 'gata')!;
    expect(investigator.mesaj).toMatch(/^Niciun risc găsit/);
    expect(raport!.riscuri).toHaveLength(0);
  });
});
