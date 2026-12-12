"use client";

import styles from "./ui.module.css";

export interface FilterPillProps {
  eticheta: string;
  numar: number;
  activ?: boolean;
  onClick?: () => void;
}

const formatNumar = new Intl.NumberFormat("ro-RO");

export function FilterPill({ eticheta, numar, activ = false, onClick }: FilterPillProps) {
  const clasa = [styles.pastila, activ ? styles.pastilaActiva : ""].filter(Boolean).join(" ");
  return (
    <button type="button" className={clasa} aria-pressed={activ} onClick={onClick}>
      <span>{eticheta}</span>
      <span className={styles.contor}>{formatNumar.format(numar)}</span>
    </button>
  );
}
