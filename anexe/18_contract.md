# 18 · Contractul dintre motor și ecrane (forma datelor)

Scris pe 2026-12-11. E **forma exactă a răspunsurilor** pe care motorul (Andrei) le dă ecranelor (Daris). Cu ea,
Daris poate lucra de la 10:30 pe un răspuns fals, iar la 12:45 legăm tot fără surprize. Sâmbătă la 10:00 promptul
de pornire o transformă în tipuri (`lib/types.ts`) și într-un răspuns fals (`data/mock-match.json`).

**Regula 2 din `PLAN_SIMPLU`:** forma asta nu se schimbă fără să vorbim. Câmpurile noi se adaugă, nu se redenumesc.

Convenții: chei în română, fără diacritice, cu `_`. Procentele sunt numere de la 0 la 100; componentele și notele
interne sunt de la 0 la 1; notele de pe fișă sunt de la 0 la 10. Banii în euro, numere întregi. `null` = necunoscut
(niciodată 0 în loc de necunoscut).

---

## Rutele

| Ruta | Ce primește | Ce întoarce | Live sau cache |
|---|---|---|---|
| `GET /site/:id` | – | pagina HTML a site-ului fictiv al brandului | static |
| `GET /api/exemple` | – | lista exemplelor rapide (id, nume, site, produs, detalii, brief) | static |
| `POST /api/site` | `{ "url": "..." }` | `CitireSite` | live; exemplele din cache |
| `POST /api/fingerprint` | `{ "citire_site": CitireSite \| null, "detalii": "...", "produs": "...", "brief": "..." }` | `AmprentaBrand` | live; exemplele din cache |
| `POST /api/fisa` | `{ "amprenta": AmprentaBrand, "citire_site": ..., "detalii", "produs", "brief" }` | `FisaPatron` (P8, nivelul 3) | live; exemplele din cache |
| `POST /api/match` | `{ "amprenta": AmprentaBrand }` (cu corecturile omului) | `RezultatPotrivire` | **calcul local, fără AI**, sub 1 s |
| `GET /api/creator/:id?brand=:id` | – | `DetaliuCreator` | calcul local |
| `POST /api/campaign` | `{ "brand_id": "...", "creator_id": "..." }` | `ConceptCampanie` (P4) | live; perechile din demo din cache |

Fiecare răspuns care vine din AI are `"generat_cu_ai": true`, ca ecranul să pună insigna. Fiecare răspuns din cache
are `"din_cache": true` (doar pentru noi, nu se afișează).

---

## `CitireSite` (P1a)

```json
{
  "url": "https://<aplicatia>/site/brand-01",
  "pagini_citite": 1,
  "caractere": 1480,
  "ce_vinde": "Energizant fără zahăr, gust de lime, pentru studenți și tineri activi.",
  "produs": "<numele inventat de AI>",
  "pret": "ieftin",
  "public_probabil": "Studenți și tineri de 18–25 de ani din orașele mari.",
  "orase": ["Cluj", "București"],
  "valori": ["energie", "umor", "sport", "preț accesibil"],
  "ton_texte": "Jucăuș, direct, cu glume scurte.",
  "competitori_mentionati": [],
  "citate": ["Energie fără zahăr pentru sesiune, sală și seri lungi.", "6 lei, la orice benzinărie."],
  "eroare": null,
  "generat_cu_ai": true
}
```
Dacă site-ul nu se poate citi: `"eroare": "nu_se_poate_citi"`, iar ecranul cere textul lipit de om.

## `AmprentaBrand` (P1)

