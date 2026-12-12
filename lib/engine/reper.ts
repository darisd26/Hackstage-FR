// Reperele pe nișă din anexe/03_scor.md, pasul 2b. Valori de lucru inventate pentru demo, nu statistici reale.
// Procentele sunt numere de la 0 la 100 (5 = 5%), ca în contract. CPM e în € la 1.000 de vizualizări sponsorizate.

export type Nisa = "comedie" | "fitness" | "fashion" | "gaming" | "muzica" | "food";

export interface ReperNisa {
  /** M · ER-ul median */
  M: number;
  /** R · vizualizări medii ÷ urmăritori */
  R: number;
  /** Q · (salvări + distribuiri) ÷ like-uri */
  Q: number;
  /** € la 1.000 de vizualizări sponsorizate */
  CPM: number;
}

export const REPERE: Record<Nisa, ReperNisa> = {
  comedie: { M: 5, R: 25, Q: 15, CPM: 16 },
  fitness: { M: 4, R: 20, Q: 25, CPM: 18 },
  fashion: { M: 3.5, R: 15, Q: 20, CPM: 20 },
  gaming: { M: 4.5, R: 20, Q: 10, CPM: 13 },
  muzica: { M: 4, R: 30, Q: 12, CPM: 15 },
  food: { M: 5, R: 25, Q: 30, CPM: 17 },
};
