// Pașii fiecărui tip de job, cu etichetele de pe ecran (anexe/18, EvenimentProgres).
import type { EvenimentProgres } from '../types';

export type TipJob = EvenimentProgres['tip_job'];

export interface PasDef {
  cheie: string;
  eticheta: string;
}

export const PASI: Record<TipJob, readonly PasDef[]> = {
  analiza_creator: [
    { cheie: 'citire_profil', eticheta: 'Citesc profilul' },
    { cheie: 'public', eticheta: 'Public' },
    { cheie: 'valori', eticheta: 'Valori' },
    { cheie: 'linii_rosii', eticheta: 'Linii roșii' },
    { cheie: 'investigator', eticheta: 'Verific riscurile' },
    { cheie: 'sinteza', eticheta: 'Scriu raportul' },
  ],
  brand: [
    { cheie: 'citire_site', eticheta: 'Citesc site-ul' },
    { cheie: 'public', eticheta: 'Public' },
    { cheie: 'valori', eticheta: 'Valori' },
    { cheie: 'linii_rosii', eticheta: 'Linii roșii' },
    { cheie: 'potrivire', eticheta: 'Caut creatori' },
  ],
};
