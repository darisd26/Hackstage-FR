// Concepte de campanie PRE-GENERATE pentru demo (P4), ca ecranul 6 să nu depindă de rețea pe scenă.
// Scrise după promptul P4 (anexe/04), cu datele reale ale lui Ecou Fest (anexe/25) și ale creatorilor c04 și c32
// (anexe/26 și anexe/27). Cifrele din `de_ce_merge` vin doar din aceste date:
// - c04: 38.000 urmăritori, ER 8,2%, 70% din public are 18–24 de ani, vlogurile din culise fac 1,9× media (anexe/26 + fixture);
// - c32: 120.000 urmăritori, ER 6,8%, 72% din public are 18–24 de ani, clipul „Am fost voluntar la un festival” are
//   55.000 de vizualizări față de media de 45.000, adică 1,2× (anexe/27).
import type { ConceptCampanie } from "@/lib/types";

export const CAMPANII_CACHE: ConceptCampanie[] = [
  {
    brand_id: "brand-03",
    creator_id: "c04",
    concepte: [
      {
        titlu: "Cum se face un festival, din culise",
        format: "vlog din culise",
        hook_2_secunde: "Asta nu se vede din public: așa arată scena cu o săptămână înainte de Ecou Fest.",
        scenariu_4_cadre: [
          "Bianca merge printre cutii și cabluri pe malul Begăi, cu camera în mână, și arată scena goală.",
          "Un om din echipa Ecou Fest îi spune în două cuvinte ce are de făcut în ziua aceea; ea ridică din sprâncene, amuzată.",
          "Ea arată ce se pregătește pentru cele trei zile și spune că abonamentul early bird costă 220 de lei, față de 290.",
          "Scena se aprinde pentru prima oară, ea se întoarce spre cameră: cine vrea să fie prima dată aici, codul ECOU15 mai scade 15 lei.",
        ],
        cta: "Ia abonamentul early bird și scrie ECOU15 la plată. Primul lot nu ține mult.",
        hashtaguri: ["#EcouFest", "#culise", "#Timisoara", "#earlybird"],
        sunet: "beat electronic cald, cu bas rotund, care crește spre final",
        de_ce_merge: "Vlogurile ei din culise fac 1,9× media vizualizărilor ei, iar un festival văzut din culise e exact subiectul lor.",
      },
      {
        titlu: "Primul tău festival, fără emoții",
        format: "ghid rapid",
        hook_2_secunde: "Dacă nu ai fost niciodată la un festival, uite ce trebuie să știi în 30 de secunde.",
        scenariu_4_cadre: [
          "Bianca stă în fața camerei, într-un colț din Timișoara, și numără pe degete trei lucruri de care te temi la primul festival.",
          "Taie rapid între imagini cu bateria externă, pelerina și dopurile de urechi puse pe o masă.",
          "Spune în ce zi cântă ce fel de muzică la Ecou Fest, pe scurt: electronică pe scena mare, indie pe scena din parc.",
          "Ridică telefonul cu pagina de bilete și spune că abonamentul early bird e 220 de lei.",
        ],
        cta: "Salvează clipul pentru când îți faci bagajul și ia abonamentul early bird cu ECOU15.",
        hashtaguri: ["#EcouFest", "#primulfestival", "#ghid", "#Timisoara"],
        sunet: "beat indie lejer, cu chitară curată și bătaie de palme",
        de_ce_merge: "70% din publicul ei are 18–24 de ani, aproape de ținta brandului, iar un ghid scurt răspunde la întrebarea celor care nu au fost încă la un festival.",
      },
      {
        titlu: "Early bird sau nu: o dezbatere cu mine",
        format: "skit scurt",
        hook_2_secunde: "Eu: mă gândesc până la vară. Prețul: nu mai e 220 de lei.",
        scenariu_4_cadre: [
          "Bianca joacă două roluri la o masă: cea care amână și cea care ține socoteala banilor.",
          "Cea care amână spune că mai are timp; cealaltă arată pe telefon că primul lot se termină.",
          "Ele se privesc, cea care amână cedează și deschide pagina Ecou Fest.",
          "Ambele își dau mâna și aplaudă, ca după un meci câștigat împreună.",
        ],
        cta: "Dacă te recunoști în ea, scrie în comentarii cu cine mergi și ia abonamentul cu ECOU15.",
        hashtaguri: ["#EcouFest", "#skit", "#festival", "#abonament"],
        sunet: "beat energic de petrecere, cu sintetizator vesel",
        de_ce_merge: "Are un ER de 8,2% la 38.000 de urmăritori, deci comunitatea ei răspunde, iar o dezbatere cu comentarii deschide discuția.",
      },
    ],
    cand_sa_posteze:
      "Joi și vineri, 19:00–21:00: publicul ei, în mare parte studenți de 18–24 de ani din Timișoara, e activ seara.",
    kpi: ["vizualizări", "salvări", "folosirea codului ECOU15", "abonamente early bird vândute"],
    generat_cu_ai: true,
    din_cache: true,
  },
  {
    brand_id: "brand-03",
    creator_id: "c32",
    concepte: [
      {
        titlu: "Ecou Fest, văzut de un voluntar",
        format: "clip din culise",
        hook_2_secunde: "Ai încercat vreodată să faci loc pentru 22.000 de oameni pe același mal de râu?",
        scenariu_4_cadre: [
          "Camera urmărește un voluntar în tricou de echipă care cară o ladă cu apă spre baruri, în lumina dimineții.",
          "Un om din echipa Ecou Fest explică pe scurt cum se montează cele două scene, cu mâinile în aer.",
          "Creatorul arată apa gratuită de la toate barurile și spune că primul tău festival poate fi chiar aici.",
          "Seara, scena se aprinde; el spune că abonamentul early bird e 220 de lei și arată codul ECOU15.",
        ],
        cta: "Ia abonamentul early bird cu ECOU15 și vino să vezi scena din interior.",
        hashtaguri: ["#EcouFest", "#voluntar", "#Timisoara", "#festival"],
        sunet: "beat electronic cald, cu bas rotund, care crește spre final",
        de_ce_merge: "Clipul lui de voluntar la un festival a avut 55.000 de vizualizări, 1,2× media de 45.000.",
      },
      {
        titlu: "Top 5: de ce ți-ar plăcea primul festival aici",
        format: "top 5",
        hook_2_secunde: "Cinci motive să-ți faci primul festival la Ecou, în mai puțin de un minut.",
        scenariu_4_cadre: [
          "Pe malul Begăi, el numără pe degete primele două motive: muzică electronică și indie, pe două scene.",
          "Taie pe imagini din parc, cu oameni care stau pe iarbă și ascultă o trupă locală.",
          "Spune motivele trei și patru: prețuri mici și apă gratuită la toate barurile.",
          "Al cincilea motiv e el, în public, alături de cei care comentează sub clip; arată abonamentul early bird la 220 de lei.",
        ],
        cta: "Scrie în comentarii cu cine vii și ia abonamentul cu ECOU15.",
        hashtaguri: ["#EcouFest", "#top5", "#primulfestival", "#Timisoara"],
        sunet: "beat indie optimist, cu chitară și tobe vii",
        de_ce_merge: "Are 120.000 de urmăritori, iar 72% din public are 18–24 de ani; un clip de tip listă, ca „Top 5 concerte mici din Timișoara”, e formatul lui de bază.",
      },
      {
        titlu: "Ce iau la festival, versiunea Ecou",
        format: "listă de bagaj",
        hook_2_secunde: "Baterie externă, pelerină, dopuri de urechi. Restul e opțional, dar abonamentul nu.",
        scenariu_4_cadre: [
          "El își golește rucsacul pe pat și le aranjează pe rând, fără grabă.",
          "Pune deoparte lucrurile opționale și spune de ce le lasă acasă.",
          "Scoate din rucsac telefonul cu abonamentul și spune că early bird-ul e 220 de lei, față de 290.",
          "Închide rucsacul, îl pune pe umăr și iese pe ușă către mal, cu o grimasă de om care știe deja unde merge.",
        ],
        cta: "Salvează lista și ia abonamentul early bird înainte să se termine primul lot, cu codul ECOU15.",
        hashtaguri: ["#EcouFest", "#bagaj", "#festival", "#earlybird"],
        sunet: "beat lejer de vară, cu sintetizator cald",
        de_ce_merge: "Are un ER de 6,8%, iar publicul lui întreabă des ce să ia cu el, deci o listă de bagaj vine ca un răspuns la întrebările lui.",
      },
    ],
    cand_sa_posteze:
      "Vineri, 19:00–21:00: publicul lui, în mare parte tineri de 18–24 de ani din Timișoara, Cluj și București, e activ seara, înaintea weekendului.",
    kpi: ["vizualizări", "salvări", "folosirea codului ECOU15", "abonamente early bird vândute"],
    generat_cu_ai: true,
    din_cache: true,
  },
];
