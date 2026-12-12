// Formatarea SSE, funcții pure.
import type { EvenimentProgres, StareJob } from '../types';

export const PING = ': ping\n\n';

export function formateazaEveniment(id: number, eveniment: EvenimentProgres): string {
  return `id: ${id}\nevent: progres\ndata: ${JSON.stringify(eveniment)}\n\n`;
}

export function esteTerminal(stare: StareJob): boolean {
  return stare === 'gata' || stare === 'esuat';
}

/** Din header-ul Last-Event-ID sau din ?dupa=. Valoare invalidă sau negativă înseamnă 0. */
export function citesteDupa(lastEventId: string | null, dupa: string | null): number {
  for (const brut of [lastEventId, dupa]) {
    if (brut === null || brut.trim() === '') continue;
    const n = Number(brut);
    if (Number.isInteger(n) && n >= 0) return n;
    return 0;
  }
  return 0;
}

export const HEADERE_SSE: Record<string, string> = {
  'Content-Type': 'text/event-stream; charset=utf-8',
  'Cache-Control': 'no-cache, no-transform',
  Connection: 'keep-alive',
  'X-Accel-Buffering': 'no',
};
