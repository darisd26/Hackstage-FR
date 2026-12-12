// Bucla de preluare a joburilor: la interval fix, cel mult `concurenta` joburi în paralel.
import type { Job, MagazinJoburi } from './store';

export interface OptiuniBucla {
  magazin: MagazinJoburi;
  concurenta: number;
  ruleaza: (job: Job) => Promise<void>;
  intervalMs?: number;
  log?: (mesaj: string) => void;
}

export interface Bucla {
  porneste(): void;
  /** Oprește preluarea și așteaptă joburile în curs. */
  opreste(): Promise<void>;
}

function descrie(e: unknown): string {
  if (e && typeof e === 'object' && 'code' in e && typeof (e as { code: unknown }).code === 'string') {
    return (e as { code: string }).code;
  }
  return e instanceof Error ? e.name : 'eroare';
}

export function creeazaBucla(optiuni: OptiuniBucla): Bucla {
  const interval = optiuni.intervalMs ?? 500;
  const log = optiuni.log ?? (() => {});
  const active = new Set<Promise<void>>();
  let oprit = true;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let tickCurent: Promise<void> | null = null;

  async function tick(): Promise<void> {
    try {
      while (!oprit && active.size < optiuni.concurenta) {
        const job = await optiuni.magazin.iaUrmatorulJob();
        if (!job) break;
        const p: Promise<void> = optiuni
          .ruleaza(job)
          .catch((e) => log(`[worker] job eșuat la rulare (${descrie(e)})`))
          .finally(() => {
            active.delete(p);
          });
        active.add(p);
      }
    } catch (e) {
      log(`[worker] eroare la preluarea joburilor (${descrie(e)})`);
    }
  }

  function programeaza(ms: number): void {
    if (oprit) return;
    timer = setTimeout(() => {
      timer = null;
      tickCurent = tick().finally(() => {
        tickCurent = null;
        programeaza(interval);
      });
    }, ms);
  }

  return {
    porneste() {
      if (!oprit) return;
      oprit = false;
      programeaza(0);
    },
    async opreste() {
      oprit = true;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (tickCurent) await tickCurent;
      await Promise.allSettled([...active]);
    },
  };
}
