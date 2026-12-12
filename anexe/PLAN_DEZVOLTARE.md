# AMPRENTA · Planul de dezvoltare (doar produsul și tehnica)

Scris vineri 11.12, seara. Aici e **numai** ce construim și cum funcționează: produsul, fluxul, arhitectura,
datele, AI-ul, formula, ecranele, ce integrăm, cum pornim și în ce ordine construim. Logistica (check-in, drum,
mâncare) e în `PLAN_FINAL.md`.

Detaliile de referință, dacă vreți să intrați mai adânc:
- formula: `pregatire/03_scor.md`;
- datele: `02_date.md`;
- prompturile: `04_prompturi.md`;
- contractul JSON: `18_contract.md`;
- designul: `09_design.md` și `brand/`.

---

## 1. Produsul, într-un paragraf

Un patron (sau omul de marketing al unei firme) **lipește linkul site-ului**, scrie ce produs vrea să promoveze și
ce vrea de la campanie, **în cuvintele lui**. AMPRENTA:
1. citește site-ul;
2. face **amprenta brandului** (publicul, valorile, tonul, liniile roșii, bugetul);
3. o compară cu **amprentele a 30 de creatori**;
4. întoarce **top 5**, fiecare cu:
   - scor din 100 și **de ce** (cu cifre);
   - **semafor de risc cu dovadă**;
   - **câte vizualizări aduce și cât costă una**;
   - **ce clip să-i ceară**, pentru că știm ce format îi merge creatorului.

La final generează **3 concepte de clip** gata de filmat. Invers (bonus): pentru artistul unei agenții, ce
branduri să sune.

**Principiul care ține tot produsul:** **AI-ul înțelege, formula decide, codul explică.**
- AI-ul transformă texte (site, brief, clipuri) în date structurate.
- Scorul îl calculează o **formulă transparentă**, în cod.
- „De ce”-ul îl scrie **codul, după un șablon**, din cifrele formulei.

Deci AI-ul **nu inventează niciun număr**, iar fiecare scor poate fi explicat. Asta e argumentul nostru împotriva
„cutiei negre” și diferența față de Modash / HypeAuditor.

---

## 2. Fluxul complet, pas cu pas (ce se întâmplă în spate)

```
[Patron] ──link + produs + brief──► (1) CITIRE SITE ──► (2) AMPRENTA BRANDULUI ──► (3) POTRIVIRE ──► (4) TOP 5
                                        P1a (AI)            P1 (AI)                  formula (cod)       + de ce (cod)
                                                            P8 fișa patronului (AI, nivel 3)              │
                                                                                                         ▼
                              (0) DATELE CREATORILOR, pregătite o singură dată dimineața          (5) DETALIU CREATOR (cod)
                                  generator de cifre (cod) + P0 texte (AI) + P7 amprente (AI)     (6) CONCEPT CAMPANIE P4 (AI)
```

### (0) Datele creatorilor: o singură dată, sâmbătă dimineață, salvate în JSON
1. **P0a (AI):** lista celor 30 de creatori inventați: nume, handle fără diacritice, nișă, mărime, caz special.
   Sunt 6 nișe × 5 creatori: comedie, fitness, fashion, gaming, muzică/festival, food.
2. **Generatorul de cifre (cod, sămânță fixă):**
   - urmăritorii și curba pe 12 luni;
   - audiența (vârstă, gen, orașe);
   - ER-ul și vizualizările medii;
   - onorariile pe format;
   - **10 clipuri pe creator** (dată, format, sponsorizat sau nu, toate cifrele);
   - campaniile anterioare.

   Cifrele le face codul pentru că modelele greșesc la aritmetică. Așa capcanele ies exact cum le vrem, iar
   exemplul dă 90 garantat.
3. **P0 (AI):** doar textele peste schelet: bio, descrierile și transcrierile clipurilor, 3–5 comentarii pe clip.
   Câte 3 creatori pe cerere, 10 cereri în paralel.
4. **P0b (AI):** cele 8 branduri fictive, cu textul site-ului fiecăruia (servit de noi la `/site/<id>`).
5. **P7 (AI):** câte o cerere pe creator, 30 în paralel. Citește bio-ul și cele 10 clipuri (fără cifre) și scoate:
   - **amprenta creatorului:** 5–8 valori din lista fixă de 30, tonul pe 6 axe, teme, rezumat;
   - **etichete pe fiecare clip:** temă, tip de hook + nota, cum e integrat produsul la cele sponsorizate,
     procentele de comentarii (pozitive, negative, întrebări despre produs, generice), subiecte sensibile cu
     **citat**;
   - **ce îl mișcă pe public:** statut, economie, distracție, siguranță, apartenență, curiozitate.
