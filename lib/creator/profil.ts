// Formularul creatorului: din handle-urile scrise de om găsim profilul live (c31–c35).
// În demo merge doar pe profilurile fictive (anexe/14, „Aș putea lucra cu @X?”); nicio persoană reală.

export interface ProfilLiveMinim {
  id: string;
  handle: string;
}

/** „ https://www.tiktok.com/@Tm.Vibes/ ” → „tm.vibes”. Gol dacă nu rămâne nimic. */
export function normalizeazaHandle(text: string): string {
  let s = text.trim().toLocaleLowerCase("ro");
  s = s.replace(/^https?:\/\//, "").replace(/^www\./, "");
  s = s.replace(/^(tiktok\.com|instagram\.com|youtube\.com)\//, "");
  s = s.split(/[/?#]/)[0] ?? "";
  return s.replace(/^@+/, "").trim();
}

/** Primul handle care e al unui profil live; null dacă niciunul. */
export function gasesteProfil(handleuri: string[], profiluri: ProfilLiveMinim[]): string | null {
  for (const h of handleuri) {
    const n = normalizeazaHandle(h);
    if (!n) continue;
    const p = profiluri.find((x) => normalizeazaHandle(x.handle) === n);
    if (p) return p.id;
  }
  return null;
}
