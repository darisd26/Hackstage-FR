// FIXTURE DE TEST PROVIZORIU pentru creatorii c01–c35.
//
// Construit DOAR din tabelele din anexe/26_creatori_fictivi.md, plus regulile de mai jos.
// Nu sunt date reale. Datele reale ale lui Daris le înlocuiesc pe acestea la integrare;
// motorul nu se schimbă, doar sursa (vezi tipul CreatorMotor din lib/engine/intrari.ts).
// Toți creatorii sunt FICTIVI (anexe/26): nicio persoană reală.
//
// REGULI (din anexe/26 și anexe/03):
// - Din tabel exact: handle, oraș, platformă (cheie cu litere mici), urmăritori (820K → 820000),
//   vizualizări medii (null dacă „—”), ER, Q, comentarii generice, F (gen F; B = 100 − F), onorariu,
//   valorile, nișa (reperul din titlul secțiunii).
// - nisa_afisata: titlul secțiunii (ex. „Muzică / festival”); la c31–c35, coloana „nișă”.
// - Vârstă: „18–24/25–34/restul” → 13-17: 0, 18-24, 25-34, 35-44: restul, 45+: 0.
// - Orașe: [orașul lui 30%], plus București 15% dacă orașul lui nu e București, plus „Alte orașe” cu restul.
//   Excepții: c13 (București 20, Cluj 10, Timișoara 5, Iași 30, Alte orașe 35);
//             c32 (Timișoara 40, Cluj 10, București 10, Alte orașe 40).
// - Urmăritori lunari: 12 luni de creștere lină, ultima = urmăritorii din tabel, fiecare lună
//   anterioară cu 1,5% mai mică, rotunjit. viral_pe_luna: primele 9 null, ultimele 3 false.
//   Excepție c13: seria exactă din lib/engine/score.test.ts.
// - Campanii: [] implicit. c03, c06, c07 au campaniile din regulile de mai jos.
// - Clipuri: 10 clipuri organice, toate cu vizualizările = vizualizările medii (null dacă ascunse),
//   format „clip”, descriere scurtă după nișă. Excepții: c01 (3 sponsorizate la 0,4× organice);
//   c07 (exact clipurile din score.test.ts); c04 (3 clipuri „vlog din culise” la 1,9× media).
// - exclusivitati: []; linii_rosii_proprii: [].
// - Amprenta c01–c30: valori din tabel, ton după nișă (tabelul TON_PE_NISA de mai jos; c07 are
//   tonul exact din score.test.ts), subiecte (c09 pariuri; c10 și c25 limbaj vulgar; c15 sport extrem),
//   rezumat. c31–c35: amprenta null, live: true (analizat() o completează).
// - analizat(id): profilul live cu amprenta completată (valorile din tabel, tonul după nișă; c32 tonul
//   brandului Ecou Fest; subiecte []).
// - initiale: primele litere ale primelor două cuvinte din nume_afisat; nume_afisat: din handle, cuvinte cu majusculă.
//
// PRESUPUNERI (de confirmat):
// - Campaniile lui c07 nu au nume în score.test.ts; le dăm brandurile fictive Croială și Farfurio (anexe/25).
// - Clipurile sponsorizate fără cifră de întrebări (c01) au intrebari_produs null (necunoscut).
// - Clipurile sponsorizate au sponsorizat = „Brand fictiv”.
// - Citatele pentru c10, c15, c25 (subiecte fără citat în tabel) sunt texte fictive scurte.

import type { AxaTon, Valoare } from "@/lib/types";
import type { CampanieAnterioara, ClipCreator, CreatorMotor, SubiectGasit } from "../intrari";
import type { Nisa } from "../reper";
import { ECOU_FEST } from "./brand-03";

// ---------- Tipuri interne ----------

interface Rand {
  id: string;
  handle: string;
  oras: string;
  platf: string;
  urm: number;
  /** null = vizualizări ascunse */
  viz: number | null;
  er: number | null;
  q: number | null;
  gen: number;
  /** „a/b/c”: 18–24 / 25–34 / restul (ajunge la 35–44) */
  varsta: string;
  F: number;
  onorariu: number;
  valori: Valoare[];
  nisa: Nisa;
  nisa_afisata: string;
}

