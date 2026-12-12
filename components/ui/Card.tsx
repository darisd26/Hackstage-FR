import type { HTMLAttributes } from "react";
import styles from "./ui.module.css";

export type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...rest }: CardProps) {
  const clasa = [styles.card, className].filter(Boolean).join(" ");
  return <div className={clasa} {...rest} />;
}