6. **Codul după P7** calculează:
   - **performanța fiecărui clip** (÷ mediana contului);
   - **„ce îi merge”** (grupat pe format și hook, de exemplu „skiturile 2,1× media”);
   - **credibilitatea la reclame**;
   - **cele 6 semne de urmăritori neautentici** și indicele S;
   - **notele 0–10** pe cele 13 categorii ale fișei.
7. **Testele generatorului** trebuie să treacă (lista la partea 6). Dacă pică, reparăm rețeta, nu regenerăm la
   noroc.

**În demo nu rulăm nimic live pe creatori.** Totul e în `data/*.json`.

### (1) Citirea site-ului: live, `POST /api/site` → `CitireSite`
- Serverul descarcă pagina (și cel mult 3 pagini legate), scoate textul din HTML și păstrează ~6.000 de caractere.
- **P1a** întoarce: ce vinde, prețul (ieftin / mediu / premium), publicul probabil, orașele, valorile, tonul
  textelor, competitorii și **2–3 citate din site** ca dovadă.
- Site-urile din demo sunt **ale noastre** (`/site/<id>`, pentru brandurile generate de AI), deci citirea e reală, dar fără mărci reale.
  Domeniile `.example` nu se deschid.
- Dacă site-ul nu se poate citi, ecranul cere textul lipit de om.

### (2) Amprenta brandului: live, `POST /api/fingerprint` → `AmprentaBrand`
- **P1** primește brief-ul + rezultatul P1a. **Brief-ul are prioritate** când se contrazic.
- Întoarce:
  - publicul țintă (procente pe vârstă și gen, orașe);
  - 5–8 valori din lista fixă;
  - tonul pe aceleași 6 axe ca la creatori;
  - liniile roșii din lista fixă de subiecte;
  - competitorii, platformele, bugetul, obiectivul, câți creatori vrea.
- Pe lângă ele: **sursa fiecărei trăsături** („din site” / „din brief”) și lista **„presupuneri”**, adică ce a dedus
  AI-ul. Asta arată transparență.
- Ecranul 3 o afișează **editabilă**. Omul corectează, apoi apasă „Caută creatori”.
- **P8 (nivelul 3, `POST /api/fisa`):** fișa patronului pe 11 categorii (produsul, cât de ușor se arată într-un
  clip, publicul, ce îl mișcă, tonul, liniile roșii, obiectivul, bugetul, pregătirea pentru campanie, povestea,
  afirmațiile riscante). Fiecare are notă, motiv, sursă și sfat.
  - Exemplu de sfat: „Pune un cod de reducere, ca să poți măsura vânzările.”
  - Afirmațiile riscante apar doar dacă citatul chiar există în text (verifică codul).

### (3) Potrivirea: `POST /api/match` → `RezultatPotrivire`, **fără AI, sub o secundă**
Pentru fiecare dintre cei 30 de creatori, codul rulează formula (partea 5):
1. **filtrele dure** → exclus, cu motivul și dovada;
2. **cele 5 componente** → scorul;
3. **semaforul de risc** → multiplicatorul;
4. **predicția** (vizualizări cu interval, cost pe vizualizare);
5. **„ce îi merge”**;
6. **„de ce”-ul** din șablon;
7. **gradul de încredere**.

La final: sortare, top 5, exclușii cu motiv, **combinația recomandată în buget** și mesajul despre buget.

### (4) Top 5: ecranul principal
Pe fiecare card:
- scorul și barele A / V / P / I / B;
- semaforul cu motiv;
- vizualizările estimate (interval) și costul pe vizualizare;
- valorile comune, pe nume;
- „ce îi merge” și „de ce”-ul;
- avertismentele.

### (5) Detaliul creatorului: `GET /api/creator/:id?brand=:id`, calcul local
- radarul brand vs. creator pe cele 6 axe de ton;
- audiența creatorului comparată cu ținta;
- ce îl mișcă pe public;
- fișa pe 13 categorii;
- integritatea: semnele cu cifre și graficul lunar de urmăritori;
- „ce îi merge”, campaniile anterioare și clipurile.

