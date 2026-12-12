// Brandul-demo Ecou Fest (brand-03), din anexe/25_branduri_fictive.md.
//
// DE CE E FIXAT: valorile, tonul, liniile roșii, competitorii și publicul nu se generează de AI în demo.
// Dacă le-ar alege AI-ul la fiecare repetiție, clasamentul s-ar schimba. Le scriem aici, identic cu anexa,
// ca motorul să primească mereu aceleași intrări și capcanele (pariuri, Ritm Fest, urmăritori cumpărați)
// să se declanșeze la fel.
//
// Tonul e cel din data/mock-brand.json. Brandul e FICTIV (anexe/25, Art. 9.1 și 9.5).

import type { AmprentaBrand } from "@/lib/types";

export const ECOU_FEST: AmprentaBrand = {
  id: "brand-03",
  nume: "Ecou Fest",
  industrie: "festival de muzică",
  produs: "abonamentul early bird, 220 lei",
  public_tinta: {
    // „18–26 de ani, gen echilibrat”, scris ca 18–24 și 25–34 (presupunerea din `presupuneri`).
    varsta: { "13-17": 0, "18-24": 75, "25-34": 25, "35-44": 0, "45+": 0 },
    gen: { B: 50, F: 50 },
    orase: ["Timișoara", "Cluj", "București"],
  },
  valori: ["muzică", "petrecere și festival", "energie", "local / românesc", "comunitate", "autenticitate"],
  ton: { umor: 0.5, seriozitate: 0.2, energie: 0.9, eleganta: 0.3, autenticitate: 0.8, controversa: 0.1 },
  linii_rosii: ["pariuri", "politică", "tutun și vape"],
  linii_rosii_altele: [],
  competitori: ["Ritm Fest"],
  platforme: ["tiktok"],
  platforma_principala: "tiktok",
  buget_eur: 10000,
  obiectiv: "lansare",
  cati_creatori: { min: 4, max: 6 },
  perioada: "martie–aprilie",
  rezumat:
    "Festival de muzică din Timișoara, cu abonamentul early bird la 220 lei; vrea lansarea pe TikTok, cu energie, pentru tinerii de 18–26 de ani din Timișoara, Cluj și București.",
  surse: { valori: "brief", ton: "brief", public_tinta: "brief", buget_eur: "brief" },
  presupuneri: ["Am împărțit 18–26 de ani în 75% 18–24 și 25% 25–34."],
  generat_cu_ai: false,
};