// ---------- Tonul pe nișă (scris de noi; c07 are tonul din score.test.ts) ----------

const TON_PE_NISA: Record<Nisa, Record<AxaTon, number>> = {
  muzica: { umor: 0.4, seriozitate: 0.3, energie: 0.9, eleganta: 0.3, autenticitate: 0.7, controversa: 0.2 },
  comedie: { umor: 0.9, seriozitate: 0.15, energie: 0.8, eleganta: 0.2, autenticitate: 0.7, controversa: 0.2 },
  fitness: { umor: 0.4, seriozitate: 0.5, energie: 0.9, eleganta: 0.3, autenticitate: 0.6, controversa: 0.1 },
  fashion: { umor: 0.3, seriozitate: 0.4, energie: 0.5, eleganta: 0.8, autenticitate: 0.6, controversa: 0.2 },
  gaming: { umor: 0.6, seriozitate: 0.4, energie: 0.7, eleganta: 0.1, autenticitate: 0.6, controversa: 0.3 },
  food: { umor: 0.6, seriozitate: 0.4, energie: 0.5, eleganta: 0.4, autenticitate: 0.8, controversa: 0.1 },
};

const TON_C07 = { umor: 0.9, seriozitate: 0.15, energie: 0.85, eleganta: 0.2, autenticitate: 0.8, controversa: 0.15 };

// ---------- Descrieri de clip după nișă ----------

const DESCRIERE_CLIP: Record<Nisa, string> = {
  muzica: "Clip cu o piesă de pe scenă",
  comedie: "Skit de două minute",
  fitness: "Antrenament scurt cu explicații",
  fashion: "Outfit pentru o zi obișnuită",
  gaming: "Gameplay cu comentariu",
  food: "Rețetă rapidă",
};

// ---------- Ajutoare ----------

/** 12 luni: ultima = urmăritorii din tabel, fiecare lună anterioară cu 1,5% mai mică. */
function serieLina(urmaritori: number): number[] {
  return Array.from({ length: 12 }, (_, i) => Math.round(urmaritori * 0.985 ** (11 - i)));
}

const VIRAL_STANDARD: (boolean | null)[] = [null, null, null, null, null, null, null, null, null, false, false, false];

function parseVarsta(s: string): { "13-17": number; "18-24": number; "25-34": number; "35-44": number; "45+": number } {
  const [a, b, c] = s.split("/").map(Number);
  return { "13-17": 0, "18-24": a, "25-34": b, "35-44": c, "45+": 0 };
}

function orasStandard(oras: string): { oras: string; procent: number }[] {
  if (oras === "București") {
    return [
      { oras: "București", procent: 30 },
      { oras: "Alte orașe", procent: 70 },
    ];
  }
  return [
    { oras, procent: 30 },
    { oras: "București", procent: 15 },
    { oras: "Alte orașe", procent: 55 },
  ];
}