### (6) Conceptul de campanie: `POST /api/campaign` → `ConceptCampanie` (P4, live; perechile din demo din cache)
- **3 concepte de clip**, fiecare cu: titlu, format (cel care îi merge creatorului), hook-ul din primele 2 secunde,
  scenariul în 4 cadre, CTA, hashtaguri, sunet descris generic și „de ce merge”.
- Pe lângă concepte: **când să posteze** și **ce KPI** să urmărească.
- Respectă tonul creatorului și liniile roșii ale brandului. Marcat „Generat cu AI”.

---

## 3. Arhitectura

### Stack (propunerea; decizia D2)
| Ce | Ce folosim | De ce |
|---|---|---|
| Aplicația | **Next.js (App Router) + TypeScript** | pagini + rute API în același proiect, un singur deploy |
| Găzduirea | **VPS**, cu PostgreSQL, worker și SSE (decizia din 12.12) | link public din prima oră |
| Datele | **fișiere JSON** în `data/`, **fără bază de date** | 30 de creatori încap în memorie; zero configurare |
| AI | **API-ul Anthropic** (o cheie, în `.env.local` și în `.env` pe VPS), **răspunsuri JSON cu schemă** (structured outputs) | fără „te rog JSON”; validare automată |
| Modelele | un model **rapid** pentru live (P1a, P1, P8, P4), unul **mai bun** pentru generarea datelor (P0, P7). Le alegem la 10:00 din lista curentă. | viteză în demo, calitate la date |
| Validarea | **Zod** (sau similar) pe fiecare răspuns AI și pe contract | un JSON greșit nu ajunge pe ecran; o reîncercare automată |
| Citirea site-ului | `fetch` pe server + extragerea textului din HTML (de exemplu cheerio) | simplu, fără browser headless |
| Grafice | **SVG desenat de noi** pentru amprente și radar; barele sunt `div`-uri | control total pe design; fără o bibliotecă grea |
| Teste | **Vitest** pe motor (formula, filtrele, generatorul) | testul „exemplul dă 90” ne păzește formula |
| Stilul | CSS cu tokenurile din brand book (culori, Unbounded pentru titluri, DM Mono pentru cifre) | lumea „scenei întunecate”, lime doar pe potrivire |

**Ce NU integrăm (hotărât):**
- **embeddings:** Anthropic nu are, iar valorile vin din lista fixă;
- **Jev / TypeSafe:** cont, cheie și limba română neverificate;
- **bază de date, autentificare, conturi de utilizator;**
- **scraping** pe TikTok sau Instagram;
- **date sau mărci reale;**
- **generare video în aplicație.**

### Structura repo-ului și cine e stăpânul fiecărei zone
```
amprenta/
├─ docs/                      texte pregătite (contract, formula, date, prompturi): referința pentru Claude
├─ CLAUDE.md  .claude/        regulile pentru Claude, agenții, skill-ul de brand           [Andrei]
├─ lib/
│  ├─ types.ts                CONTRACTUL (tipurile din 18_contract.md), înghețat după 10:30 [Andrei, comun]
│  ├─ data/generate.ts        generatorul de cifre, sămânță fixă                           [Andrei]
│  ├─ engine/                 filters.ts · score.ts · signals.ts (s1–s6) · predict.ts ·    [Andrei]
│  │                          budget.ts · explain.ts (de ce din șablon) · *.test.ts
│  └─ ai/                     client.ts · prompts.ts (P0–P8) · schemas.ts · fingerprint.ts · [Andrei]
│                             site.ts · fisa.ts · campaign.ts
├─ data/                      creators.json · brands.json · campaigns.json ·              [Andrei]
│                             creator-fingerprints.json · mock-match.json · cache/
├─ app/
│  ├─ api/                    site · fingerprint · fisa · match · creator/[id] · campaign · exemple [Andrei]
│  ├─ site/[id]/              site-urile fictive ale brandurilor                          [Andrei]
│  ├─ page.tsx  brief/  amprenta/  shortlist/  creator/[id]/  campanie/  pitch/           [Daris]
│  ├─ layout.tsx  globals.css tokenurile de brand                                          [comun → Andrei]
└─ components/                ui/ (Button, Card, Badge, ScoreBar, RiskLight) · brief/ ·    [Daris]
                              fingerprint/ (Overlap.tsx = semnătura) · shortlist/ · creator/ · campaign/
```
**Reguli:**
- Fiecare fișier are un singur stăpân.
- `lib/types.ts`, `package.json`, `layout.tsx` și `globals.css` se schimbă doar prin Andrei, după ce vorbim.
- Pachetele npm se instalează **toate la 10:00**.
- Lucrăm pe ramuri (`andrei/...`, `daris/...`), cu PR-uri mici; merge în `main` cel puțin o dată pe oră.