```json
{
  "id": "brand-01",
  "nume": "<numele inventat de AI>",
  "industrie": "băuturi",
  "produs": "<produsul inventat de AI>, energizant fără zahăr, 6 lei",
  "public_tinta": {
    "varsta": { "13-17": 0, "18-24": 80, "25-34": 20, "35-44": 0, "45+": 0 },
    "gen": { "B": 55, "F": 45 },
    "orase": ["București", "Cluj"]
  },
  "valori": ["energie", "umor", "sport", "studenție", "preț accesibil", "sănătate"],
  "ton": { "umor": 0.8, "seriozitate": 0.2, "energie": 0.9, "eleganta": 0.3, "autenticitate": 0.7, "controversa": 0.1 },
  "linii_rosii": ["alcool", "pariuri"],
  "linii_rosii_altele": [],
  "competitori": ["Fulger Drink", "Bizon Energy"],
  "platforme": ["tiktok"],
  "platforma_principala": "tiktok",
  "buget_eur": 8000,
  "obiectiv": "notorietate",
  "cati_creatori": { "min": 3, "max": 5 },
  "perioada": "februarie",
  "rezumat": "Energizant ieftin, fără zahăr, pentru studenții din București și Cluj; vrea notorietate pe TikTok, cu umor.",
  "surse": { "valori": "ambele", "ton": "site", "public_tinta": "brief", "buget_eur": "brief" },
  "presupuneri": ["Am presupus că publicul e 55% bărbați, din tonul site-ului."],
  "generat_cu_ai": true
}
```
Ecranul 3 o afișează și o lasă editabilă; la „Caută creatori” trimite amprenta corectată la `/api/match`.

## `RezultatPotrivire` (ecranul 4, cel mai important)

```json
{
  "brand_id": "brand-01",
  "creatori_analizati": 30,
  "top": [
    {
      "creator_id": "c07",
      "handle": "@tudor.glumeste",
      "nume_afisat": "Tudor Glumește",
      "initiale": "TG",
      "nisa": "comedie",
      "platforma": "tiktok",
      "urmaritori": 410000,
      "er": 7.8,
      "date_verificate": true,
      "scor": 90,
      "componente": { "A": 0.91, "V": 0.87, "P": 0.815, "I": 1.0, "B": 1.0 },
      "semafor": "verde",
      "semafor_motiv": "Niciun semn de risc.",
      "incredere": "ridicata",
      "predictie": { "vizualizari": 128000, "min": 90000, "max": 166000, "interval_procent": 30 },
      "onorariu_eur": 2000,
      "cost_pe_vizualizare_eur": 0.016,
      "cost_la_1000_eur": 15.6,
      "valori_comune": ["energie", "umor", "sport", "studenție", "preț accesibil"],
      "ce_ii_merge": { "format": "skit", "multiplicator": 2.1, "sfat": "Cere-i un skit, nu o reclamă la cameră." },
      "de_ce": "70% din publicul lui are 18–24 de ani, ținta ta e 80%; 46% e în București și Cluj. Skiturile lui fac 2,1× media. Cere-i un skit.",
      "atentie": null,
      "semne": [],
      "avertismente": []
    }
  ],
  "exclusi": [
    { "creator_id": "c12", "handle": "@...", "motiv": "linie_rosie", "text": "Postează despre pariuri: „biletul de azi, cota 3,20”.", "dovada": "biletul de azi, cota 3,20" }
  ],
  "combinatie": {
    "creatori": ["c07", "c03", "c21"],
    "total_eur": 7400,
    "vizualizari_estimate": 450000,
    "include_micro": true
  },
  "buget_mesaj": "Cu 8.000 € ajungi la ~500K vizualizări la prețul mediu al nișei."
}
```

**Valori posibile:**
- `semafor`: `"verde"` | `"galben"` | `"rosu"`; ecranul pune 🟢 🟡 🔴 + cuvântul + motivul.
- `incredere`: `"ridicata"` | `"medie"` | `"scazuta"`.
- `motiv` la excluși: `"platforma"` | `"linie_rosie"` | `"linia_lui_rosie"` | `"exclusivitate"` | `"buget"` | `"geografie"`.
- `semne` (pentru semaforul de integritate, doar cele peste 0,3, cel mai puternic primul):
  `{ "cod": "s2", "valoare": 1.0, "text": "Vizualizările sunt 2% din urmăritori (în nișă: 25%)." }`
- `avertismente`: `{ "cod": "competitor_recent", "text": "A lucrat în noiembrie cu Fulger Drink." }`;
  alte coduri: `"subiect_gri"`, `"date_incomplete"`, `"semn_puternic"`.
- La like-uri ascunse: `"er": null`, `"incredere": "medie"`, `"predictie.interval_procent": 50`, iar `atentie` =
  „Like-urile sunt ascunse; scor estimat, încredere medie. Cere-i statisticile.”

## `DetaliuCreator` (ecranul 5)

