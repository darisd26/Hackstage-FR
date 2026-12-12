/*
 * Tokenurile OVRlap pentru JavaScript (SVG-uri, animații).
 * Sursa e build-plan/Andrei/03_design_ovrlap.md; valorile trebuie să rămână identice cu variabilele din app/globals.css.
 */

export const CULORI = {
  albCurat: "#fafafa",
  albPur: "#ffffff",
  indigo: "#3d348b",
  indigoInchis: "#1e1a40",
  portocaliu: "#f35b04",
  indigoDeschis: "#ecebf6",
  linie: "rgba(30,26,64,0.12)",
  textSecundar: "#4a4570",
  textPeInchis: "#ffffff",
  riscVerde: "#1f9d5b",
  riscChihlimbar: "#d99a00",
  riscRosu: "#d92d3a",
} as const;

export const MISCARE = {
  apasare: 120,
  hover: 150,
  ecran: 180,
  scor: 900,
  pasBare: 60,
  pasCarduri: 40,
  semnaturaMin: 1200,
  semnaturaMax: 1600,
  easeOut: "cubic-bezier(0.23,1,0.32,1)",
  easeInOut: "cubic-bezier(0.77,0,0.175,1)",
  easeSemnatura: "cubic-bezier(0.19,1,0.22,1)",
} as const;

export const RAZE = {
  card: 12,
  pastila: 999,
  badge: 6,
} as const;

export const SPATIERE = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 24,
  6: 32,
  7: 48,
  8: 64,
} as const;