### Cache-ul și cheia API
- **Brandurile generate de AI** care ies bine își salvează **toate răspunsurile** (citirea, amprenta, fișa și
  conceptele), pentru „Reluare”. Pe scenă merg instant, chiar și fără internet sau fără API.
- O cerere nouă (un brief scris de mână) merge **live**.
- Dacă AI-ul durează peste 15 s sau dă eroare, ecranul spune „AI-ul nu răspunde acum, uite exemplul”.
- **Protecția cheii:**
  - limită de cheltuială în Console;
  - limită de cereri pe IP la rutele cu AI;
  - pe linkul public, cererile noi merg doar cu un cod scurt dat de noi.

  Cheia stă doar în `.env.local` (în `.gitignore` din primul commit) și în `.env` pe VPS.
- **Temperatura:** mică la P1a, P1, P7 și P8 (rezultate stabile), mai mare la P4 (creativitate).

---

## 4. Datele

### Creatorul (câmpurile principale)
- **Identitate și conturi:** id, handle, nume afișat, inițiale (avatar), nișa principală și secundare, bio,
  orașul, agenția, urmăritorii pe TikTok / Instagram / YouTube, conturile „conectate” (insigna „Date verificate”).
- **Audiența și cifrele:** vârstă (13–17 / 18–24 / 25–34 / 35–44 / 45+), gen, orașe; ER (interacțiuni ÷
  vizualizări), vizualizările medii, urmăritorii lunari pe 12 luni.
- **Bani și conflicte:** onorariile pe format (clip TikTok, reel, story), exclusivitățile active, liniile lui roșii
  („nu fac reclame la alcool”).
- **Ultimele 10 clipuri:** dată, platformă, format, sponsorizat (și de cine), vizualizări, like-uri, comentarii,
  salvări, distribuiri, descriere, hashtaguri, transcriere scurtă, 3–5 comentarii.
  **Cifrele ascunse sunt `null`, niciodată 0.**
- **Campaniile anterioare:** brand, dată, vizualizări, „față de media lui”, livrată la timp.
- **Din P7:** valori, ton (6 axe), teme, subiecte sensibile cu citat, ce îl mișcă pe public, etichetele clipurilor.

### Brandul
- **Firma:** nume, industrie, site (`/site/<id>`), despre firmă, produsul.
- **Ce vrea:** brief-ul, publicul țintă, valorile, tonul, liniile roșii, competitorii, platformele, bugetul,
  obiectivul, câți creatori, perioada.

Fiecare trăsătură are și sursa ei.

### Cât generăm
- 30 de creatori: de la micro (20K) la foarte mari (1M+).
- 8 branduri cu site: energizant, bancă pentru tineri, festival, food delivery, haine, telefon, aplicație de
  studiu, cosmetice.
- ~60 de campanii anterioare.
- 20 de branduri inventate pentru clipurile sponsorizate (Răcoare Cola, Fulger Drink = competitorul, Bizon
  Energy…).
- Încă 12 branduri „ușoare”, doar pentru modul agenție.

### Capcanele (puse intenționat, ca juriul să vadă că sistemul „gândește”)
| Capcana | Ce se vede |
|---|---|
| **Urmăritori cumpărați:** 480K → 680K într-o lună fără clip viral; 13K vizualizări; 75% comentarii generice | 🔴, cu semnele scrise cu cifre; S ≈ 0,76, I ≈ 0,55 |
| **Postări despre pariuri** | exclus pentru brandul generat (codul pune pariurile pe liniile lui roșii), cu citatul ca dovadă |
| **Competitor recent** (Fulger Drink acum o lună) | 🟡 „a lucrat în noiembrie cu Fulger Drink” |
| **Micro-creator perfect** (20–40K, ER 11%, public 75% 18–24) | ajunge în top 3, cu cel mai mic cost pe vizualizare |
| **Creator mare cu reclame slabe** (sponsorizatele fac 0,4× din clipurile lui normale) | credibilitate mică, apare în „de ce” |
| **Like-uri ascunse** pe Instagram | „necunoscut”, încredere medie, interval ±50%, semafor cel mult 🟡 |

### Exemplul de referință
Creatorul de test c07 × brandul de test = **90** (pereche fixă, doar în teste):
- **creatorul:** TikTok 410K, ER 7,8%, 160K vizualizări medii, public 70% 18–24, 46% în București + Cluj,
  2.000 € pe clip, skiturile 2,1× media;