function numeDinHandle(handle: string): string {
  return handle
    .replace(/^@/, "")
    .split(/[._]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function initiale(nume: string): string {
  return nume
    .split(" ")
    .slice(0, 2)
    .map((w) => w.charAt(0))
    .join("")
    .toUpperCase();
}

function clipuriStandard(r: Rand): ClipCreator[] {
  return Array.from({ length: 10 }, (_, i) => ({
    id: `${r.id}-k${String(i + 1).padStart(2, "0")}`,
    data: `2026-11-${String(i + 1).padStart(2, "0")}`,
    format: "clip",
    vizualizari: r.viz,
    sponsorizat: null,
    intrebari_produs: null,
    descriere: DESCRIERE_CLIP[r.nisa],
  }));
}

// ---------- Rândurile din anexe/26 ----------

const RANDURI: Rand[] = [
  // Muzică / festival
  { id: "c01", handle: "@marius.pe.scena", oras: "București", platf: "tiktok", urm: 820000, viz: 240000, er: 4.4, q: 11, gen: 22, varsta: "55/35/10", F: 38, onorariu: 3600, valori: ["muzică", "petrecere și festival", "energie", "rebel", "comunitate"], nisa: "muzica", nisa_afisata: "Muzică / festival" },
  { id: "c02", handle: "@ana.vinyl", oras: "Cluj", platf: "instagram", urm: 190000, viz: 60000, er: 5.1, q: 14, gen: 18, varsta: "48/40/12", F: 61, onorariu: 900, valori: ["muzică", "creativitate", "autenticitate", "minimalism"], nisa: "muzica", nisa_afisata: "Muzică / festival" },
  { id: "c03", handle: "@dj.raul.ro", oras: "București", platf: "tiktok", urm: 410000, viz: 130000, er: 4.0, q: 10, gen: 25, varsta: "60/30/10", F: 42, onorariu: 1950, valori: ["muzică", "petrecere și festival", "energie"], nisa: "muzica", nisa_afisata: "Muzică / festival" },
  { id: "c04", handle: "@bianca.backstage", oras: "Timișoara", platf: "tiktok", urm: 38000, viz: 16000, er: 8.2, q: 16, gen: 12, varsta: "70/22/8", F: 57, onorariu: 250, valori: ["muzică", "petrecere și festival", "local / românesc", "comunitate"], nisa: "muzica", nisa_afisata: "Muzică / festival" },
  { id: "c05", handle: "@sound.of.iasi", oras: "Iași", platf: "youtube", urm: 95000, viz: 30000, er: 4.6, q: 13, gen: 20, varsta: "40/42/18", F: 35, onorariu: 450, valori: ["muzică", "educație", "creativitate"], nisa: "muzica", nisa_afisata: "Muzică / festival" },
  // Comedie
  { id: "c06", handle: "@radu.farafiltru", oras: "București", platf: "tiktok", urm: 640000, viz: 170000, er: 5.5, q: 15, gen: 24, varsta: "58/32/10", F: 45, onorariu: 2700, valori: ["umor", "energie", "rebel", "studenție"], nisa: "comedie", nisa_afisata: "Comedie" },
  { id: "c07", handle: "@tudor.glumeste", oras: "București", platf: "tiktok", urm: 410000, viz: 160000, er: 7.8, q: 17, gen: 20, varsta: "70/25/5", F: 45, onorariu: 2000, valori: ["umor", "energie", "sport", "studenție", "preț accesibil", "autenticitate"], nisa: "comedie", nisa_afisata: "Comedie" },
  { id: "c08", handle: "@ioana.si.atat", oras: "Cluj", platf: "tiktok", urm: 52000, viz: 21000, er: 9.0, q: 18, gen: 14, varsta: "66/26/8", F: 63, onorariu: 350, valori: ["umor", "studenție", "autenticitate", "comunitate"], nisa: "comedie", nisa_afisata: "Comedie" },
  { id: "c09", handle: "@costel.pariaza", oras: "Constanța", platf: "tiktok", urm: 300000, viz: 70000, er: 4.2, q: 9, gen: 35, varsta: "45/40/15", F: 22, onorariu: 1100, valori: ["umor", "sport", "carieră și bani"], nisa: "comedie", nisa_afisata: "Comedie" },
  { id: "c10", handle: "@andrei.schite", oras: "Timișoara", platf: "youtube", urm: 260000, viz: 85000, er: 4.8, q: 14, gen: 19, varsta: "42/44/14", F: 40, onorariu: 1350, valori: ["umor", "creativitate", "local / românesc"], nisa: "comedie", nisa_afisata: "Comedie" },
  // Fitness
  { id: "c11", handle: "@alex.forta", oras: "București", platf: "instagram", urm: 530000, viz: 95000, er: 3.6, q: 24, gen: 21, varsta: "40/45/15", F: 30, onorariu: 1700, valori: ["sport", "sănătate", "energie", "carieră și bani"], nisa: "fitness", nisa_afisata: "Fitness" },
  { id: "c12", handle: "@maria.move", oras: "Cluj", platf: "tiktok", urm: 210000, viz: 50000, er: 4.8, q: 28, gen: 16, varsta: "55/35/10", F: 78, onorariu: 900, valori: ["sport", "sănătate", "frumusețe", "comunitate"], nisa: "fitness", nisa_afisata: "Fitness" },
  { id: "c13", handle: "@fitcuvlad", oras: "Iași", platf: "tiktok", urm: 680000, viz: 13000, er: 5.0, q: 1.8, gen: 75, varsta: "50/30/20", F: 40, onorariu: 250, valori: ["sport", "energie"], nisa: "fitness", nisa_afisata: "Fitness" },
  { id: "c14", handle: "@elena.run", oras: "Brașov", platf: "instagram", urm: 45000, viz: 12000, er: 6.5, q: 30, gen: 10, varsta: "35/48/17", F: 70, onorariu: 200, valori: ["sport", "sănătate", "aventură", "sustenabilitate"], nisa: "fitness", nisa_afisata: "Fitness" },
  { id: "c15", handle: "@bogdan.extrem", oras: "Cluj", platf: "youtube", urm: 330000, viz: 110000, er: 4.3, q: 22, gen: 18, varsta: "52/38/10", F: 15, onorariu: 2000, valori: ["sport", "aventură", "energie", "rebel"], nisa: "fitness", nisa_afisata: "Fitness" },
  // Fashion
  { id: "c16", handle: "@irina.outfit", oras: "București", platf: "instagram", urm: 720000, viz: 100000, er: 3.2, q: 21, gen: 23, varsta: "45/42/13", F: 85, onorariu: 2000, valori: ["modă", "frumusețe", "premium", "eleganță"], nisa: "fashion", nisa_afisata: "Fashion" },
  { id: "c17", handle: "@thrift.cluj", oras: "Cluj", platf: "tiktok", urm: 88000, viz: 20000, er: 5.4, q: 26, gen: 13, varsta: "68/26/6", F: 72, onorariu: 400, valori: ["modă", "sustenabilitate", "preț accesibil", "creativitate", "studenție"], nisa: "fashion", nisa_afisata: "Fashion" },
  { id: "c18", handle: "@dan.streetwear", oras: "București", platf: "tiktok", urm: 260000, viz: 45000, er: 3.9, q: 18, gen: 20, varsta: "64/28/8", F: 35, onorariu: 900, valori: ["modă", "rebel", "muzică", "creativitate"], nisa: "fashion", nisa_afisata: "Fashion" },
  { id: "c19", handle: "@clara.minimal", oras: "Timișoara", platf: "instagram", urm: 150000, viz: null, er: null, q: null, gen: 15, varsta: "38/47/15", F: 80, onorariu: 600, valori: ["modă", "minimalism", "eleganță", "sustenabilitate"], nisa: "fashion", nisa_afisata: "Fashion" },
  { id: "c20", handle: "@luca.style", oras: "Iași", platf: "tiktok", urm: 40000, viz: 9000, er: 6.0, q: 22, gen: 17, varsta: "72/22/6", F: 55, onorariu: 200, valori: ["modă", "umor", "preț accesibil"], nisa: "fashion", nisa_afisata: "Fashion" },
  // Gaming
  { id: "c21", handle: "@mihai.plays", oras: "București", platf: "youtube", urm: 900000, viz: 210000, er: 4.1, q: 9, gen: 26, varsta: "60/30/10", F: 12, onorariu: 2750, valori: ["gaming", "tehnologie", "umor", "comunitate"], nisa: "gaming", nisa_afisata: "Gaming" },
  { id: "c22", handle: "@gaming.cu.sara", oras: "Cluj", platf: "tiktok", urm: 140000, viz: 35000, er: 5.6, q: 11, gen: 18, varsta: "66/28/6", F: 48, onorariu: 450, valori: ["gaming", "umor", "comunitate", "creativitate"], nisa: "gaming", nisa_afisata: "Gaming" },
  { id: "c23", handle: "@tech.tavi", oras: "Timișoara", platf: "youtube", urm: 230000, viz: 60000, er: 4.4, q: 13, gen: 15, varsta: "38/46/16", F: 10, onorariu: 800, valori: ["tehnologie", "gaming", "inovație", "educație"], nisa: "gaming", nisa_afisata: "Gaming" },
  { id: "c24", handle: "@noob.razvan", oras: "Craiova", platf: "tiktok", urm: 33000, viz: 11000, er: 7.4, q: 12, gen: 20, varsta: "74/20/6", F: 20, onorariu: 150, valori: ["gaming", "umor", "studenție"], nisa: "gaming", nisa_afisata: "Gaming" },
  { id: "c25", handle: "@esports.ro", oras: "București", platf: "tiktok", urm: 410000, viz: 90000, er: 3.8, q: 8, gen: 30, varsta: "62/30/8", F: 18, onorariu: 1150, valori: ["gaming", "sport", "energie"], nisa: "gaming", nisa_afisata: "Gaming" },
  // Food
  { id: "c26", handle: "@gatitcuoana", oras: "București", platf: "instagram", urm: 610000, viz: 140000, er: 4.6, q: 34, gen: 14, varsta: "30/45/25", F: 76, onorariu: 2400, valori: ["mâncare", "gătit acasă", "familie", "preț accesibil"], nisa: "food", nisa_afisata: "Food" },
  { id: "c27", handle: "@street.food.cluj", oras: "Cluj", platf: "tiktok", urm: 180000, viz: 55000, er: 5.8, q: 28, gen: 17, varsta: "58/32/10", F: 50, onorariu: 950, valori: ["mâncare", "local / românesc", "călătorii", "umor"], nisa: "food", nisa_afisata: "Food" },
  { id: "c28", handle: "@vegan.vlad", oras: "București", platf: "instagram", urm: 95000, viz: 25000, er: 5.2, q: 32, gen: 12, varsta: "44/42/14", F: 62, onorariu: 450, valori: ["mâncare", "sustenabilitate", "sănătate"], nisa: "food", nisa_afisata: "Food" },
  { id: "c29", handle: "@papa.iasi", oras: "Iași", platf: "tiktok", urm: 29000, viz: 10000, er: 9.5, q: 31, gen: 11, varsta: "64/26/10", F: 52, onorariu: 150, valori: ["mâncare", "studenție", "preț accesibil", "local / românesc"], nisa: "food", nisa_afisata: "Food" },
  { id: "c30", handle: "@chef.horia", oras: "Timișoara", platf: "youtube", urm: 340000, viz: 90000, er: 4.2, q: 29, gen: 16, varsta: "28/44/28", F: 45, onorariu: 1550, valori: ["gătit acasă", "premium", "eleganță", "educație"], nisa: "food", nisa_afisata: "Food" },
  // Profiluri live (c31–c35): fără amprentă până la analiză
  { id: "c31", handle: "@gym.cu.george", oras: "București", platf: "instagram", urm: 390000, viz: 70000, er: 4.1, q: 26, gen: 20, varsta: "52/36/12", F: 35, onorariu: 1250, valori: ["sport", "sănătate", "energie", "carieră și bani"], nisa: "fitness", nisa_afisata: "fitness" },
  { id: "c32", handle: "@tm.vibes", oras: "Timișoara", platf: "tiktok", urm: 120000, viz: 45000, er: 6.8, q: 13, gen: 15, varsta: "72/22/6", F: 50, onorariu: 700, valori: ["muzică", "petrecere și festival", "energie", "local / românesc", "comunitate", "autenticitate"], nisa: "muzica", nisa_afisata: "muzică / lifestyle" },
  { id: "c33", handle: "@sorina.vlog", oras: "Cluj", platf: "tiktok", urm: 470000, viz: 110000, er: 4.5, q: 16, gen: 20, varsta: "55/35/10", F: 70, onorariu: 1750, valori: ["autenticitate", "călătorii", "creativitate", "comunitate"], nisa: "comedie", nisa_afisata: "lifestyle" },
  { id: "c34", handle: "@crypto.cosmin", oras: "București", platf: "tiktok", urm: 260000, viz: 60000, er: 3.7, q: 12, gen: 30, varsta: "50/38/12", F: 20, onorariu: 950, valori: ["carieră și bani", "tehnologie", "inovație"], nisa: "comedie", nisa_afisata: "carieră și bani" },
  { id: "c35", handle: "@dana.da.sfaturi", oras: "Iași", platf: "tiktok", urm: 75000, viz: 24000, er: 7.1, q: 18, gen: 10, varsta: "60/30/10", F: 68, onorariu: 400, valori: ["educație", "studenție", "autenticitate", "comunitate"], nisa: "comedie", nisa_afisata: "educație" },
];

// ---------- Excepții: orașe, campanii, clipuri, subiecte ----------

const ORASE_EXCEPTIE: Record<string, { oras: string; procent: number }[]> = {
  c03: [
    { oras: "București", procent: 35 },
    { oras: "Cluj", procent: 15 },
    { oras: "Timișoara", procent: 15 },
    { oras: "Alte orașe", procent: 35 },
  ],
  c13: [
    { oras: "București", procent: 20 },
    { oras: "Cluj", procent: 10 },
    { oras: "Timișoara", procent: 5 },
    { oras: "Iași", procent: 30 },
    { oras: "Alte orașe", procent: 35 },
  ],
  c32: [
    { oras: "Timișoara", procent: 40 },
    { oras: "Cluj", procent: 10 },
    { oras: "București", procent: 10 },
    { oras: "Alte orașe", procent: 40 },
  ],
};

const CAMPANII_EXCEPTIE: Record<string, CampanieAnterioara[]> = {
  c03: [{ brand: "Ritm Fest", industrie: "festival de muzică", data: "2026-11", vizualizari: 155000, la_timp: true }],
  c06: [{ brand: "Fulger Drink", industrie: "băuturi", data: "2026-11", vizualizari: 150000, la_timp: true }],
  c07: [
    { brand: "Croială", industrie: "brand de haine", data: "2026-06", vizualizari: 168000, la_timp: true },
    { brand: "Farfurio", industrie: "aplicație de food delivery", data: "2026-09", vizualizari: 168000, la_timp: true },
  ],
};

const SUBIECTE_FIXE: Record<string, SubiectGasit[]> = {
  c09: [{ subiect: "pariuri", citat: "biletul de azi, cota 3,20" }],
  c10: [{ subiect: "limbaj vulgar", citat: "replică cu înjurătură, în primul minut (text fictiv)" }],
  c15: [{ subiect: "sport extrem", citat: "coborâre cu bicicleta pe pantă abruptă, fără protecții (text fictiv)" }],
  c25: [{ subiect: "limbaj vulgar", citat: "înjurătură la adresa echipei adverse, în clipul de meci (text fictiv)" }],
};

// ---------- Construcție ----------

function construiesteCreator(r: Rand): CreatorMotor {
  const nume = numeDinHandle(r.handle);
  const live = ["c31", "c32", "c33", "c34", "c35"].includes(r.id);
  const urmaritori = r.urm;

  // c07: clipurile exacte din score.test.ts (8 organice + 2 sponsorizate la 1,05× mediana organicelor)
  let clipuri: ClipCreator[];
  if (r.id === "c07") {
    const organice = [130000, 150000, 160000, 140000, 155000, 145000, 160000, 150000];
    clipuri = [
      ...organice.map((v, i) => ({
        id: `c07-k${String(i + 1).padStart(2, "0")}`,
        data: `2026-11-${String(i + 1).padStart(2, "0")}`,
        format: "clip",
        vizualizari: v,
        sponsorizat: null,
        intrebari_produs: null,
        descriere: DESCRIERE_CLIP.comedie,
      })),
      { id: "c07-k09", data: "2026-11-09", format: "clip", vizualizari: 152250, sponsorizat: "Brand fictiv", intrebari_produs: 7.5, descriere: "Skit sponsorizat" },
      { id: "c07-k10", data: "2026-11-10", format: "clip", vizualizari: 157500, sponsorizat: "Brand fictiv", intrebari_produs: 7.5, descriere: "Skit sponsorizat" },
    ];
  } else if (r.id === "c01") {
    // 3 din 10 sponsorizate, cu 0,4× vizualizările organice
    clipuri = clipuriStandard(r).map((c, i) =>
      i < 3 ? { ...c, vizualizari: 96000, sponsorizat: "Brand fictiv", descriere: "Clip sponsorizat" } : c,
    );
  } else if (r.id === "c03") {
    // 2 clipuri sponsorizate (inclusiv Ritm Fest) cu performanță solidă și comentarii despre produs, ca c03 să intre în top 5 cu 🟡
    clipuri = clipuriStandard(r).map((c, i) =>
      i < 2
        ? {
            ...c,
            vizualizari: 155000,
            sponsorizat: i === 0 ? "Ritm Fest" : "Brand fictiv",
            intrebari_produs: 15,
            descriere: i === 0 ? "Aftermovie și invitație la Ritm Fest" : "Clip sponsorizat",
          }
        : { ...c, vizualizari: 123750 },
    );
  } else if (r.id === "c04") {
    // 3 clipuri „vlog din culise” la 1,9× media (16.000 → 30.400); celelalte 7 la 12.600, ca media să rămână ~16.000
    clipuri = clipuriStandard(r).map((c, i) =>
      i < 3
        ? { ...c, format: "vlog din culise", vizualizari: 30400, descriere: "Vlog din culise de la festival" }
        : { ...c, vizualizari: 12600 },
    );
  } else {
    clipuri = clipuriStandard(r);
  }

  // c19: vizualizările ascunse, deci toate clipurile au null
  if (r.id === "c19") clipuri = clipuri.map((c) => ({ ...c, vizualizari: null }));

  const orase = ORASE_EXCEPTIE[r.id] ?? orasStandard(r.oras);

  const seriaLunara =
    r.id === "c13"
      ? [440000, 448000, 455000, 460000, 466000, 470000, 474000, 480000, 680000, 681000, 682000, 683000]
      : serieLina(urmaritori);
  const viralLunar: (boolean | null)[] =
    r.id === "c13" ? [null, null, null, null, null, null, null, null, false, false, false, false] : VIRAL_STANDARD;

  const amprenta = live
    ? null
    : {
        valori: r.valori,
        ton: r.id === "c07" ? TON_C07 : TON_PE_NISA[r.nisa],
        subiecte: SUBIECTE_FIXE[r.id] ?? [],
        rezumat: `${r.nisa_afisata} din ${r.oras}; ${r.valori.join(", ")}.`,
      };

  // c13: semnele s1–s6 vin din seria urmaritori_lunari de mai sus (exact din score.test.ts).
  // c13 nu are ER-ul ascuns; q = 1,8 (salvări + distribuiri ÷ like-uri).

  return {
    id: r.id,
    handle: r.handle,
    nume_afisat: nume,
    initiale: initiale(nume),
    nisa: r.nisa,
    nisa_afisata: r.nisa_afisata,
    oras: r.oras,
    platforme: { [r.platf]: r.urm },
    platforma_principala: r.platf,
    urmaritori: urmaritori,
    vizualizari_medii: r.viz,
    er: r.er,
    q: r.q,
    comentarii_generice: r.gen,
    audienta: {
      varsta: parseVarsta(r.varsta),
      gen: { B: 100 - r.F, F: r.F },
      orase,
    },
    urmaritori_lunari: seriaLunara,
    viral_pe_luna: viralLunar,
    onorariu_eur: r.onorariu,
    campanii: CAMPANII_EXCEPTIE[r.id] ?? [],
    clipuri,
    exclusivitati: [],
    linii_rosii_proprii: [],
    live,
    amprenta,
  };
}

export const CREATORI: CreatorMotor[] = RANDURI.map(construiesteCreator);

/**
 * Profilul live (c31–c35) cu amprenta completată, ca după analiză.
 * Valorile din tabel; tonul după nișă (c32: tonul brandului Ecou Fest); subiecte [].
 */
export function analizat(id: string): CreatorMotor {
  const profil = CREATORI.find((c) => c.id === id);
  if (!profil || !profil.live) {
    throw new Error(`analizat(): ${id} nu e un profil live (c31–c35)`);
  }
  const r = RANDURI.find((x) => x.id === id)!;
  const ton = id === "c32" ? ECOU_FEST.ton : TON_PE_NISA[r.nisa];
  return {
    ...profil,
    amprenta: {
      valori: r.valori,
      ton,
      subiecte: [],
      rezumat: `${r.nisa_afisata} din ${r.oras}; ${r.valori.join(", ")}.`,
    },
  };
}
