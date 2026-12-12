// Costul colaborării: onorariu, vizualizări estimate cu interval, cost pe vizualizare și la 1.000, față de prețul mediu al nișei.
// Cifrele vin de pe card (calculate de motor); aici doar se formatează românește. Ce lipsește rămâne „necunoscut”.

import { fmtEur, fmtNumar, fmtProcent } from "@/lib/engine/format";
import type { PotrivireCreator } from "@/lib/types";
import styles from "./detaliu.module.css";

export interface CostProps {
  card: PotrivireCreator;
  /** prețul mediu la 1.000 de vizualizări în nișa creatorului; null = nu există în date */
  cpmNisa: number | null;
}

function comparatie(cost: number, cpm: number): string {
  const diferenta = ((cost - cpm) / cpm) * 100;
  if (Math.abs(diferenta) < 1) return `la nivelul prețului mediu al nișei (${fmtEur(cpm)} la 1.000 de vizualizări)`;
  return `cu ${fmtProcent(Math.abs(diferenta), 0)} ${diferenta < 0 ? "sub" : "peste"} prețul mediu al nișei (${fmtEur(cpm)} la 1.000 de vizualizări)`;
}

export function Cost({ card, cpmNisa }: CostProps) {
  const p = card.predictie;
  const ascunse = p.vizualizari === null;
  const cost1000 = card.cost_la_1000_eur;

  return (
    <div className={styles.cost}>
      <dl className={styles.costGrila}>
        <div className={styles.costCifra}>
          <dt>Onorariu</dt>
          <dd className={`mono ${styles.costMare}`}>{fmtEur(card.onorariu_eur)}</dd>
        </div>
        <div className={styles.costCifra}>
          <dt>Vizualizări estimate</dt>
          <dd className={`mono ${styles.costMare}`}>{ascunse ? "necunoscut" : `~${fmtNumar(p.vizualizari!, 0)}`}</dd>
        </div>
        <div className={styles.costCifra}>
          <dt>Cost pe vizualizare</dt>
          <dd className={`mono ${styles.costMare}`}>
            {card.cost_pe_vizualizare_eur === null ? "necunoscut" : `~${fmtNumar(card.cost_pe_vizualizare_eur, 4)} €`}
          </dd>
        </div>
        <div className={styles.costCifra}>
          <dt>Cost la 1.000 de vizualizări</dt>
          <dd className={`mono ${styles.costMare}`}>{cost1000 === null ? "necunoscut" : fmtEur(cost1000, 1)}</dd>
        </div>
      </dl>

      {p.min !== null && p.max !== null && (
        <p>
          Interval estimat: <span className="mono">{fmtNumar(p.min, 0)}</span> – <span className="mono">{fmtNumar(p.max, 0)}</span> vizualizări (± {fmtProcent(p.interval_procent, 0)}).
        </p>
      )}
      {ascunse && <p>Vizualizările sunt ascunse, deci nu putem estima costul pe vizualizare. Cere-i statisticile.</p>}
      {cost1000 !== null && cpmNisa !== null && (
        <p>
          Costul la 1.000 de vizualizări e <strong>{comparatie(cost1000, cpmNisa)}</strong>.
        </p>
      )}
    </div>
  );
}
