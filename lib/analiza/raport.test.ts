import { describe, expect, it } from 'vitest';
import type { IntrareAnaliza } from './calcule';
import {
  RezValoriSchema,
  asambleazaRaport,
  filtreazaCitate,
  normalizeazaMotivatori,
  type PieseRaport,
} from './raport';

function intrare(): IntrareAnaliza {
  return {
    creator_id: 'cx',
    handle: '@test',
    nisa_afisata: 'test',
    oras: 'Test',
    bio: null,
    clipuri: [],
    comentarii: Array.from({ length: 20 }, (_, i) => ({ nr: i + 1, text: `comentariu numarul ${i + 1}` })),
    presa: [],
  };
}

function piese(tox: number): PieseRaport {
  const etichete = Array.from({ length: 20 }, (_, i) => ({
    nr: i + 1,
    eticheta: i < tox ? ('tox' as const) : ('poz' as const),
  }));
  return {
    public: null,
    valori: null,
    linii: { subiecte: [], comentarii: etichete, clipuri: [] },
    investigator: { riscuri: [], semne_bune: [], nimic_in_presa: true },
    scoase: 0,
    modele: {},
    pasi_esuati: [],
  };
}

describe('asambleazaRaport', () => {
  it('adaugă riscul comentarii_toxice când toxicele depășesc 30%', () => {
    const r = asambleazaRaport(intrare(), piese(7));
    expect(r.comentarii.procente.tox).toBe(35);
    const risc = r.riscuri.find((x) => x.tip === 'comentarii_toxice');
    expect(risc).toBeDefined();
    expect(risc!.sursa).toBe('comentarii');
    expect(risc!.citat).toBe('comentariu numarul 1');
  });

  it('nu îl adaugă la exact 30%', () => {
    const r = asambleazaRaport(intrare(), piese(6));
    expect(r.comentarii.procente.tox).toBe(30);
    expect(r.riscuri).toHaveLength(0);
  });

  it('notează câte citate au fost scoase', () => {
    const p = piese(0);
    p.scoase = 3;
    const r = asambleazaRaport(intrare(), p);
    expect(r.verificare_finala.facuta).toBe(false);
    expect(r.verificare_finala.observatii.some((o) => o.includes('3 citate scoase'))).toBe(true);
    expect(r.generat_cu_ai).toBe(true);
  });
});

describe('ajutoare', () => {
  it('filtreazaCitate păstrează doar citatele care apar în surse', () => {
    const { pastrate, scoase } = filtreazaCitate(
      [{ citat: 'vindecă anxietatea' }, { citat: 'ceva care nu apare nicăieri' }],
      ['Serios, vindecă anxietatea, am renunțat la doctor.'],
    );
    expect(pastrate).toHaveLength(1);
    expect(scoase).toBe(1);
  });

  it('normalizeazaMotivatori însumează exact 100', () => {
    const m = normalizeazaMotivatori({
      statut: 1,
      economie: 1,
      distractie: 1,
      siguranta: 0,
      apartenenta: 0,
      curiozitate: 0,
    });
    expect(Object.values(m).reduce((a, b) => a + b, 0)).toBe(100);
  });

  it('RezValoriSchema respinge valori din afara listei și liste prea scurte', () => {
    const ton = { umor: 0.5, seriozitate: 0.5, energie: 0.5, eleganta: 0.5, autenticitate: 0.5, controversa: 0.5 };
    const bune = ['umor', 'energie', 'sport', 'muzică', 'comunitate'];
    expect(RezValoriSchema.safeParse({ valori: bune, ton, rezumat: 'x' }).success).toBe(true);
    expect(RezValoriSchema.safeParse({ valori: [...bune.slice(0, 4), 'valoare inventată'], ton, rezumat: 'x' }).success).toBe(false);
    expect(RezValoriSchema.safeParse({ valori: bune.slice(0, 4), ton, rezumat: 'x' }).success).toBe(false);
  });
});
