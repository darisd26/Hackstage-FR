// Cele 8 branduri fictive, copiate din anexe/25_branduri_fictive.md (nu inventate).
// Tot ce e aici e FIX: jobul de brand (lib/brand-job) nu lasă AI-ul să schimbe valorile, publicul țintă,
// liniile roșii, competitorii, platforma și bugetul. AI-ul completează doar ce lipsește (câmpurile `*_fix` null).
import type { AxaTon, DistributieVarsta, SubiectSensibil, Valoare } from "@/lib/types";

export interface PublicFix {
  varsta: DistributieVarsta;
  gen: Record<"B" | "F", number>;
  orase: string[];
  /** Textul de pe ecran pentru vârstă, ex. „18–26”. */
  varsta_text?: string;
}

export interface BrandFix {
  id: string;
  nume: string;
  industrie: string;
  oras_vechime: string;
  detalii: string;
  produse: string[];
  produs_promovat: string;
  cod_reducere: string | null;
  conturi_sociale: string[];
  competitori: string[];
  linii_rosii: SubiectSensibil[];
  platforme: string[];
  platforma_principala: string;
  buget_eur: number;
  obiectiv: string;
  perioada: string;
  cati_creatori: { min: number; max: number };
  masura_succesului: string;
  brief: string;
  text_site: string;
  /** Valori fixate (anexa 25 le dă doar la brand-03). Altfel null: le alege AI-ul. */
  valori_fixe: Valoare[] | null;
  /** Public țintă numeric fix (doar brand-03). Altfel null: îl estimează AI-ul din text. */
  public_fix: PublicFix | null;
  /** Ton fix pe cele 6 axe (doar brand-03). Altfel null: îl estimează AI-ul. */
  ton_fix: Record<AxaTon, number> | null;
}

type BrandBaza = Omit<BrandFix, "valori_fixe" | "public_fix" | "ton_fix">;