- **brandul:** țintă 80% 18–24, 55% bărbați, București + Cluj, buget 8.000 €.

---

## 5. Formula de potrivire (inima produsului)

### Pasul 1 · Filtrele dure (creatorul e exclus, cu motiv și dovadă)
1. nu e activ pe platforma cerută;
2. are un **subiect sensibil** din liniile roșii ale brandului (din P7, cu citat);
3. are **exclusivitate activă** în industria brandului;
4. **liniile lui roșii** includ produsul brandului;
5. onorariul depășește **tot bugetul**;
6. sub 20% din public e în orașele țintă.

**Nu excludem, dar avertizăm 🟡:** competitor în ultimele 3 luni.

### Pasul 2 · Cele 5 componente (fiecare între 0 și 1)
| | Pondere | Cum se calculează |
|---|---:|---|
| **A · Audiența** | 30% | Suprapunerea histogramelor: pe fiecare categorie, minimul dintre brand și creator. A = 0,5·vârstă + 0,2·gen + 0,3·geografie (procentul din orașele țintă ÷ 50%, plafonat la 1). |
| **V · Valori și ton** | 25% | 0,6·(valorile comune ÷ valorile brandului) + 0,4·(1 − diferența medie pe cele 6 axe de ton) |
| **P · Performanța** | 20% | 0,5·implicarea (ER ÷ 2×mediana nișei) + 0,3·istoricul campaniilor + 0,2·credibilitatea la reclame |
| **I · Integritatea** | 15% | 1 − 0,6·S − 0,4·G. S = indicele semnelor de urmăritori neautentici; G = subiecte „gri” (0 / 0,5 / 1). |
| **B · Bugetul** | 10% | onorariul sub 30% din buget → 1; între 30% și 100% scade liniar până la 0,3 |

**Scor = 100 × (0,30·A + 0,25·V + 0,20·P + 0,15·I + 0,10·B) × multiplicatorul de risc**

Ponderile oglindesc grila juriului (Impact 30% = audiența reală). Bonus: un slider ca brandul să le schimbe.

### Semaforul (multiplicatorul de risc)
- 🟢 I ≥ 0,8 și niciun avertisment → × 1,0
- 🟡 0,6 ≤ I < 0,8, sau un avertisment (competitor, subiect gri, date incomplete), sau un singur semn foarte
  puternic (≥ 0,8) → × 0,9
- 🔴 I < 0,6 → × 0,7, cu avertisment mare pe card

### Cele 6 semne de urmăritori neautentici (din ele iese S)
Nu inventăm un „procent de urmăritori falși”, pentru că lista urmăritorilor nu o dă niciun API oficial. Calculăm
semne din cifre, fiecare între 0 și 1:

| Semn | Ce măsoară | Pondere |
|---|---|---:|
| s1 · salt fără motiv | creștere lunară mare într-o lună fără clip viral | 0,25 |
| s2 · nu se uită nimeni | vizualizări ÷ urmăritori, față de reperul nișei | 0,25 |
| s3 · implicare prea mică | ER-ul față de mediana nișei | 0,10 |
| s4 · like-uri fără interes | (salvări + distribuiri) ÷ like-uri | 0,10 |
| s5 · comentarii goale | procentul de comentarii generice (din etichetele P7) | 0,20 |
| s6 · scăderi bruște | cea mai mare scădere lunară | 0,10 |

- Pe card scriem **semnele cu cifre**, niciodată „are urmăritori falși”. De exemplu: „+200K în octombrie, fără clip
  viral · vizualizările sunt 2% din urmăritori (în nișă: 25%)”.
- **Când lipsesc date**, semnele care nu se pot calcula se scot și ponderile se reîmpart. Sub 3 semne, S e
  „necunoscut” (0,15 prudent, încredere scăzută).

### Reperele pe nișă (fixe, scrise de noi; valori de lucru pentru demo)
| Nișa | ER median | vizualizări ÷ urmăritori | (salvări + distribuiri) ÷ like-uri | € la 1.000 de vizualizări |
|---|---:|---:|---:|---:|
| comedie | 5% | 25% | 15% | 16 |
| fitness | 4% | 20% | 25% | 18 |
| fashion | 3,5% | 15% | 20% | 20 |
| gaming | 4,5% | 20% | 10% | 13 |
| muzică / festival | 4% | 30% | 12% | 15 |
| food | 5% | 25% | 30% | 17 |

