// Etichetele celor 6 nișe din formulă (lib/engine/reper.ts), pentru formularul creatorului și cardul lui.
// Fișier separat, fără logică, ca să-l poată importa și componenta client.
import type { Nisa } from "@/lib/engine/reper";

export const ETICHETE_NISA: Record<Nisa, string> = {
  comedie: "Comedie",
  fitness: "Fitness",
  fashion: "Fashion",
  gaming: "Gaming",
  muzica: "Muzică",
  food: "Mâncare",
};