const BAZA: BrandBaza[] = [
  {
    id: "brand-01",
    nume: "Zumzet",
    industrie: "băuturi (energizant)",
    oras_vechime: "Cluj-Napoca, 2 ani",
    detalii: "Start-up din Cluj, 2 ani, 9 angajați. Vindem online și în benzinării din Ardeal; din martie intrăm și în București.",
    produse: ["Zumzet Lime (fără zahăr, 330 ml, 6 lei)","Zumzet Mango (fără zahăr, 330 ml, 6 lei)","bax de 12 (65 lei, doar online)"],
    produs_promovat: "Zumzet Lime",
    cod_reducere: "ZUMZET10 (10% online)",
    conturi_sociale: ["tiktok","instagram"],
    competitori: ["Fulger Drink","Bizon Energy"],
    linii_rosii: ["alcool","pariuri"],
    platforme: ["tiktok"],
    platforma_principala: "tiktok",
    buget_eur: 8000,
    obiectiv: "notorietate",
    perioada: "februarie",
    cati_creatori: { min: 3, max: 5 },
    masura_succesului: "500.000 de vizualizări și codul folosit de 1.000 de ori",
    brief: "Vrem ca studenții din Cluj și București să știe de Zumzet Lime înainte de sesiune. Public: 18–24 de ani, puțin mai mulți băieți. Ton: amuzant, direct, fără să pară reclamă. Nu vrem nimic legat de alcool sau pariuri. Ne gândim la 3–5 creatori pe TikTok.",
    text_site: "Zumzet. Energie fără zahăr pentru sesiune, sală și seri lungi. Zumzet Lime e cel mai sănătos energizant din România: zero zahăr, gust de lime adevărat și cofeină cât să te țină treaz până la ultimul curs. 6 lei, la orice benzinărie din Ardeal sau direct la tine acasă. Despre noi: suntem trei foști colegi de cămin din Cluj care s-au săturat de energizante dulci ca siropul. Am făcut primul lot în 2024, într-un garaj din Mănăștur, și l-am vândut tot în două săptămâni, la colegi. Azi suntem nouă și tot noi gustăm fiecare lot. Produsul: Zumzet Lime, doză de 330 ml, fără zahăr, cu îndulcitor din stevia. Mai avem și Zumzet Mango, pentru zilele în care lime-ul nu mai ține. Baxul de 12 e doar online, cu livrare în 48 de ore. Folosește codul ZUMZET10 și primești 10% reducere la prima comandă. Nu e pentru copii sub 16 ani și nici pentru femeile însărcinate.",
  },
  {
    id: "brand-02",
    nume: "Bănuț",
    industrie: "bancă (aplicație bancară pentru tineri)",
    oras_vechime: "București, 3 ani",
    detalii: "Aplicație de bani pentru tineri, cu licență de instituție de plată. 140.000 de utilizatori, majoritatea studenți.",
    produse: ["Contul Bănuț (gratuit, card virtual)","Pușculița (economisire automată, rotunjește plățile)","Bănuț Plus (3 €/lună, card fizic și retrageri gratuite)"],
    produs_promovat: "Pușculița",
    cod_reducere: null,
    conturi_sociale: ["instagram","tiktok","youtube"],
    competitori: ["Bancomat Junior"],
    linii_rosii: ["pariuri","politică","limbaj vulgar"],
    platforme: ["instagram"],
    platforma_principala: "instagram",
    buget_eur: 12000,
    obiectiv: "vânzări",
    perioada: "martie",
    cati_creatori: { min: 4, max: 6 },
    masura_succesului: "5.000 de conturi noi cu Pușculița pornită",
    brief: "Vrem să arătăm că economisitul poate fi simplu și chiar distractiv. Public: 18–30 de ani, studenți și tineri la primul job, din toată țara. Ton: prietenos, sincer, fără promisiuni de îmbogățire. Fără pariuri, fără politică, fără limbaj vulgar. Preferăm creatori credibili, nu neapărat mari.",
    text_site: "Bănuț. Banii tăi, fără bătăi de cap. Contul Bănuț se deschide din telefon în 5 minute, fără drumuri la bancă și fără comisioane ascunse. Pușculița rotunjește fiecare plată și pune diferența deoparte: plătești o cafea de 9,40 lei, iar 60 de bani merg singuri la economii. Studenții noștri strâng în medie 180 de lei pe semestru fără să observe. Despre noi: suntem o echipă din București care a crescut cu aplicații care te tratau ca pe un număr. Am vrut ceva pe limba noastră: notificări clare, fără termeni de bancă și cu un buton mare de „ajutor” care chiar răspunde. Avem licență de instituție de plată, iar banii tăi sunt păstrați separat de banii firmei. Produsele: Contul Bănuț e gratuit și vine cu card virtual. Bănuț Plus costă 3 € pe lună și adaugă card fizic și retrageri gratuite. Pușculița e inclusă în ambele. Descarcă aplicația și pornește Pușculița azi.",
  },
  {
    id: "brand-03",
    nume: "Ecou Fest",
    industrie: "festival de muzică",
    oras_vechime: "Timișoara, a 4-a ediție",
    detalii: "Festival de muzică electronică și indie, 3 zile, la malul Begăi. Anul trecut: 22.000 de participanți.",
    produse: ["abonament 3 zile (290 lei, early bird 220 lei)","bilet de o zi (130 lei)","abonament cu camping (380 lei)"],
    produs_promovat: "abonamentul early bird",
    cod_reducere: "ECOU15 (15 lei reducere la abonament)",
    conturi_sociale: ["tiktok","instagram"],
    competitori: ["Ritm Fest"],
    linii_rosii: ["pariuri","politică","tutun și vape"],
    platforme: ["tiktok"],
    platforma_principala: "tiktok",
    buget_eur: 10000,
    obiectiv: "lansare",
    perioada: "martie–aprilie",
    cati_creatori: { min: 4, max: 6 },
    masura_succesului: "3.000 de abonamente early bird vândute în 6 săptămâni",
    brief: "Lansăm early bird-ul pentru ediția a 4-a. Vrem tineri de 18–26 de ani din Timișoara, Cluj și București, care merg la festivaluri sau încă n-au fost la unul. Ton: energic, cu atmosferă, să se simtă vara. Nu vrem pariuri, politică sau vape. Ne interesează creatori de muzică, lifestyle și comedie.",
    text_site: "Ecou Fest. Trei zile, două scene, un singur mal de Bega. Pe 24–26 iulie, Timișoara sună altfel: muzică electronică pe scena mare, indie și live-uri pe scena din parc, apoi after până la răsărit. Anul trecut am fost 22.000. Anul ăsta facem loc pentru mai mulți. Despre noi: Ecou a pornit în 2023 ca o petrecere de 800 de oameni într-o curte din Fabric. Suntem aceeași echipă de prieteni, doar cu mai multe scene și cu mai multe toalete. Ținem prețurile mici fiindcă vrem ca primul tău festival să fie aici. Bilete: abonamentul de 3 zile costă 290 de lei, dar în early bird e 220 de lei, doar până se termină primul lot. Biletul de o zi e 130 de lei, iar abonamentul cu camping 380 de lei. Cu codul ECOU15 mai scazi 15 lei din abonament. Intrarea e de la 18 ani. Apă gratuită la toate barurile.",
  },
  {
    id: "brand-04",
    nume: "Farfurio",
    industrie: "aplicație de food delivery",
    oras_vechime: "Iași, 2 ani",
    detalii: "Aplicație de livrare doar de la restaurante locale, în Iași și Suceava. 210 restaurante partenere.",
    produse: ["livrare standard (taxă 6 lei)","Farfurio Zero (15 lei/lună, livrare gratuită)","Meniul zilei (sub 30 de lei, 11:00–15:00)"],
    produs_promovat: "Meniul zilei",
    cod_reducere: "FARFURIO20 (20 de lei la prima comandă)",
    conturi_sociale: ["tiktok","instagram"],
    competitori: ["Gust de Casă"],
    linii_rosii: ["diete extreme","pariuri"],
    platforme: ["tiktok"],
    platforma_principala: "tiktok",
    buget_eur: 6000,
    obiectiv: "vânzări",
    perioada: "februarie",
    cati_creatori: { min: 3, max: 4 },
    masura_succesului: "4.000 de comenzi noi cu codul",
    brief: "Vrem ca studenții și tinerii care lucrează din Iași să comande Meniul zilei la prânz. Public: 18–34 de ani, Iași în primul rând. Ton: cald, cu poftă, cu umor. Nu vrem diete extreme sau pariuri. Ideal creatori de food și comedie din Moldova.",
    text_site: "Farfurio. Mâncare de la oamenii din orașul tău. Livrăm doar de la restaurante locale din Iași și Suceava: bistrouri, cantine bune, shaormerii cu tradiție și bucătării de familie. Fără lanțuri mari, fără bucătării ascunse. Meniul zilei costă sub 30 de lei, de la 11 la 15, și ajunge în cel mult 35 de minute. Despre noi: am pornit Farfurio în 2024, după ce am văzut restaurantele din cartier plătind comisioane uriașe aplicațiilor mari. Noi luăm mai puțin, așa că porțiile rămân mari și prețurile mici. Avem 210 restaurante partenere și le știm pe toate pe nume. Cum funcționează: livrarea standard costă 6 lei. Cu Farfurio Zero plătești 15 lei pe lună și livrarea e gratuită la orice comandă peste 40 de lei. Prima comandă are 20 de lei reducere cu codul FARFURIO20. Comenzile se pot plăti cu cardul sau cash, la ușă.",
  },
  {
    id: "brand-05",
    nume: "Croială",
    industrie: "brand de haine",
    oras_vechime: "Brașov, 5 ani",
    detalii: "Haine de zi cu zi croite în atelierul propriu din Brașov, din bumbac organic. Vindem online și în 2 magazine.",
    produse: ["hanorac Croială (240 lei)","tricou de bază (89 lei)","pantaloni largi (210 lei)","colecția de primăvară (lansare în martie)"],
    produs_promovat: "colecția de primăvară",
    cod_reducere: "CROIALA15 (15%)",
    conturi_sociale: ["instagram","tiktok"],
    competitori: ["Fresh Look"],
    linii_rosii: ["limbaj vulgar","politică","pariuri"],
    platforme: ["instagram"],
    platforma_principala: "instagram",
    buget_eur: 9000,
    obiectiv: "lansare",
    perioada: "martie",
    cati_creatori: { min: 3, max: 5 },
    masura_succesului: "colecția vândută 60% în prima lună",
    brief: "Lansăm colecția de primăvară. Public: 20–34 de ani, mai ales femei, din orașele mari. Ton: elegant dar relaxat, minimalist, autentic. Fără limbaj vulgar, politică sau pariuri. Căutăm creatori de fashion care chiar poartă haine simple, nu doar haul-uri.",
    text_site: "Croială. Haine simple, făcute ca lumea. Croim fiecare piesă în atelierul nostru din Brașov, din bumbac organic certificat, în loturi mici. Fără colecții noi în fiecare săptămână, fără reduceri de 70% care te fac să te întrebi cât a costat de fapt. Despre noi: Croială a început în 2021 cu o mașină de cusut și un singur model de hanorac. Azi suntem 14 oameni, dintre care 9 în atelier. Știm cine a cusut fiecare piesă și scriem asta pe etichetă. Produsele: hanoracul Croială (240 de lei) e piesa cu care am pornit și încă cea mai vândută. Tricoul de bază costă 89 de lei, pantalonii largi 210 lei. În martie lansăm colecția de primăvară: culori de pământ, in și bumbac, croieli largi. Livrare gratuită peste 200 de lei, retur în 30 de zile. Cu codul CROIALA15 ai 15% reducere. Ne găsești și în magazinele din Brașov și Cluj.",
  },
  {
    id: "brand-06",
    nume: "Orizont",
    industrie: "telefon",
    oras_vechime: "București, 1 an (brand nou)",
    detalii: "Brand românesc de telefoane accesibile, proiectate în București, produse de un partener din Asia. Al doilea model.",
    produse: ["Orizont X2 (1.299 lei, 128 GB)","Orizont X2 Pro (1.699 lei, 256 GB, cameră mai bună)","huse și încărcătoare"],
    produs_promovat: "Orizont X2",
    cod_reducere: null,
    conturi_sociale: ["youtube","tiktok","instagram"],
    competitori: ["TechMic"],
    linii_rosii: ["pariuri","politică"],
    platforme: ["youtube","tiktok"],
    platforma_principala: "youtube",
    buget_eur: 15000,
    obiectiv: "lansare",
    perioada: "aprilie",
    cati_creatori: { min: 3, max: 5 },
    masura_succesului: "2.000 de precomenzi",
    brief: "Lansăm Orizont X2, un telefon bun sub 1.300 de lei. Public: 16–30 de ani, gameri și studenți, din toată țara. Ton: tehnic dar pe înțeles, sincer, cu teste reale. Fără pariuri și politică. Vrem creatori de tech și gaming care să-l testeze, nu doar să-l laude.",
    text_site: "Orizont. Telefoane gândite aici, la prețul de aici. Orizont X2 are ecran de 6,6 inci la 120 Hz, baterie de 5.000 mAh și o cameră care se descurcă și noaptea. Costă 1.299 de lei. Ține două zile cu o încărcare și rulează fără probleme jocurile populare la setări medii. Despre noi: suntem o echipă de 11 ingineri și designeri din București. Proiectăm telefoanele aici, le producem împreună cu un partener din Asia și le testăm tot aici, pe străzile și în metroul nostru. Primul model, X1, a avut 8.000 de cumpărători și o mulțime de păreri, pe care le-am citit pe toate. X2 e răspunsul. Produsele: Orizont X2, 128 GB, 1.299 de lei. Orizont X2 Pro, 256 GB, cu cameră principală mai mare, 1.699 de lei. Garanție 2 ani, service în București, Cluj și Iași. Precomenzile se deschid în aprilie, cu livrare în mai.",
  },
  {
    id: "brand-07",
    nume: "Tocilă",
    industrie: "aplicație de studiu",
    oras_vechime: "Cluj-Napoca, 1 an",
    detalii: "Aplicație care face fișe și teste din cursurile încărcate de student. 25.000 de utilizatori, mai ales la medicină și drept.",
    produse: ["Tocilă gratuit (3 cursuri)","Tocilă Sesiune (19 lei/lună, cursuri nelimitate)","Tocilă pe an (149 lei)"],
    produs_promovat: "Tocilă Sesiune",
    cod_reducere: null,
    conturi_sociale: [],
    competitori: ["Pas cu Pas"],
    linii_rosii: ["pariuri","alcool","limbaj vulgar"],
    platforme: ["tiktok"],
    platforma_principala: "tiktok",
    buget_eur: 4000,
    obiectiv: "vânzări",
    perioada: "ianuarie",
    cati_creatori: { min: 2, max: 4 },
    masura_succesului: "1.500 de abonamente noi în sesiune",
    brief: "Vrem studenți care învață pentru sesiunea din ianuarie. Public: 18–25 de ani, studenți, toate orașele universitare. Ton: amuzant și empatic, despre stresul sesiunii. Fără alcool, pariuri sau limbaj vulgar. Bugetul e mic, deci ne interesează și creatori mici, cu public de studenți.",
    text_site: "Tocilă. Încarcă cursul, primești fișele. Pui PDF-ul sau pozele de la curs, iar Tocilă îți face în câteva minute fișe de repetat, întrebări grilă și un plan de învățat până la examen. Merge în română, cu termenii tăi de la facultate. Despre noi: suntem doi absolvenți de medicină și un programator din Cluj. Am făcut Tocilă pentru noi, în ultimul an, când ne-am săturat să scriem fișe la 3 dimineața. Azi îl folosesc 25.000 de studenți, mai ales la medicină și drept, dar și la politehnică și economie. Prețuri: varianta gratuită are 3 cursuri. Tocilă Sesiune costă 19 lei pe lună și are cursuri nelimitate, teste cronometrate și statistici. Pe un an întreg plătești 149 de lei. Poți anula oricând, din aplicație. Nu vindem notițele nimănui și nu le folosim la altceva decât la fișele tale.",
  },
  {
    id: "brand-08",
    nume: "Rouă",
    industrie: "cosmetice",
    oras_vechime: "Oradea, 4 ani",
    detalii: "Cosmetice pentru tenul tânăr, cu ingrediente din plante, făcute în laboratorul propriu din Oradea. Vindem online și în farmacii.",
    produse: ["gel de curățare (45 lei)","ser cu niacinamidă (79 lei)","cremă hidratantă (65 lei)","rutina completă (165 lei)"],
    produs_promovat: "serul cu niacinamidă",
    cod_reducere: "ROUA10 (10%)",
    conturi_sociale: ["instagram","tiktok"],
    competitori: ["Lumină Skin"],
    linii_rosii: ["diete extreme","alcool"],
    platforme: ["instagram"],
    platforma_principala: "instagram",
    buget_eur: 7000,
    obiectiv: "vânzări",
    perioada: "martie",
    cati_creatori: { min: 3, max: 5 },
    masura_succesului: "3.000 de seruri vândute cu codul",
    brief: "Vrem ca tinerii cu ten problematic să încerce serul nostru. Public: 16–28 de ani, mai ales fete, din orașele mari. Ton: sincer, cald, fără filtre exagerate. Fără diete extreme și alcool. Căutăm creatori de frumusețe care își arată tenul real.",
    text_site: "Rouă. Îngrijire simplă pentru ten tânăr. Serul nostru cu niacinamidă elimină acneea în 7 zile, garantat, și lasă tenul mai calm și mai uniform. Îl facem în laboratorul nostru din Oradea, cu extract de gălbenele și ceai verde. Despre noi: Rouă a început în 2022, când fondatoarea noastră, farmacistă, nu găsea produse bune și ieftine pentru adolescenții care veneau la ea în farmacie. Azi suntem 12 oameni și vindem online și în peste 300 de farmacii din țară. Testăm fiecare produs dermatologic înainte să-l lansăm. Produsele: gelul de curățare costă 45 de lei, serul cu niacinamidă 79 de lei, crema hidratantă 65 de lei. Rutina completă, cu toate trei, e 165 de lei. Livrare gratuită peste 120 de lei. Cu codul ROUA10 ai 10% reducere la prima comandă. Nu testăm pe animale.",
  }
];