### Pasul 3 · Predicția
- **Vizualizările estimate:**
  - formula: vizualizările medii × 0,8 (sponsorizatul are mai puțin reach) × factorul de istoric (0,8–1,2);
  - interval: **±30%** (±50% dacă cifrele sunt ascunse).
- **Costul pe vizualizare** = onorariul ÷ vizualizările estimate.
- **Combinația în buget:**
  - sortăm după (scor × vizualizări) ÷ cost și adăugăm creatori până se umple bugetul sau ajungem la câți vrea
    brandul (3–5);
  - includem cel puțin un micro-creator cu scor peste 80;
  - la obiectivul „vânzări” contează și credibilitatea la reclame.

### Pasul 4 · „De ce”-ul (din șablon, fără AI)
1. **Componenta cea mai puternică**, cu cifrele ei. De exemplu: „70% din publicul lui are 18–24 de ani, ținta ta e
   80%; 46% e în București și Cluj.”
2. **Ce îi merge**, dacă un format are cel puțin 2 clipuri și cel puțin 1,3× media: „Skiturile lui fac 2,1× media.
   Cere-i un skit.”
3. **Atenție**, dacă există: competitorul, semnul cel mai puternic, cifrele ascunse.

**Gradul de încredere:** câte categorii de date are creatorul (toate → ridicat, 4–5 → mediu, ≤ 3 → scăzut).

---

## 6. Testele care ne păzesc produsul

`npm run verify` = verificarea tipurilor + testele + build-ul. Claude nu spune „gata” până nu trece.

| Testul | Ce trebuie să iasă |
|---|---|
| **Exemplul de referință** (intrări fixe, fără AI) | c07 × brandul de test = **90 ± 1** |
| Urmăritorii cumpărați | S = 0,76 ± 0,05, semafor 🔴 |
| Pariurile | exclus pentru brandul generat, cu dovada |
| Competitorul | 🟡 cu avertismentul scris |
| Micro-creatorul | în top 3 pentru brandul generat |
| Reclamele slabe | credibilitatea sub 0,4 |
| Like-urile ascunse | încredere medie, interval ±50%, `er: null` |
| Generatorul | media celor 10 clipuri = vizualizările medii (la 1%); procentele de audiență însumează 100 |
| Fiecare filtru | un test propriu; exclușii au motivul scris |
| Combinația | nu depășește bugetul |
| Răspunsurile AI | trec validarea schemei; valorile sunt doar din lista fixă |

---

## 7. Ecranele

**Regulile de design:**
- „Precis, calm, de scenă”: fundal închis, **lime doar pe potrivire**, violet pentru brand, semaforul doar pentru
  risc.
- O idee pe ecran, cifrele în mono, **un singur buton lime pe ecran**.
- Gândit pentru 1440×900 și verificat la zoom de 125–150% (proiector).
- Toate stările se desenează: încărcare, gol, eroare, AI lent.

| # | Ecranul | Ce are | Nivel |
|---|---|---|---|
| 1 | **Start** | logo, fraza, „Sunt brand: caut creatori” / „Sunt agenție: caut branduri” | 1 |
| 2 | **Firma și brief-ul** | site + „Citește”, produsul, despre firmă, brief liber; butonul **„Generează un brand”** (AI-ul inventează un brand la întâmplare) care completează tot | 1 |
| 3 | **Amprenta brandului** | ce a înțeles AI-ul, editabil, cu sursa fiecărei trăsături și „Am presupus că…”; **pașii AI-ului se bifează** în timp ce lucrează (fără spinner); fișa patronului (P8) | 1 (fișa: 3) |
| 4 | **Top 5** (cel mai important) | 5 carduri: scorul care numără 0 → 90, barele care se umplu pe rând, semaforul cu motiv, vizualizări + cost, valorile comune, „ce îi merge”, „de ce”; exclușii pliați cu motiv; combinația în buget jos | 1 (cost, „ce îi merge”: 2) |
| 5 | **Detaliul creatorului** | radar brand vs. creator, audiența vs. ținta, ce îl mișcă pe public, integritatea cu semne și graficul lunar, „ce îi merge”, campaniile | 2 (radar: 3) |
| 6 | **Conceptul de campanie** | 3 clipuri (hook, 4 cadre, CTA, hashtaguri, sunet), când să posteze, KPI; „Generat cu AI” | 1 |
| 7 | Mesajul de outreach (P5) | mesajul către creator | 4 |
| 8 | **Modul agenție** | artistul → branduri potrivite → pitch generat către brand (P6) | 4 |
| – | **`/pitch`** | 5 slide-uri ca pagini ale aplicației, cu săgeți | după 20:00 |

