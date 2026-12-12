import type { Semafor } from "@/lib/types";
import styles from "./ui.module.css";

export interface RiskLightProps {
  semafor: Semafor;
  motiv: string;
}

const CONFIG: Record<Semafor, { cuvant: string; punct: string }> = {
  verde: { cuvant: "RISC SCĂZUT", punct: styles.punctVerde },
  galben: { cuvant: "DE VERIFICAT", punct: styles.punctChihlimbar },
  rosu: { cuvant: "RISC RIDICAT", punct: styles.punctRosu },
};

/** Punct colorat + cuvânt + motiv. Culoarea nu apare niciodată singură. */
export function RiskLight({ semafor, motiv }: RiskLightProps) {
  const config = CONFIG[semafor];
  return (
    <div className={styles.risc}>
      <div className={styles.riscCap}>
        <span className={`${styles.punct} ${config.punct}`} aria-hidden="true" />
        <span className={styles.cuvant}>{config.cuvant}</span>
      </div>
      <p className={styles.motiv}>{motiv}</p>
    </div>
  );
}
