import type { ButtonHTMLAttributes } from "react";
import styles from "./ui.module.css";

export type ButtonVarianta = "principal" | "secundar" | "fantoma";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  varianta?: ButtonVarianta;
}

/**
 * REGULA: un singur buton principal portocaliu pe ecran.
 * „principal” = portocaliu; „secundar” = indigo; „fantoma” = doar contur.
 */
export function Button({ varianta = "secundar", className, type = "button", ...rest }: ButtonProps) {
  const clasa = [styles.buton, styles[varianta], className].filter(Boolean).join(" ");
  return <button type={type} className={clasa} {...rest} />;
}