**Semnătura vizuală (wow B, nivelul 3):**
- cele două amprente, a brandului (violet) și a creatorului (hârtie), sunt desenate în SVG **din datele lor**;
- se apropie, iar **zona comună se aprinde lime**;
- amprenta brandului trece fără tăietură de pe ecranul 3 pe ecranul 4.

Ideea produsului într-o imagine: „potrivirea e zona comună”.

**Pe fiecare ecran:** insigna „Date fictive”. Pe tot ce scrie AI-ul: insigna „Generat cu AI”.

---

## 8. Cum începem (sâmbătă, 10:00–10:30)

### Pasul 1 · Andrei pregătește repo-ul (5 minute)
Copiază în repo-ul gol textele pregătite (nu sunt cod):
- `docs/`: `18_contract.md`, `03_scor.md`, `02_date.md`, `04_prompturi.md`;
- `CLAUDE.md`, `.claude/agents/` (implementer, reviewer, ui-reviewer), `.claude/skills/brand/`,
  `.claude/settings.json` (din `08` și `10`);
- logo-urile.

### Pasul 2 · Promptul de pornire (`19_prompt_pornire.md`), în plan mode
Claude citește cele 4 documente, face planul, îl aprobăm, apoi construiește **în ordinea asta**:
1. proiectul gol, cu **toate pachetele** zilei;
2. **`lib/types.ts`** exact după contract + **`data/mock-match.json`**: un răspuns fals complet pentru un brand de probă
   (c07 pe locul 1 cu 90, un 🔴, un 🟡, un exclus cu motiv, combinația). **Pe el lucrează Daris de la 10:30;**
3. **`lib/engine/score.ts`** cu formula + testul „exemplul dă 90”;
4. pagina **`/site/[id]`** cu site-ul fictiv al brandului generat;
5. tokenurile de brand + insignele „Generat cu AI” și „Date fictive”;
6. **`npm run verify`**;
7. README cu „AI folosit”, bibliotecile, „Toate datele sunt fictive” și „ideea, schițele, brand book-ul și
   prompturile au fost pregătite înainte, ca cercetare; tot codul e scris la eveniment”;
8. **deploy pe VPS**, cu cheia în `.env` și limita de cereri pe IP;
9. commit și push.

### Pasul 3 · Daris, în paralel
Clonează și deschide brand book-ul și schițele. Face structura paginilor și componentele de bază (F0). Pornește pe
mock imediat ce apare.

### Pasul 4 · 10:30, verificăm împreună
- [ ] deploy-ul se deschide de pe telefon;
- [ ] `verify` trece;
- [ ] testul dă 90;
- [ ] cheia nu e în repo.

**Din acest moment contractul e înghețat.**

---

## 9. Ordinea de construcție (fișele de lucru)

**Motorul (Andrei):**
| Fișa | Ce |
|---|---|
| **M0** | contractul + scheletul + mock + deploy (promptul de pornire) |
| **M1** | generatorul de cifre (rețeta din `02`) + testele lui, apoi P0a, P0 și P0b → `creators.json`, `brands.json`, `campaigns.json` |
| **M4** | P7 pe toți cei 30 → `creator-fingerprints.json`; codul de după P7 (ce îi merge, credibilitatea, s1–s6, notele) |
| **M2** | formula completă + filtrele + testele pe capcane |
| **M3** | predicția + combinația în buget |
| **M5** | rutele API (`site`, `fingerprint`, `match`, `creator`, `campaign`, `exemple`) + cache-ul exemplelor + reîncercarea la JSON invalid |
| **M6** | „de ce”-ul din șablon (`explain.ts`) + P4 (conceptul) |
| M7 (nivelul 3) | P8, fișa patronului (`/api/fisa`) |
| M8 (nivelul 4) | modul agenție: aceeași formulă în sens invers + 12 branduri ușoare + P6 |

**Fața (Daris):**
| Fișa | Ce |
|---|---|
| **F0** | tokenurile + Button (un singur primar lime), Card, Badge, ScoreBar, RiskLight |
| **F1** | ecranele 1 și 2 (start + brief cu „Generează un brand”) |
| **F3** | ecranul 4, top 5 (cel mai important) |
| **F2** | ecranul 3, amprenta editabilă + pașii AI-ului |
| **F6** | ecranul 6, conceptul de campanie |
| **F5** | ecranul 5, detaliul creatorului |
| F4 (nivelul 3) | semnătura: amprentele care se suprapun (`Overlap.tsx`) + radarul |
| F7 | `/pitch`, cele 5 slide-uri |

