import { describe, expect, it } from 'vitest';
import type { EvenimentProgres } from '../types';
import { PING, citesteDupa, esteTerminal, formateazaEveniment } from './sse';

const ev: EvenimentProgres = {
  job_id: 'job-1',
  tip_job: 'analiza_creator',
  pas: 'public',
  eticheta: 'Public',
  index: 2,
  total: 6,
  stare_pas: 'gata',
  stare_job: 'in_lucru',
  mesaj: 'Pas simulat.',
  model: null,
  timestamp: '2026-12-12T10:00:00.000Z',
};

describe('sse', () => {
  it('formatează un eveniment', () => {
    expect(formateazaEveniment(7, ev)).toBe(`id: 7\nevent: progres\ndata: ${JSON.stringify(ev)}\n\n`);
  });

  it('data este o singură linie și se poate parsa înapoi', () => {
    const text = formateazaEveniment(1, { ...ev, mesaj: 'linia 1\nlinia 2' });
    const linii = text.split('\n');
    expect(linii[0]).toBe('id: 1');
    expect(linii[1]).toBe('event: progres');
    expect(linii[2]!.startsWith('data: ')).toBe(true);
    expect(JSON.parse(linii[2]!.slice(6)).mesaj).toBe('linia 1\nlinia 2');
    expect(linii[3]).toBe('');
    expect(linii[4]).toBe('');
  });

  it('ping-ul e comentariu SSE', () => {
    expect(PING).toBe(': ping\n\n');
  });

  it('stări terminale', () => {
    expect(esteTerminal('gata')).toBe(true);
    expect(esteTerminal('esuat')).toBe(true);
    expect(esteTerminal('in_lucru')).toBe(false);
    expect(esteTerminal('in_coada')).toBe(false);
  });

  it('citește punctul de reluare', () => {
    expect(citesteDupa('5', null)).toBe(5);
    expect(citesteDupa(null, '9')).toBe(9);
    expect(citesteDupa('5', '9')).toBe(5);
    expect(citesteDupa(null, null)).toBe(0);
    expect(citesteDupa('abc', null)).toBe(0);
    expect(citesteDupa('-3', null)).toBe(0);
  });
});