```json
{
  "creator": { "id": "c07", "handle": "@tudor.glumeste", "bio": "...", "oras": "București", "agentie": "independent",
               "platforme": { "tiktok": 410000, "instagram": 95000, "youtube": null },
               "conturi_conectate": { "tiktok": true, "instagram": false } },
  "potrivire": { "...": "același obiect ca în top" },
  "radar": {
    "axe": ["umor", "seriozitate", "energie", "eleganta", "autenticitate", "controversa"],
    "brand": [0.8, 0.2, 0.9, 0.3, 0.7, 0.1],
    "creator": [0.9, 0.15, 0.85, 0.2, 0.8, 0.15]
  },
  "audienta": {
    "varsta": { "creator": { "13-17": 8, "18-24": 70, "25-34": 17, "35-44": 4, "45+": 1 }, "tinta": { "...": 0 } },
    "gen": { "creator": { "B": 58, "F": 42 }, "tinta": { "B": 55, "F": 45 } },
    "orase": [{ "oras": "București", "procent": 34, "in_tinta": true }],
    "motivatori": { "distractie": 40, "apartenenta": 25, "economie": 15, "statut": 10, "curiozitate": 7, "siguranta": 3 }
  },
  "fisa": [
    { "categorie": 1, "nume": "Reach real", "nota": 10, "motiv": "Vizualizările sunt 39% din urmăritori; în nișă, 25%." },
    { "categorie": 5, "nume": "Credibilitate la reclame", "nota": 8.5, "motiv": "Reclamele lui merg cât clipurile obișnuite." }
  ],
  "integritate": {
    "S": 0, "semne": [],
    "urmaritori_lunari": [320000, 331000, 342000, 351000, 360000, 368000, 377000, 385000, 392000, 398000, 404000, 410000]
  },
  "ce_ii_merge": [
    { "format": "skit", "clipuri": 4, "multiplicator": 2.1 },
    { "format": "vlog", "clipuri": 3, "multiplicator": 1.0 }
  ],
  "campanii": [{ "brand": "Răcoare Cola", "data": "2026-05", "vizualizari": 168000, "fata_de_media_lui": 1.05, "la_timp": true }],
  "clipuri": [{ "id": "c07v1", "data": "2026-12-02", "format": "skit", "vizualizari": 310000, "performanta": 1.9,
                "sponsorizat": null, "descriere": "...", "hook": { "tip": "umor", "nota": 4 } }]
}
```
Radarul de mai sus dă diferența medie 0,08 de la exemplul din `03`.

## `FisaPatron` (P8, ecranul 3, nivelul 3)

```json
{
  "categorii": [
    { "cheie": "produsul", "nume": "Produsul", "nota": 9, "motiv": "Se înțelege imediat ce e și cât costă.", "sursa": "site", "sfat": null },
    { "cheie": "pregatire_campanie", "nume": "Pregătirea pentru campanie", "nota": 5, "motiv": "Nu are cod de reducere.", "sursa": "site",
      "sfat": "Pune un cod de reducere, ca să poți măsura vânzările din campanie." },
    { "cheie": "afirmatii_riscante", "nume": "Afirmații de verificat", "nota": 7, "motiv": "O afirmație trebuie să poată fi dovedită.", "sursa": "site",
      "afirmatii": [{ "citat": "cel mai sănătos energizant din România", "de_ce": "Promisiune de sănătate care trebuie dovedită." }] }
  ],
  "rezumat_pentru_patron": "...",
  "generat_cu_ai": true
}
```
Afirmațiile se afișează doar dacă citatul apare exact în textul site-ului sau al brief-ului (verifică codul).

## `ConceptCampanie` (P4, ecranul 6)

```json
{
  "brand_id": "brand-01",
  "creator_id": "c07",
  "concepte": [
    { "titlu": "Sesiunea la 3 dimineața", "format": "skit", "hook_2_secunde": "...",
      "scenariu_4_cadre": ["...", "...", "...", "..."], "cta": "...", "hashtaguri": ["#sesiune"],
      "sunet": "beat trap energic", "de_ce_merge": "Skiturile lui fac 2,1× media." }
  ],
  "cand_sa_posteze": "Marți și joi, 19:00–21:00: publicul lui e activ seara.",
  "kpi": ["vizualizări", "salvări", "folosirea codului de reducere"],
  "generat_cu_ai": true
}
```
