"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import type { TipJob } from "@/lib/jobs/pasi";
import { conecteaza, type Conexiune, type CreeazaSursa, type StareConexiune } from "./conexiune";
import { citesteStareJob, creeazaEventSource } from "./sursa";
import { esteTerminal, reduce, stareInitiala, type StareControl } from "./stare";

export interface OptiuniProgres {
  tipJob?: TipJob;
  /** Implicit SSE real; în dezvoltare se poate da sursa din mock.ts. */
  creeazaSursa?: CreeazaSursa;
  maxIncercari?: number;
  intarzieMs?: (incercare: number) => number;
}

export interface RezultatProgres {
  stare: StareControl;
  conexiune: StareConexiune;
  /** Ceasul local, actualizat la 1 s cât timp jobul nu e terminat. */
  acum: number;
  reincearca: () => void;
}

/** Urmărește un job prin SSE. Cu `jobId` null nu face nimic. */
export function useProgresJob(jobId: string | null, opt: OptiuniProgres = {}): RezultatProgres {
  const tipJob = opt.tipJob ?? "analiza_creator";
  const optRef = useRef(opt);
  useEffect(() => {
    optRef.current = opt;
  });

  const [stare, dispatch] = useReducer(reduce, tipJob, (t: TipJob) => stareInitiala(t, Date.now()));
  const [conexiune, setConexiune] = useState<StareConexiune>({ tip: "ok" });
  const [acum, setAcum] = useState(() => Date.now());
  const ctrl = useRef<Conexiune | null>(null);

  useEffect(() => {
    if (!jobId) return;
    const o = optRef.current;
    dispatch({ tip: "reset", tipJob, acum: Date.now() });
    setConexiune({ tip: "ok" });
    const c = conecteaza({
      jobId,
      creeazaSursa: o.creeazaSursa ?? creeazaEventSource,
      laEveniment: (e) => dispatch({ tip: "eveniment", eveniment: e, acum: Date.now() }),
      laConexiune: setConexiune,
      laStareJob: (s) => dispatch({ tip: "stare_job", stare: s, acum: Date.now() }),
      verificaStare: () => citesteStareJob(jobId),
      maxIncercari: o.maxIncercari,
      intarzieMs: o.intarzieMs,
    });
    ctrl.current = c;
    return () => {
      c.inchide();
      ctrl.current = null;
    };
  }, [jobId, tipJob]);

  const terminat = esteTerminal(stare.faza);
  useEffect(() => {
    if (!jobId || terminat) return;
    setAcum(Date.now());
    const t = setInterval(() => setAcum(Date.now()), 1000);
    return () => clearInterval(t);
  }, [jobId, terminat]);

  return { stare, conexiune, acum, reincearca: () => ctrl.current?.reincearca() };
}