**Ordinea în paralel:**
1. M0
2. M1 ∥ F0
3. M4 ∥ M2 ∥ F1 ∥ F3 (pe mock)
4. M3 ∥ M5 ∥ F2
5. **integrarea la 12:45**
6. M6 ∥ F6 ∥ F5
7. M7 ∥ F4
8. M8 ∥ F7

**Cum lucrăm cu Claude:**
- Fiecare în sesiunea lui, în plan mode. Îi dăm fișa (fișierele permise, ce citește, criteriile de acceptare,
  ce nu face).
- Când are două bucăți independente, îi spunem să pornească 2–4 subagenți în paralel, pe fișiere care nu se
  suprapun.
- Înainte de „gata”: `npm run verify`. La 12:45 și la 18:00: `/code-review`.

### Nivelurile (un nivel începe doar când cel de dinainte merge cap-coadă pe deploy)
| Nivel | Ce intră | Gata la |
|---|---|---|
| **1 · Nu se taie** | site fictiv → citire → amprentă → top 5 cu scor, „de ce”, semafor cu dovadă, excluși pliați, un concept de campanie; „Reluare” pe brandurile generate | **15:00** |
| **2 · Diferențiatorul** | „ce îi merge” pe clipuri, costul pe vizualizare, capcanele (reclame slabe, like-uri ascunse → încredere), detaliul creatorului cu semnele de integritate | **18:00** |
| **3 · Wow** | amprentele care se suprapun, radarul, combinația în buget, fișa patronului (P8) | **20:00** |
| **4 · Doar dacă merge tot** | modul agenție, P5 (outreach), endpoint pentru agenți AI, P3 ca lustruire | 21:30 |

---

## 10. Ce spunem despre viitor (în pitch, nu construim)

Lucruri din viziunea lui Andrei (`12`) care nu intră în MVP, dar care arată unde poate merge produsul:
- **Conturi conectate** prin API-urile oficiale (TikTok cu login-ul creatorului, Meta, YouTube) → insigna „Date
  verificate” + al 7-lea semn de integritate (publicul din țări fără legătură cu creatorul).
- **Contul de brand cu profil salvat:** firma adaugă doar un produs nou și primește alt top.
- **Colaborarea din aplicație:** contractul, scripturile cerute creatorului, urmărirea clipurilor din campanie și
  a reach-ului.
- **Bucla de învățare:** rezultatele campaniilor făcute prin platformă antrenează ponderile. Fiecare campanie face
  predicția mai bună.
- **Clipperi și UGC:** pe lângă creatorii aleși, campanii deschise pentru mulți creatori mici, plătiți la mia de
  vizualizări (ca FARMOS), plus concepte UGC generate pentru piesele artiștilor (legătura cu jackpotul).
- **Modul agenție complet** pentru roster-ul unui label.
- **Modelul de business:** abonament pentru branduri și agenții (99–499 €/lună); plata la mia de vizualizări
  pentru creatorii mici.

---

## 11. Ce trebuie hotărât înainte de 10:00 (partea tehnică)

| # | Decizia | Recomandarea |
|---|---|---|
| D1 | Cine face motorul, cine face ecranele | Andrei: motorul + integrarea · Daris: ecranele |
| D2 | Stack-ul | ✅ Next.js + TypeScript pe VPS, PostgreSQL + Drizzle, worker, SSE |
| D5 | Produsul din demo | ✅ Fără produs fix: AI-ul generează la întâmplare brandurile și influencerii |
| D7 | Wow-urile | B (amprentele suprapuse) + D (demo-ul în buclă la masă) |
| D10 | Modul agenție | Nivelul 4; altfel pe slide |
| D11 | Jev | Nu |
| D12 | Profilul psihologic | Doar pe card și în „de ce”, nu în scor |
| D13 | Analiza pe videouri („ce îi merge”) | Da, nivelul 2 |
| D14 | Limba aplicației | Română |
| – | Ce face Daris din planul lui | Îl citim și vedem ce intră pe niveluri și ce merge la „viitor” |

Spuneți-mi deciziile, iar eu completez promptul de pornire (`19`) și schimb numele produsului din demo peste tot.
