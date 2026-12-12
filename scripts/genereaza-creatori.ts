// Generator pentru data/creatori.json (c01–c35) și data/creatori/clipuri-cifre.json.
// Se rulează O SINGURĂ DATĂ, de mână: `npx tsx scripts/genereaza-creatori.ts`. Nu rulează la runtime.
// PRNG mulberry32, sămânță fixă 20261212: la fiecare rulare ies exact aceleași date.
// Cifrele din tabelul anexe/26 intră exact; restul le face generatorul după rețeta din anexe/02.
// Toți creatorii sunt FICTIVI (nicio persoană reală, niciun artist real).

import fs from "node:fs";
import path from "node:path";
import type { AxaTon, Ton, Valoare } from "../lib/types";
import type { CampanieAnterioara, ClipCreator, CreatorMotor, SubiectGasit } from "../lib/engine/intrari";
import type { Nisa } from "../lib/engine/reper";

export const SEED = 20261212;

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mediana(v: number[]): number {
  const s = [...v].sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function medie(v: number[]): number {
  return v.reduce((a, b) => a + b, 0) / v.length;
}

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

export interface CifreClip {
  like_uri: number;
  comentarii: number;
  salvari: number;
  distribuiri: number;
  /** câte comentarii generice din 5 la clipul ăsta */
  generice_din_5: number;
}

// ---------- Rândurile din anexe/26 (cifrele exacte din tabele) ----------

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

// ---------- Tonul pe nișă (provizoriu; P7 îl înlocuiește). c07 are tonul din score.test.ts ----------

const TON_PE_NISA: Record<Nisa, Record<AxaTon, number>> = {
  muzica: { umor: 0.4, seriozitate: 0.3, energie: 0.9, eleganta: 0.3, autenticitate: 0.7, controversa: 0.2 },
  comedie: { umor: 0.9, seriozitate: 0.15, energie: 0.8, eleganta: 0.2, autenticitate: 0.7, controversa: 0.2 },
  fitness: { umor: 0.4, seriozitate: 0.5, energie: 0.9, eleganta: 0.3, autenticitate: 0.6, controversa: 0.1 },
  fashion: { umor: 0.3, seriozitate: 0.4, energie: 0.5, eleganta: 0.8, autenticitate: 0.6, controversa: 0.2 },
  gaming: { umor: 0.6, seriozitate: 0.4, energie: 0.7, eleganta: 0.1, autenticitate: 0.6, controversa: 0.3 },
  food: { umor: 0.6, seriozitate: 0.4, energie: 0.5, eleganta: 0.4, autenticitate: 0.8, controversa: 0.1 },
};

const TON_C07: Ton = { umor: 0.9, seriozitate: 0.15, energie: 0.85, eleganta: 0.2, autenticitate: 0.8, controversa: 0.15 };

// Subiecte sensibile pentru amprenta provizorie (citate fictive scurte)
const SUBIECTE_FIXE: Record<string, SubiectGasit[]> = {
  c09: [{ subiect: "pariuri", citat: "Biletul de azi, cota 3,20" }],
  c10: [{ subiect: "limbaj vulgar", citat: "Mă, ce porcărie de examen, pe bune." }],
  c15: [{ subiect: "sport extrem", citat: "Cobor panta asta fără frâne și fără cască, ca să vedeți ce se întâmplă." }],
  c25: [{ subiect: "limbaj vulgar", citat: "Ce naiba, echipa asta e o glumă proastă." }],
};

// ---------- Formate, teme, branduri ----------

const FORMATE_NISA: Record<Nisa, string[]> = {
  comedie: ["skit", "POV", "vorbit la cameră", "vlog", "trend pe sunet"],
  fitness: ["tutorial", "vlog", "vorbit la cameră", "review"],
  fashion: ["review", "vlog", "trend pe sunet", "tutorial"],
  gaming: ["tutorial", "review", "vorbit la cameră", "vlog"],
  muzica: ["live/scenă", "vlog", "trend pe sunet", "vorbit la cameră"],
  food: ["tutorial", "review", "vlog", "POV"],
};

/** formatul care îi merge, unde e fixat de regulile din anexe */
const WINNER: Record<string, string> = { c01: "live/scenă", c04: "vlog", c07: "skit", c09: "skit" };

const PREFIX: Record<string, string> = {
  skit: "Skit",
  POV: "POV",
  tutorial: "Tutorial",
  review: "Review",
  vlog: "Vlog",
  "trend pe sunet": "Trend pe sunet",
  "vorbit la cameră": "Vorbit la cameră",
  "live/scenă": "Live",
};

const TEME: Record<Nisa, string[]> = {
  comedie: ["sesiunea vs eu la 3 dimineața", "când profa zice că examenul e ușor", "colegul de apartament și frigiderul", "prima zi la un job nou", "banii de chirie și alte glume", "drumul spre casă cu autobuzul", "planurile de weekend vs realitatea", "cum răspund la mesajele de grup", "alarma de dimineață și eu", "întâlnirea de familie de duminică"],
  fitness: ["antrenament de picioare în 20 de minute", "greșeli la tracțiuni", "ce mănânc într-o zi", "rutina de mobilitate", "cum încep după o pauză", "alergarea de dimineață", "antrenament acasă, fără aparate", "somn și recuperare", "încălzirea corectă", "progresul pe trei luni"],
  fashion: ["outfit pentru o zi de birou", "haine second-hand găsite într-o după-amiază", "trei moduri de a purta un sacou", "garderoba capsulă", "accesorii care schimbă tot", "ținută pentru un interviu", "culori care merg împreună", "cum îmi aleg pantofii", "ținută de weekend la munte", "ce port la o nuntă"],
  gaming: ["cele mai bune setări pentru un joc nou", "o rundă care a mers prost", "recenzia unui controller", "cum îmi aleg monitorul", "turneu între prieteni", "trucuri pentru începători", "un joc indie care merită", "configurația mea de birou", "cum strâng puncte mai repede", "cel mai amuzant bug din săptămână"],
  muzica: ["culise înainte de concert", "repetiție cu trupa", "playlist pentru drumul spre festival", "o seară de concert într-un club mic", "cum aleg melodiile pentru o seară", "sunetul de la un mixer vechi", "ce iau cu mine la un festival", "interviu cu o trupă locală", "ziua dinaintea unui spectacol", "o piesă nouă, prima ascultare"],
  food: ["paste în 15 minute", "cum aleg roșiile de la piață", "cină pentru patru, sub 40 de lei", "gogoși ca la bunica", "mic dejun pentru o săptămână", "cel mai bun loc de street food din oraș", "supă de legume de toamnă", "cum ascut cuțitele", "desert fără cuptor", "ce găsesc într-un frigider gol"],
};

// Fără brandurile care sunt competitori ai brandurilor din demo (anexe/25): Fulger Drink, Bizon Energy, Bancomat Junior,
// Ritm Fest, Gust de Casă, Fresh Look, TechMic, Pas cu Pas, Lumină Skin. Ritm Fest și Fulger Drink apar doar la c03 și c06.
const SPONS_NISA: Record<Nisa, string[]> = {
  comedie: ["Pâine Bună", "Pixel Arena", "Burger Strada", "Studio Verde"],
  fitness: ["Nordic Sport", "Sala 24", "Zâmbet Dental", "Vânt Bike"],
  fashion: ["Croșetă", "Vânt Bike", "Studio Verde", "Burger Strada"],
  gaming: ["Pixel Arena", "Studio Verde", "Burger Strada", "Pâine Bună"],
  muzica: ["Croșetă", "Burger Strada", "Studio Verde", "Pâine Bună"],
  food: ["Pâine Bună", "Burger Strada", "Studio Verde", "Zâmbet Dental"],
};

/** brandurile din 02 care nu pot declanșa un conflict de competitor la brandurile din demo */
const POOL_CAMPANII = ["Pâine Bună", "Nordic Sport", "Pixel Arena", "Sala 24", "Zâmbet Dental", "Croșetă", "Vânt Bike", "Burger Strada", "Studio Verde"];

const INDUSTRIE: Record<string, string> = {
  "Pâine Bună": "alimente",
  "Nordic Sport": "echipament sport",
  "Pixel Arena": "gaming",
  "Fresh Look": "cosmetice",
  "Sala 24": "fitness",
  "Gust de Casă": "alimente",
  TechMic: "tehnologie",
  "Pas cu Pas": "încălțăminte",
  "Zâmbet Dental": "sănătate",
  Croșetă: "modă",
  "Vânt Bike": "biciclete",
  "Lumină Skin": "cosmetice",
  "Burger Strada": "restaurante",
  "Studio Verde": "design interior",
  "Ritm Fest": "festival de muzică",
  "Fulger Drink": "băuturi",
};

/** formatele clipurilor de la c31–c35 (titlurile și vizualizările vin din texte-live.json, adică din anexe/27) */
const FORMATE_LIVE: Record<string, string[]> = {
  c31: ["tutorial", "vlog", "vorbit la cameră", "tutorial", "vlog", "tutorial", "vorbit la cameră", "tutorial", "vlog", "tutorial"],
  c32: ["review", "vlog", "vlog", "review", "vlog", "vorbit la cameră", "vlog", "review", "review", "vlog"],
  c33: ["vlog", "tutorial", "vorbit la cameră", "vlog", "vlog", "vlog", "vlog", "vlog", "vorbit la cameră", "tutorial"],
  c34: ["vorbit la cameră", "vorbit la cameră", "vorbit la cameră", "vlog", "vorbit la cameră", "review", "vlog", "vorbit la cameră", "vorbit la cameră", "vorbit la cameră"],
  c35: ["tutorial", "tutorial", "tutorial", "review", "tutorial", "review", "vorbit la cameră", "tutorial", "review", "vorbit la cameră"],
};

// ---------- Excepții fixe ----------

const ORASE_EXCEPTIE: Record<string, { oras: string; procent: number }[]> = {
  // 35% în Timișoara + Cluj + București
  c13: [
    { oras: "București", procent: 20 },
    { oras: "Cluj", procent: 10 },
    { oras: "Timișoara", procent: 5 },
    { oras: "Iași", procent: 30 },
    { oras: "Alte orașe", procent: 35 },
  ],
  // 60% în Timișoara + Cluj + București
  c32: [
    { oras: "Timișoara", procent: 40 },
    { oras: "Cluj", procent: 10 },
    { oras: "București", procent: 10 },
    { oras: "Alte orașe", procent: 40 },
  ],
  // anexe/02, cazuri speciale
  c07: [
    { oras: "București", procent: 34 },
    { oras: "Cluj", procent: 12 },
    { oras: "Iași", procent: 9 },
    { oras: "Timișoara", procent: 7 },
    { oras: "Brașov", procent: 5 },
    { oras: "Alte orașe", procent: 33 },
  ],
};

// c07 exact ca în lib/engine/score.test.ts (în aceeași ordine)
const ORGANICE_C07 = [130000, 150000, 160000, 140000, 155000, 145000, 160000, 150000];
const SPONSORIZATE_C07 = [152250, 157500];
const SERIE_C07 = [320000, 331000, 342000, 351000, 360000, 368000, 377000, 385000, 392000, 398000, 404000, 410000];
const SERIE_C13 = [440000, 448000, 455000, 460000, 466000, 470000, 474000, 480000, 680000, 681000, 682000, 683000];
const CAMPANII_C07: CampanieAnterioara[] = [
  { brand: "Croială", industrie: "brand de haine", data: "2026-06", vizualizari: 168000, la_timp: true },
  { brand: "Farfurio", industrie: "aplicație de food delivery", data: "2026-09", vizualizari: 168000, la_timp: true },
];

const FORMATE_C07 = ["skit", "vlog", "skit", "vlog", "skit", "vlog", "skit", "vlog", "skit", "skit"];

// ---------- Ajutoare fără hazard ----------

function dataMinus(zile: number): string {
  const d = new Date(Date.UTC(2026, 11, 10));
  d.setUTCDate(d.getUTCDate() - zile);
  return d.toISOString().slice(0, 10);
}

function parseVarsta(s: string): CreatorMotor["audienta"]["varsta"] {
  const [a, b, c] = s.split("/").map(Number);
  return { "13-17": 0, "18-24": a, "25-34": b, "35-44": c, "45+": 0 };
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

const rot1000 = (x: number) => Math.round(x / 1000) * 1000;
const rot100 = (x: number) => Math.round(x / 100) * 100;

// ---------- Generatorul ----------

export function construiesteTot(): { creatori: CreatorMotor[]; cifre: Record<string, CifreClip> } {
  const rnd = mulberry32(SEED);
  const rf = (a: number, b: number) => a + (b - a) * rnd();
  const ri = (a: number, b: number) => Math.floor(a + (b - a + 1) * rnd());
  const alege = <T>(l: T[]): T => l[Math.floor(rnd() * l.length)];
  const esantion = <T>(l: T[], n: number): T[] => {
    const c = [...l];
    const out: T[] = [];
    while (out.length < n && c.length > 0) out.push(c.splice(Math.floor(rnd() * c.length), 1)[0]);
    return out;
  };

  const texteLive = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "data/creatori/texte-live.json"), "utf8"),
  ) as Record<string, { clipuri: { titlu: string; vizualizari: number }[] }>;

  const cifre: Record<string, CifreClip> = {};

  function offsetZile(): number[] {
    return Array.from({ length: 10 }, (_, i) => {
      const baza = Math.round((i * 89) / 9);
      return i === 0 || i === 9 ? baza : baza + ri(-2, 2);
    });
  }

  function platforme(r: Rand): Record<string, number> {
    if (r.id === "c07") return { tiktok: 410000, instagram: 95000 };
    const out: Record<string, number> = { [r.platf]: r.urm };
    if (r.platf !== "tiktok") out.tiktok = rot1000(r.urm * rf(0.4, 0.9));
    if (r.platf !== "instagram") {
      const f = r.nisa === "fashion" ? rf(1, 1.5) : rf(0.2, 0.6);
      out.instagram = rot1000(Math.min(r.urm * f, r.urm * 0.95));
    }
    if ((r.nisa === "gaming" || r.nisa === "muzica") && r.platf !== "youtube") {
      out.youtube = rot1000(r.urm * rf(0.1, 0.3));
    }
    return out;
  }

  function orase(r: Rand): { oras: string; procent: number }[] {
    const exc = ORASE_EXCEPTIE[r.id];
    if (exc) return exc.map((o) => ({ ...o }));
    const principale = ["București", "Cluj", "Iași", "Timișoara", "Brașov"];
    const p0 = ri(25, 40);
    const altele = principale.filter((c) => c !== r.oras).map((oras) => ({ oras, procent: ri(3, 9) }));
    altele.sort((a, b) => b.procent - a.procent);
    const suma = altele.reduce((s, o) => s + o.procent, 0);
    return [{ oras: r.oras, procent: p0 }, ...altele, { oras: "Alte orașe", procent: 100 - p0 - suma }];
  }

  function serie(r: Rand): number[] {
    if (r.id === "c07") return [...SERIE_C07];
    if (r.id === "c13") return [...SERIE_C13];
    const v = new Array<number>(12);
    v[11] = r.urm;
    for (let i = 11; i > 0; i--) v[i - 1] = Math.round(v[i] / rf(1.01, 1.06));
    return v;
  }

  function intrebari(r: Rand): number | null {
    if (r.id === "c19") return null;
    if (r.id === "c01") return 2;
    return Math.round(rf(3, 12) * 10) / 10;
  }

  function genereazaClipuri(r: Rand, micro: boolean): ClipCreator[] {
    const pool = FORMATE_NISA[r.nisa];
    const pariuri = r.id === "c09" ? [1, 4, 6] : [];
    const fortat: Record<number, string> = r.id === "c03" ? { 3: "Ritm Fest" } : r.id === "c06" ? { 3: "Fulger Drink" } : {};
    const descrFixe: Record<number, string> = {};
    if (r.id === "c03") descrFixe[3] = "Am fost la Ritm Fest, cel mai tare weekend din noiembrie. #ritmfest #parteneriat";
    if (r.id === "c06") descrFixe[3] = "Sesiunea de noapte merge doar cu un Fulger Drink rece. #fulgerdrink #reclama";
    const TEXTE_PARIURI = [
      "Biletul de azi, cota 3,20. Cine intră cu mine?",
      "Am prins combinația de weekend, 5 meciuri din 5.",
      "Pariul zilei: sub 2,5 goluri, nu mă contraziceți.",
    ];
    pariuri.forEach((idx, k) => (descrFixe[idx] = TEXTE_PARIURI[k]));

    const nSp = micro ? 0 : r.id === "c01" ? 3 : r.id === "c19" ? 1 : ri(1, 3);
    let spIdx: number[];
    if (r.id === "c01") {
      spIdx = [2, 5, 8];
    } else {
      const f = Object.keys(fortat).map(Number);
      const libere = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((i) => !f.includes(i) && !pariuri.includes(i));
      spIdx = [...f, ...esantion(libere, Math.max(0, nSp - f.length))];
    }
    spIdx.sort((a, b) => a - b);
    const marci = esantion(SPONS_NISA[r.nisa], spIdx.length);
    const marcaLa: Record<number, string> = {};
    for (const i of spIdx) marcaLa[i] = fortat[i] ?? (marci.shift() as string);

    // formatele
    const reqFmt = r.id === "c01" || r.id === "c09" ? ["vorbit la cameră"] : [];
    const winner = WINNER[r.id] ?? alege(pool.filter((f) => !reqFmt.includes(f)));
    const nf = r.id === "c01" ? 3 : ri(2, 3);
    const altele = [...reqFmt, ...esantion(pool.filter((f) => f !== winner && !reqFmt.includes(f)), 3)].slice(0, nf - 1);
    const altOrg = r.id === "c01" ? altele.filter((f) => f !== "vorbit la cameră") : altele;

    const cand = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((i) => !spIdx.includes(i) && !pariuri.includes(i));
    const nW = Math.min(3, cand.length);

    let winSet = new Set<number>(esantion(cand, nW));
    let mult: number[] = new Array<number>(10).fill(1);
    if (r.viz !== null) {
      let gasit = false;
      for (let t = 0; t < 200000 && !gasit; t++) {
        const ws = new Set<number>(esantion(cand, nW));
        const m = new Array<number>(10).fill(0);
        const org: number[] = [];
        for (let i = 0; i < 10; i++) {
          if (spIdx.includes(i)) continue;
          m[i] = (ws.has(i) ? rf(2.0, 2.4) : rf(0.5, 0.9)) * rf(0.85, 1.15);
          org.push(m[i]);
        }
        const medOrg = mediana(org);
        for (const i of spIdx) m[i] = medOrg * (r.id === "c01" ? 0.4 : rf(0.9, 1.15));
        const med = mediana(m);
        const mx = Math.max(...m);
        const win = medie([...ws].map((i) => m[i]));
        if (mx / med < 2.95 && win / medie(m) >= 1.82) {
          winSet = ws;
          mult = m;
          gasit = true;
        }
      }
      if (!gasit) throw new Error(`Nu am găsit clipuri valide pentru ${r.id}`);
    }

    // vizualizările, reglate ca suma să fie exact 10 × media
    let viz: (number | null)[];
    if (r.viz === null) {
      viz = new Array<number | null>(10).fill(null);
    } else {
      const total = r.viz * 10;
      const scala = total / mult.reduce((a, b) => a + b, 0);
      const v = mult.map((m) => Math.round(m * scala));
      const diferenta = total - v.reduce((a, b) => a + b, 0);
      let iMax = 0;
      for (const i of winSet) if (v[i] > v[iMax] || !winSet.has(iMax)) iMax = i;
      v[iMax] += diferenta;
      viz = v;
    }

    const teme = esantion(TEME[r.nisa], 10);
    const zile = offsetZile();
    const clipuri: ClipCreator[] = [];
    for (let i = 0; i < 10; i++) {
      const sp = spIdx.includes(i);
      let format: string;
      if (pariuri.includes(i)) format = "vorbit la cameră";
      else if (winSet.has(i)) format = winner;
      else if (r.id === "c01" && sp) format = "vorbit la cameră";
      else format = alege(sp ? altele : altOrg);
      let descriere: string;
      if (descrFixe[i] !== undefined) descriere = descrFixe[i];
      else if (sp) descriere = `Colaborare cu ${marcaLa[i]}: ${teme[i]}. #parteneriat`;
      else descriere = `${PREFIX[format]}: ${teme[i]}`;
      clipuri.push({
        id: `${r.id}-k${String(i + 1).padStart(2, "0")}`,
        data: dataMinus(zile[i]),
        format,
        vizualizari: viz[i],
        sponsorizat: sp ? marcaLa[i] : null,
        intrebari_produs: sp ? intrebari(r) : null,
        descriere,
      });
    }
    return clipuri;
  }

  function clipuriC07(): ClipCreator[] {
    const zile = offsetZile();
    const teme = esantion(TEME.comedie, 10);
    const toate = [...ORGANICE_C07, ...SPONSORIZATE_C07];
    const brande = ["Pixel Arena", "Burger Strada"];
    return toate.map((v, i) => {
      const sp = i >= 8;
      return {
        id: `c07-k${String(i + 1).padStart(2, "0")}`,
        data: dataMinus(zile[i]),
        format: FORMATE_C07[i],
        vizualizari: v,
        sponsorizat: sp ? brande[i - 8] : null,
        intrebari_produs: sp ? 7.5 : null,
        descriere: sp ? `Colaborare cu ${brande[i - 8]}: ${teme[i]}. #parteneriat` : `${PREFIX[FORMATE_C07[i]]}: ${teme[i]}`,
      };
    });
  }

  function clipuriLive(r: Rand): ClipCreator[] {
    const zile = offsetZile();
    return texteLive[r.id].clipuri.map((c, i) => ({
      id: `${r.id}-k${String(i + 1).padStart(2, "0")}`,
      data: dataMinus(zile[i]),
      format: FORMATE_LIVE[r.id][i],
      vizualizari: c.vizualizari,
      sponsorizat: null,
      intrebari_produs: null,
      descriere: c.titlu,
    }));
  }

  function campanii(r: Rand, clipuri: ClipCreator[]): CampanieAnterioara[] {
    if (r.id === "c07") return CAMPANII_C07.map((c) => ({ ...c }));
    const micro = r.urm < 60000;
    const mare = r.urm >= 300000;
    const speciala = r.id === "c03" ? "Ritm Fest" : r.id === "c06" ? "Fulger Drink" : null;
    let n = r.id === "c13" ? 2 : r.id === "c01" ? 3 : micro ? ri(0, 2) : mare ? ri(3, 5) : ri(1, 3);
    if (speciala && n < 3) n = 3;
    const random = n - (speciala ? 1 : 0);
    const marci = esantion(POOL_CAMPANII, random);
    const luni = esantion(["2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06", "2026-07", "2026-08"], random);
    const organice = clipuri.filter((c) => c.sponsorizat === null && c.vizualizari !== null).map((c) => c.vizualizari as number);
    const out: CampanieAnterioara[] = [];
    marci.forEach((brand, i) => {
      let viz: number | null = null;
      if (r.viz !== null) viz = r.id === "c01" ? rot100(r.viz * 0.4 * rf(0.97, 1.03)) : rot100(r.viz * rf(0.8, 1.3));
      const laTimp = r.id === "c01" ? i !== 1 : rnd() > 0.1;
      out.push({ brand, industrie: INDUSTRIE[brand], data: luni[i], vizualizari: viz, la_timp: laTimp });
    });
    if (speciala) {
      const viz = r.viz !== null ? rot100(r.viz * rf(0.8, 1.3)) : null;
      out.push({ brand: speciala, industrie: INDUSTRIE[speciala], data: "2026-11", vizualizari: viz, la_timp: true });
    }
    void organice;
    out.sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
    return out;
  }

  function cifreClipuri(r: Rand, clipuri: ClipCreator[]) {
    for (const c of clipuri) {
      if (c.vizualizari === null || r.er === null || r.q === null) continue;
      const like = Math.round(c.vizualizari * (r.er / 100) * 0.85);
      const com = Math.round(c.vizualizari * (r.er / 100) * 0.05);
      const sd = Math.round((like * r.q) / 100);
      const salv = Math.round(sd / 2);
      cifre[c.id] = {
        like_uri: like,
        comentarii: com,
        salvari: salv,
        distribuiri: sd - salv,
        generice_din_5: r.gen >= 50 ? ri(3, 4) : ri(0, 1),
      };
    }
  }

  function construiesteCreator(r: Rand): CreatorMotor {
    const nume = numeDinHandle(r.handle);
    const live = ["c31", "c32", "c33", "c34", "c35"].includes(r.id);
    const micro = r.urm < 60000;

    const plat = platforme(r);
    const aud = orase(r);
    const lunar = serie(r);

    const clipuri = live ? clipuriLive(r) : r.id === "c07" ? clipuriC07() : genereazaClipuri(r, micro);
    cifreClipuri(r, clipuri);
    const camp = campanii(r, clipuri);

    // viral_pe_luna: primele 9 null, ultimele 3 boolean (c13: 8 null + 4 false, ca în score.test.ts)
    const vizuri = clipuri.map((c) => c.vizualizari).filter((v): v is number => v !== null);
    const prag = vizuri.length > 0 ? 3 * mediana(vizuri) : Infinity;
    const viralInLuna = (luna: string) => clipuri.some((c) => c.data.startsWith(luna) && c.vizualizari !== null && c.vizualizari > prag);
    const viral: (boolean | null)[] =
      r.id === "c13"
        ? [null, null, null, null, null, null, null, null, false, false, false, false]
        : [null, null, null, null, null, null, null, null, null, viralInLuna("2026-10"), viralInLuna("2026-11"), viralInLuna("2026-12")];

    const amprenta = live
      ? null
      : {
          valori: r.valori,
          ton: r.id === "c07" ? TON_C07 : TON_PE_NISA[r.nisa],
          subiecte: SUBIECTE_FIXE[r.id] ?? [],
          rezumat: `${r.nisa_afisata} din ${r.oras}, cu accent pe ${r.valori.slice(0, 3).join(", ")}. [provizoriu, P7 le înlocuiește]`,
        };

    return {
      id: r.id,
      handle: r.handle,
      nume_afisat: nume,
      initiale: initiale(nume),
      nisa: r.nisa,
      nisa_afisata: r.nisa_afisata,
      oras: r.oras,
      platforme: plat,
      platforma_principala: r.platf,
      urmaritori: r.urm,
      vizualizari_medii: r.viz,
      er: r.er,
      q: r.q,
      comentarii_generice: r.gen,
      audienta: {
        varsta: parseVarsta(r.varsta),
        gen: { B: 100 - r.F, F: r.F },
        orase: aud,
      },
      urmaritori_lunari: lunar,
      viral_pe_luna: viral,
      onorariu_eur: r.onorariu,
      campanii: camp,
      clipuri,
      exclusivitati: [],
      linii_rosii_proprii: [],
      live,
      amprenta,
    };
  }

  const creatori = RANDURI.map(construiesteCreator);
  return { creatori, cifre };
}

function scrie(): void {
  const { creatori, cifre } = construiesteTot();
  const radacina = process.cwd();
  fs.writeFileSync(path.join(radacina, "data/creatori.json"), JSON.stringify(creatori, null, 2) + "\n");
  fs.writeFileSync(path.join(radacina, "data/creatori/clipuri-cifre.json"), JSON.stringify(cifre, null, 2) + "\n");
  console.log(`Gata: ${creatori.length} creatori, ${Object.keys(cifre).length} clipuri cu cifre.`);
}

if (process.argv[1] && /genereaza-creatori\.ts$/.test(process.argv[1].replace(/\\/g, "/"))) {
  scrie();
}