// Singurele câmpuri numerice fixe pe care anexa 25 le dă explicit sau le trimite la mock-brand.json.
const FIXE: Record<string, Pick<BrandFix, "valori_fixe" | "public_fix" | "ton_fix">> = {
  "brand-03": {
    // anexa 25: „valori (fixate)”.
    valori_fixe: ["muzică", "petrecere și festival", "energie", "local / românesc", "comunitate", "autenticitate"],
    // anexa 25 dă „18–26 de ani · gen echilibrat · Timișoara, Cluj, București”, fără procente.
    // PRESUPUNERE de confirmat: 18-24: 75 / 25-34: 25 și gen 50/50, ca în data/mock-brand.json.
    public_fix: {
      varsta: { "13-17": 0, "18-24": 75, "25-34": 25, "35-44": 0, "45+": 0 },
      gen: { B: 50, F: 50 },
      orase: ["Timișoara", "Cluj", "București"],
      varsta_text: "18–26 de ani",
    },
    // PRESUPUNERE de confirmat: tonul vine din data/mock-brand.json (anexa 25 dă doar „energic, cu atmosferă”).
    ton_fix: { umor: 0.5, seriozitate: 0.2, energie: 0.9, eleganta: 0.3, autenticitate: 0.8, controversa: 0.1 },
  },
};

export const BRANDURI: BrandFix[] = BAZA.map((b) => ({
  ...b,
  valori_fixe: FIXE[b.id]?.valori_fixe ?? null,
  public_fix: FIXE[b.id]?.public_fix ?? null,
  ton_fix: FIXE[b.id]?.ton_fix ?? null,
}));

export function brandDupaId(id: string): BrandFix | undefined {
  return BRANDURI.find((b) => b.id === id);
}
