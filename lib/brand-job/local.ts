// Analiză locală (fără AI) pentru orice site + detalii de business introduse de utilizator.
// Folosită când ANTHROPIC_API_KEY lipsește sau AI-ul nu răspunde, dar și pentru extrageri deterministe
// (buget, platformă, orașe, valori, linii roșii) din textul site-ului și brief-ului.
import { potrivire } from "@/lib/engine/potrivire";
import { CREATORI } from "@/lib/engine/sursa-creatori";
import {
  SUBIECTE_SENSIBILE,
  VALORI,
  type AmprentaBrand,
  type EvenimentProgres,
  type StareJob,
  type StarePas,
  type SubiectSensibil,
  type Ton,
  type Valoare,
} from "@/lib/types";
import { citestePagina } from "./citire";
import { PASI, type RezultatJob } from "./job";

export interface IntrareCustom {
  url?: string;
  produs?: string;
  detalii?: string;
  brief?: string;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

const ORASE_RO = [
  "București",
  "Cluj",
  "Timișoara",
  "Iași",
  "Brașov",
  "Constanța",
  "Craiova",
  "Oradea",
  "Sibiu",
  "Arad",
  "Ploiești",
  "Galați",
  "Suceava",
];

const CUVINTE_VALORI: Partial<Record<Valoare, string[]>> = {
  umor: ["umor", "amuzant", "glume", "comedie", "distractiv", "haz"],
  energie: ["energie", "energic", "dinamic", "activ", "intens"],
  sport: ["sport", "fitness", "sala", "alergare", "antrenament", "miscare"],
  sănătate: ["sanatate", "sanatos", "bio", "natural", "medical", "dermatologic", "nutritie"],
  studenție: ["student", "facultate", "sesiune", "campus", "liceu"],
  "preț accesibil": ["ieftin", "accesibil", "reducere", "promotie", "buget", "gratis", "gratuit"],
  premium: ["premium", "lux", "exclusiv", "high-end", "calitate superioara"],
  "local / românesc": ["local", "romanesc", "romania", "artizanal", "atelier", "autohton"],
  familie: ["familie", "parinti", "copii", "acasa", "casnic"],
  sustenabilitate: ["sustenabil", "eco", "organic", "reciclat", "verde", "plante"],
  tehnologie: ["tehnologie", "tech", "software", "aplicatie", "app", "digital", "ai", "saas", "telefon"],
  gaming: ["gaming", "jocuri", "gamer", "esports", "pc", "consola"],
  muzică: ["muzica", "concert", "artist", "dj", "scena", "audio"],
  "petrecere și festival": ["festival", "petrecere", "party", "eveniment", "bilet"],
  modă: ["moda", "fashion", "haine", "imbracaminte", "outfit", "hanorac", "tricou", "incaltaminte"],
  frumusețe: ["frumusete", "beauty", "cosmetice", "ten", "machiaj", "skincare", "parfum"],
  mâncare: ["mancare", "food", "restaurant", "livrare", "meniu", "cafea", "bauturi", "gust"],
  "gătit acasă": ["gatit", "reteta", "bucatarie", "ingrediente"],
  călătorii: ["calatorii", "travel", "vacanta", "hotel", "turism", "excursie"],
  educație: ["educatie", "curs", "invatat", "scoala", "training", "mentorat", "carti"],
  "carieră și bani": ["cariera", "bani", "finante", "banca", "investitii", "business", "b2b", "antreprenor"],
  autenticitate: ["autentic", "sincer", "real", "transparent", "fara filtre"],
  creativitate: ["creativ", "design", "arta", "original", "studio"],
  aventură: ["aventura", "outdoor", "munte", "extrem", "explorare"],
  comunitate: ["comunitate", "prieteni", "oameni", "impreuna", "club"],
  rebel: ["rebel", "curajos", "nonconformist", "street"],
  eleganță: ["elegant", "rafinat", "clasic", "stilat"],
  minimalism: ["minimalist", "simplu", "curat", "esential"],
  siguranță: ["siguranta", "sigur", "garantie", "incredere", "licenta", "protejat"],
  inovație: ["inovatie", "inovator", "nou", "modern", "viitor", "smart"],
};

const CUVINTE_LINII: Partial<Record<SubiectSensibil, string[]>> = {
  alcool: ["alcool", "bere", "vin", "bauturi alcoolice"],
  pariuri: ["pariuri", "cazino", "pacanele", "betting", "gambling"],
  politică: ["politica", "politic", "partid", "alegeri"],
  "limbaj vulgar": ["vulgar", "injuraturi", "obscen"],
  "tutun și vape": ["tutun", "vape", "tigari", "fumat"],
  "sport extrem": ["sport extrem", "periculos"],
  "diete extreme": ["diete extreme", "slabit extrem"],
  religie: ["religie", "religios"],
};

export function extrageBugetDinText(text: string): number | null {
  const m = text.match(/(\d{1,3}(?:[.\s]\d{3})+|\d{2,6})\s*(?:€|\beur(?:o)?\b)/i);
  if (!m) return null;
  const n = Number(m[1].replace(/[.\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

export function extragePlatformaDinText(text: string): string {
  const t = norm(text);
  if (t.includes("instagram")) return "instagram";
  if (t.includes("youtube")) return "youtube";
  return "tiktok";
}

/** Toate rețelele pomenite în text, în ordinea în care apar (prima = principala). Niciuna → listă goală. */
export function extragePlatformeDinText(text: string): string[] {
  const t = norm(text);
  const gasite = (["tiktok", "instagram", "youtube"] as const)
    .map((p) => ({ p, i: t.search(p === "tiktok" ? /tik ?tok/ : p === "youtube" ? /you ?tube/ : /insta(gram)?\b/) }))
    .filter((x) => x.i >= 0)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.p);
  return gasite;
}

function extrageOrase(text: string): string[] {
  const t = norm(text);
  return ORASE_RO.filter((o) => t.includes(norm(o)));
}

function extrageValori(text: string): Valoare[] {
  const t = norm(text);
  const gasite: Valoare[] = [];
  for (const v of VALORI) {
    const chei = CUVINTE_VALORI[v] ?? [norm(v)];
    if (chei.some((k) => t.includes(k))) gasite.push(v);
    if (gasite.length >= 6) break;
  }
  return gasite.length > 0 ? gasite : ["autenticitate", "comunitate", "inovație"];
}

function extrageLinii(text: string): SubiectSensibil[] {
  const t = norm(text);
  // Căutăm subiectele menționate cu negație sau în context de linii roșii
  const gasite: SubiectSensibil[] = [];
  for (const s of SUBIECTE_SENSIBILE) {
    if (s === "altele") continue;
    const chei = CUVINTE_LINII[s] ?? [norm(s)];
    if (chei.some((k) => t.includes(k))) gasite.push(s);
  }
  return gasite;
}

function numeDinUrl(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    const baza = host.split(".")[0] ?? host;
    return baza.charAt(0).toUpperCase() + baza.slice(1);
  } catch {
    return "Brand propriu";
  }
}

export function construiesteAmprentaLocala(d: {
  intrare: IntrareCustom;
  textSite: string;
  siteCitit: boolean;
}): AmprentaBrand {
  const { intrare, textSite, siteCitit } = d;
  const textComplet = [textSite, intrare.produs, intrare.detalii, intrare.brief].filter(Boolean).join("\n");
  const areBrief = Boolean(intrare.brief?.trim() || intrare.detalii?.trim() || intrare.produs?.trim());
  const sursaText = siteCitit && areBrief ? "ambele" : siteCitit ? "site" : "brief";

  const nume = intrare.url ? numeDinUrl(intrare.url) : intrare.produs?.trim().slice(0, 40) || "Brand propriu";
  const produs = intrare.produs?.trim() || (textSite ? textSite.split(/[.!?]/)[0]?.trim().slice(0, 90) : "Produs / serviciu");
  const orase = extrageOrase(textComplet);
  const valori = extrageValori(textComplet);
  const linii = extrageLinii(intrare.brief ?? "");
  const bugetDetectat = extrageBugetDinText(textComplet);
  const buget = bugetDetectat ?? 5000;
  // Rețelele le luăm din ce a scris omul (site-urile au des linkuri spre toate rețelele în subsol);
  // dacă nu a pomenit niciuna, rămâne regula veche, o singură rețea ghicită din tot textul.
  const textOm = [intrare.produs, intrare.detalii, intrare.brief].filter(Boolean).join("\n");
  const dinOm = extragePlatformeDinText(textOm);
  const platformeText = dinOm.length ? dinOm : [extragePlatformaDinText(textComplet)];
  const platforma = platformeText[0]!;

  const presupuneri: string[] = [
    "Analiză realizată local din textul site-ului și detaliile introduse (fără apel AI extern).",
  ];
  if (!siteCitit && intrare.url) {
    presupuneri.push(`Nu am putut descărca pagina ${intrare.url}; am analizat detaliile introduse de tine.`);
  }
  if (!bugetDetectat) {
    presupuneri.push("Nu ai menționat un buget în euro; am pus 5.000 € ca punct de pornire — îl poți modifica mai sus.");
  }
  if (orase.length === 0) {
    presupuneri.push("Nu ai menționat orașe anume; căutarea se face la nivelul întregii țări.");
  }

  const ton: Ton = {
    umor: valori.includes("umor") ? 0.8 : 0.4,
    seriozitate: valori.includes("carieră și bani") || valori.includes("siguranță") ? 0.8 : 0.5,
    energie: valori.includes("energie") || valori.includes("sport") ? 0.8 : 0.5,
    eleganta: valori.includes("eleganță") || valori.includes("premium") ? 0.8 : 0.4,
    autenticitate: 0.7,
    controversa: 0.1,
  };

  const rezumatParts = [
    nume,
    intrare.produs?.trim() ? `promovează ${intrare.produs.trim()}` : null,
    intrare.detalii?.trim() ? intrare.detalii.trim().slice(0, 140) : null,
    !intrare.detalii?.trim() && textSite ? textSite.slice(0, 160) : null,
  ].filter(Boolean);

  return {
    id: `custom-${nume.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "brand"}`,
    nume,
    industrie: intrare.detalii?.trim().slice(0, 60) || "business",
    produs,
    public_tinta: {
      varsta: { "13-17": 0, "18-24": 50, "25-34": 35, "35-44": 15, "45+": 0 },
      gen: { B: 50, F: 50 },
      orase,
    },
    valori,
    ton,
    linii_rosii: linii,
    linii_rosii_altele: [],
    competitori: [],
    platforme: platformeText,
    platforma_principala: platforma,
    buget_eur: buget,
    obiectiv: "notorietate",
    cati_creatori: { min: 3, max: 5 },
    perioada: "",
    rezumat: rezumatParts.join(" — "),
    surse: {
      valori: sursaText,
      ton: sursaText,
      public_tinta: sursaText,
      buget_eur: "brief",
    },
    presupuneri,
    generat_cu_ai: false,
  };
}

export interface OptiuniJobLocal {
  intrare: IntrareCustom;
  emite: (e: EvenimentProgres) => void;
  fetch?: typeof fetch;
  origin: string;
  intarziereMs?: number;
}

const asteapta = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

export async function ruleazaJobBrandLocal(opt: OptiuniJobLocal): Promise<RezultatJob> {
  const ms = opt.intarziereMs ?? 300;
  const total = PASI.length;
  const jobId = `job-brand-local-${Date.now().toString(36)}`;

  const emite = (i: number, stare_pas: StarePas, mesaj: string | null, stare_job: StareJob = "in_lucru") =>
    opt.emite({
      job_id: jobId,
      tip_job: "brand",
      pas: PASI[i].cheie,
      eticheta: PASI[i].eticheta,
      index: i + 1,
      total,
      stare_pas,
      stare_job,
      mesaj,
      model: null,
      timestamp: new Date().toISOString(),
    });

  // 1. Citire site (dacă există URL)
  emite(0, "in_lucru", null);
  let textSite = "";
  let siteCitit = false;
  if (opt.intrare.url) {
    const pagina = await citestePagina(opt.intrare.url, { fetch: opt.fetch, origin: opt.origin });
    if (!pagina.eroare && pagina.text) {
      textSite = pagina.text;
      siteCitit = true;
    }
  }
  await asteapta(ms);

  const amprenta = construiesteAmprentaLocala({ intrare: opt.intrare, textSite, siteCitit });
  emite(
    0,
    "gata",
    siteCitit
      ? `${amprenta.nume}: site citit (${textSite.length} caractere)`
      : opt.intrare.url
        ? `${amprenta.nume}: site inaccesibil, folosesc detaliile introduse`
        : `${amprenta.nume}: analizat din detaliile introduse`,
  );

  // 2. Public
  emite(1, "in_lucru", null);
  await asteapta(ms);
  emite(
    1,
    "gata",
    amprenta.public_tinta.orase.length
      ? `Public: 18–34 de ani, ${amprenta.public_tinta.orase.join(", ")}`
      : "Public: 18–34 de ani, toată țara",
  );

  // 3. Valori
  emite(2, "in_lucru", null);
  await asteapta(ms);
  emite(2, "gata", `Valori: ${amprenta.valori.join(", ")}`);

  // 4. Linii roșii
  emite(3, "in_lucru", null);
  await asteapta(ms);
  emite(3, "gata", `Linii roșii: ${amprenta.linii_rosii.length ? amprenta.linii_rosii.join(", ") : "niciuna specificată"}`);

  // 5. Potrivire (nu eșuează chiar dacă 0 creatori se potrivesc)
  emite(4, "in_lucru", null);
  await asteapta(ms);
  const rez = potrivire(amprenta, CREATORI);
  emite(
    4,
    "gata",
    rez.top.length > 0
      ? `${rez.creatori_analizati} de creatori verificați, ${rez.top.length} în top`
      : "Analiza brandului e gata (niciun creator nu se potrivește pe criteriile actuale).",
    "gata",
  );

  return { amprenta, potrivire: rez, citire_site: null, stare_job: "gata" };
}
