// Conexiunea SSE, fără React: reconectare cu pauză crescătoare, reluare de la ultimul eveniment primit,
// ignorarea duplicatelor. Sursa (EventSource sau mock) se injectează, ca să poată fi testată.
import type { EvenimentProgres, StareJob } from "@/lib/types";
import { esteTerminal } from "./stare";

export type StareConexiune =
  | { tip: "ok" }
  | { tip: "reconectare"; incercare: number; max: number }
  | { tip: "pierduta" };

export interface HandlereSursa {
  onDeschis(): void;
  /** `id` e id-ul evenimentului SSE (0 dacă lipsește). */
  onEveniment(e: EvenimentProgres, id: number): void;
  onEroare(): void;
}

export type CreeazaSursa = (jobId: string, dupa: number, h: HandlereSursa) => { close(): void };

export interface OptiuniConexiune {
  jobId: string;
  creeazaSursa: CreeazaSursa;
  laEveniment: (e: EvenimentProgres) => void;
  laConexiune: (c: StareConexiune) => void;
  /** Apelat dacă, după ce renunțăm la reconectare, aflăm că jobul e totuși terminat. */
  laStareJob?: (s: StareJob) => void;
  verificaStare?: () => Promise<StareJob | null>;
  maxIncercari?: number;
  intarzieMs?: (incercare: number) => number;
}

export interface Conexiune {
  inchide(): void;
  /** Reia de la zero numărul de încercări (butonul „Încearcă din nou”). */
  reincearca(): void;
}

export function conecteaza(o: OptiuniConexiune): Conexiune {
  const max = o.maxIncercari ?? 5;
  const intarzie = o.intarzieMs ?? ((n: number) => Math.min(1000 * 2 ** (n - 1), 8000));
  let ultim = 0;
  let incercare = 0;
  let terminat = false;
  let inchis = false;
  let gen = 0;
  let sursa: { close(): void } | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  function opresteSursa() {
    gen++;
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
    const s = sursa;
    sursa = null;
    s?.close();
  }

  function pierduta() {
    o.laConexiune({ tip: "pierduta" });
    if (!o.verificaStare) return;
    void o
      .verificaStare()
      .then((s) => {
        if (s && esteTerminal(s) && !inchis && !terminat) {
          terminat = true;
          o.laStareJob?.(s);
          o.laConexiune({ tip: "ok" });
        }
      })
      .catch(() => {});
  }

  function deschide() {
    const g = ++gen;
    const s = o.creeazaSursa(o.jobId, ultim, {
      onDeschis() {
        if (g !== gen || inchis) return;
        // contorul NU se resetează aici: o conexiune care se deschide și cade imediat trebuie să se oprească la max
        o.laConexiune({ tip: "ok" });
      },
      onEveniment(e, id) {
        if (g !== gen || inchis || terminat) return;
        if (id > 0 && id <= ultim) return; // duplicat după reconectare
        if (id > 0) ultim = id;
        incercare = 0; // legătura chiar funcționează: un eveniment a ajuns
        o.laEveniment(e);
        if (esteTerminal(e.stare_job)) {
          terminat = true;
          opresteSursa();
          o.laConexiune({ tip: "ok" });
        }
      },
      onEroare() {
        if (g !== gen || inchis || terminat) return;
        // preluăm reconectarea noi, ca să numărăm încercările și să reluăm de la `ultim`
        const veche = sursa;
        sursa = null;
        veche?.close();
        incercare++;
        if (incercare > max) {
          pierduta();
          return;
        }
        o.laConexiune({ tip: "reconectare", incercare, max });
        timer = setTimeout(() => {
          timer = null;
          if (!inchis && !terminat) deschide();
        }, intarzie(incercare));
      },
    });
    if (g !== gen) s.close();
    else sursa = s;
  }

  deschide();

  return {
    inchide() {
      inchis = true;
      opresteSursa();
    },
    reincearca() {
      if (inchis || terminat) return;
      opresteSursa();
      incercare = 0;
      o.laConexiune({ tip: "reconectare", incercare: 1, max });
      deschide();
    },
  };
}
