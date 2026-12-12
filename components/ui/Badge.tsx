import type { ReactNode } from "react";
import styles from "./ui.module.css";

export type BadgeVarianta = "neutru" | "indigo" | "ai" | "fictiv";

const CLASA_VARIANTA: Record<BadgeVarianta, string> = {
  neutru: styles.badgeNeutru,
  indigo: styles.badgeIndigo,
  ai: styles.badgeAi,
  fictiv: styles.badgeFictiv,
};

export interface BadgeProps {
  varianta?: BadgeVarianta;
  className?: string;
  children: ReactNode;
}

export function Badge({ varianta = "neutru", className, children }: BadgeProps) {
  const clasa = [styles.badge, CLASA_VARIANTA[varianta], className].filter(Boolean).join(" ");
  return <span className={clasa}>{children}</span>;
}

export function BadgeGeneratCuAI() {
  return <Badge varianta="ai">Generat cu AI</Badge>;
}

export function BadgeDateFictive() {
  return <Badge varianta="fictiv">Date fictive pentru demo</Badge>;
}
