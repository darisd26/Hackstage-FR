# PLANUL FINAL · HACKSTAGE 2026 · Andrei + Daris

Scris vineri 11.12, seara, ca să-l citiți cap-coadă împreună. **Tot ce facem de acum până la anunțarea
câștigătorilor e aici, în ordinea în care se întâmplă.** Celelalte documente din `pregatire/` sunt detalii; unde
e nevoie, trimit la ele.

**Cum îl citim:** unde vedeți **🟨 DE HOTĂRÂT**, vă opriți, alegeți și scrieți decizia pe linia „Decizie”. Lângă
fiecare e recomandarea mea. Dacă sunteți de acord, scrieți „da”. La final (partea 14) sunt toate deciziile la un loc.

---

## 1. Ce facem, în 30 de secunde

**AMPRENTA** îi spune unui brand, în 60 de secunde, **cu ce creatori să lucreze, de ce, cât îl costă o
vizualizare și ce clip să le ceară**. Invers, unei agenții îi spune ce branduri să sune pentru artiștii ei.

- **Provocarea:** 03 · Brand Partnerships. Impactul îl argumentăm pe Fans & Audience (vizualizări, reach).
- **De ce ne potrivim cu juriul:** juriul e Global Records + Selly Media, care fac zilnic exact munca asta.
- **Ce ne deosebește de Modash / HypeAuditor:**
  1. pornim de la **site-ul firmei și un brief scris liber**, nu de la filtre;
  2. **explicăm fiecare scor** („de ce”);
  3. spunem nu doar **cine**, ci și **ce clip** să-i ceri („skiturile lui fac 2,1× media”);
  4. prindem urmăritorii cumpărați prin **semne cu cifre**, nu printr-un procent inventat.
- **Regula motorului:** **AI-ul înțelege, formula decide, AI-ul explică.** AI-ul nu inventează niciun număr.

### Drumul demo-ului (ce vede juriul)

1. **Start:** „Sunt brand: caut creatori”.
2. **Firma ta:** click pe **„Generează un brand”**. AI-ul inventează la întâmplare un brand fictiv și completează
   site-ul (`/site/<id>`, servit de aplicație), produsul și brief-ul (public, ton, liniile roșii, buget, orașe).
3. **Amprenta brandului:** ce a înțeles AI-ul (public, valori, ton, linii roșii, buget), cu sursa fiecărui
   lucru: „din site” sau „din brief”.
4. **Top 5:** carduri cu scor, „de ce”, semafor 🟢🟡🔴 cu dovadă, cost pe vizualizare, combinația în buget.
   Exclușii stau pliați, cu motivul scris.
   - Locul 1: creatorul generat care se potrivește cel mai bine, cu scorul și „de ce”.
   - Unul 🔴: „+200K urmăritori într-o lună, dar vizualizările sunt 2% din urmăritori”.
   - Un micro-creator: cel mai ieftin cost pe vizualizare.
5. **Detaliul creatorului:** radar brand vs. creator, „ce îi merge” pe clipuri, semnele de integritate.
6. **Conceptul de campanie:** 3 clipuri TikTok gata de filmat, marcate „Generat cu AI”.

---

## 2. Regulile concursului care ne schimbă planul

| Regula | Ce facem |
|---|---|
| **Tot codul se scrie la eveniment** (Art. 5.2) | Până mâine la 10:00, zero cod. Venim doar cu texte (prompturi, formula, contract, brand book), declarate în README. |
| **Juriul alege cele 11 echipe sâmbătă, trecând pe la mese** (Art. 5.6) | La **15:00** trebuie să meargă drumul cap-coadă, pe deploy. Altfel nu mai ajungem duminică pe scenă. |
| **Fără date reale în AI, fără mărci reale** (Art. 9.1, 9.5) | Toate datele sunt fictive. Insigna „Date fictive” e pe fiecare ecran. |
| **Fără scraping** (Art. 9.4) | În pitch: datele reale vin prin API-urile oficiale, cu acordul creatorului. |
| **Ce generează AI-ul se marchează** (Art. 9.2) | Insigna „Generat cu AI” pe tot ce scrie AI-ul. |
| **Locația se închide la 22:00, laptopurile nu rămân** (Art. 12.5) | La 21:30 facem push, la 22:00 plecăm cu tot. |
| **Predarea: duminică, 10:00–11:00** (Art. 5.5) | Trimitem la 10:15, nu la ultimul minut. Ce vine după termen nu se jurizează. |
| **Opțiunea lor de cumpărare cu 1.000 €, 12 luni** (Art. 8) | Proiectul e făcut anume pentru ei. Nu ducem nimic din Chromify. |
| **Minimum 2 membri prezenți** (Art. 4.7) | Venim amândoi, obligatoriu. |

**Jurizarea:** Impact 30% · Funcționalitate 25% · Originalitate 20% · Aplicabilitate 15% · Prezentare 10%.
Note de la 1 la 4, iar sub 2,5 premiul nu se dă. Pitch-ul: **4 minute + 3 minute de întrebări.**
**Premiile:** 10.000 € / 3.000 € / 2.000 € brut.

---

## 3. Cine ce face

🟨 **DE HOTĂRÂT · D1 · Cine face motorul, cine face ecranele**
Recomand: **Andrei = motorul** (datele, scorul, AI-ul, rutele API) **și leagă bucățile**. **Daris = fața**
(ecranele, designul, slide-urile `/pitch`).
Decizie: ________________________________

✅ **HOTĂRÂT · D2 · Stack-ul**
Decizie: ✅ **Next.js + TypeScript pe VPS, cu PostgreSQL + Drizzle, worker și SSE** (planul lui Daris, 12.12).

✅ **HOTĂRÂT · D3 · Cine prezintă și cine dă click-urile** (la masă sâmbătă și pe scenă duminică)
Decizie: ✅ **prezentăm amândoi, Andrei și Daris** (12.12). Andrei vorbește pe ușa brandului, Daris pe ușa
influencerului; cine nu vorbește dă click-urile.

**Conturile Claude:**
- Max 1 → Andrei (cod)
- Max 2 → Daris (cod)
- Pro → pitch, texte, cercetare și rezervă

Fiecare cont îl folosește doar titularul lui.

**Cum lucrăm cu Claude** (din `PLAN_SIMPLU`): două sesiuni Claude Code, un repo, fără o echipă de agenți făcută de
noi. Când ceva se poate face în paralel, îi spunem lui Claude „fă X și Y în paralel”.

**5 reguli:**
1. Push cel puțin o dată pe oră.
2. **Contractul datelor** (`18_contract.md`) nu se schimbă fără să vorbim.
3. Fiecare fișier are un singur stăpân: Andrei are `lib/`, `data/` și `app/api/`; Daris are `app/` (paginile)
   și `components/`.
4. Doar date fictive; tot ce scrie AI-ul are „Generat cu AI”.
5. Exemplele din demo merg din cache; o cerere nouă merge și live. Duminică nu tastăm nimic live.

---

## 4. ACUM, vineri seara (de bifat înainte de culcare)

### 4.1 Decizii
- [ ] D1–D17 din partea 14 (le completați citind)
- [ ] **Planul lui Daris:** dacă e scris, îl citim 5 minute și luăm ideile bune. Ce nu încape în MVP merge la
      „Ce urmează” în pitch, nu se pierde.

### 4.2 Conturi și unelte
- [ ] **Cheia Anthropic pentru aplicație** (Console), cu limita de cheltuială de [__ $] și alertă la 50%
      (decizia D9). Cheia o ține doar Andrei; nu se trimite pe chat.
- [ ] **Repo GitHub gol** pe contul personal al lui Andrei (nu în Chromify), privat, fără licență. Daris are
      acces de scriere.
- [ ] **VPS-ul** pregătit (Node, PostgreSQL, pm2, HTTPS), cu acces SSH de pe ambele laptopuri.
- [ ] **Claude Code** merge pe ambele laptopuri, fiecare pe contul lui. Ați făcut repetiția pe un proiect de
      jucărie? Dacă nu: 20 de minute acum (un „hello world” Next.js pornit local, apoi șters).
- [ ] Fiecare a confirmat **regulamentul** din linkul primit pe email (Art. 4.3).
- [ ] Codul QR al echipei e la amândoi.

### 4.3 Întrebări pe Discord (de pus acum, dacă nu le-ați pus)
1. Putem pune în repo, la 10:00, **texte pregătite** ca cercetare: prompturile, formula, contractul datelor,
   configurările generice Claude, brand book-ul și logo-ul? Le declarăm în README.
2. Avem voie să lucrăm **noaptea, în afara locației** (22:00–09:00)?
3. Putem veni cu **cadre video generate înainte** pentru videoul de prezentare? (Fără „da” scris nu generăm
   nimic; vezi D8.)

### 4.4 Ce băgăm în rucsac
Buletinul · ambele laptopuri + încărcătoarele · prelungitor · adaptoare HDMI și USB-C · hub · căști · mouse ·
telefonul cu hotspot + încărcător · baterie externă · bani de mâncare (prânzul și cina nu sunt garantate) ·
**un stick sau un folder offline** cu `pregatire/` (contractul, formula, prompturile, promptul de pornire), ca
să le avem și fără internet.

### 4.5 Logistică
🟨 **DE HOTĂRÂT · Unde dormim, la ce oră plecăm, cine conduce**
Check-in-ul e **08:00–09:30** la HALO Events (Romexpo). Recomand să fim acolo la **08:15**, ca să prindem o masă
bună cu prize.
Decizie: ________________________________

- [ ] Alarma pusă. **Minimum 6 ore de somn în noaptea asta.**

---

## 5. Sâmbătă, 08:00–10:00: check-in și pregătirea mesei

| Ora | Ce |
|---|---|
| 08:00–09:30 | Check-in cu buletinul, semnăm Anexa 1 și primim ecusoanele. Alegem masa: prize, aproape de ruter, vizibilă pentru juriul care trece. |
| | Verificăm internetul lor **și hotspotul** pe ambele laptopuri. Deschidem Claude Code, GitHub și SSH pe VPS; vedem că suntem logați peste tot. |
| | Întrebăm organizatorul (vezi lista de mai jos). |
| 09:30–10:00 | Deschiderea. Ascultăm atent: pot anunța reguli noi, cum se face predarea, ce materiale dau pentru jackpot. |

**Întrebări la check-in sau la deschidere:**
1. Cum și unde se face **predarea** duminică (formular, email)? Ce conturi GitHub primesc acces la un repo privat?
2. Demo-ul se face de pe **laptopul nostru**? Ce conector are proiectorul (HDMI sau USB-C)? Are sunet?
3. Se poate testa **proiectorul** duminică înainte de 11:00?
4. Ce **materiale de artist** dau pentru jackpot?
5. **Selly / Global Records:** ne pot da câțiva artiști care sunt de acord, în scris, să fie analizați pentru
   modul agenție? Demo-ul nu depinde de răspuns.
6. Răspunsurile la cele 3 întrebări de pe Discord, dacă n-au venit.

---

## 6. Sâmbătă, 10:00–10:30: pornirea

**10:00, Andrei**, în repo-ul gol:
1. Copiază în repo textele pregătite (nu e cod):
   - în `docs/`: `18_contract.md`, `03_scor.md`, `02_date.md`, `04_prompturi.md`;
   - `CLAUDE.md`, `.claude/agents/*`, `.claude/skills/brand/SKILL.md` și `.claude/settings.json`, din `08` și `10`;
   - logo-urile din `brand/logo/`.
2. Dă **promptul de pornire** din `19_prompt_pornire.md`, în **plan mode**. Aprobăm planul, apoi Claude scrie.
   Promptul cere, în ordine:
   1. proiectul gol cu toate pachetele;
   2. tipurile din contract;
   3. **răspunsul fals complet pentru un brand de probă** (`data/mock-match.json`), doar ca ecranele să aibă date;
   4. formula, cu testul că exemplul dă 90;
   5. pagina `/site/[id]`, pentru site-urile brandurilor generate;
   6. culorile și fonturile din brand book, plus insignele;
   7. `npm run verify`;
   8. README-ul cu „AI folosit”;
   9. deploy pe VPS, cu cheia în `.env` și o limită de cereri pe IP;
   10. push.

**10:00, Daris**, în paralel:
- Clonează repo-ul. Pornește Claude Code și deschide brand book-ul și schițele (canvas-ul cu ecranele 3, 4, 5).
- Hotărăște structura paginilor (ecranele 1–6) și componentele cardului. Începe codul pe `mock-match.json` imediat
  ce apare (~10:20).

**10:30, verificăm împreună:**
- [ ] linkul de deploy se deschide de pe telefon;
- [ ] `npm run verify` trece;
- [ ] testul dă 90;
- [ ] cheia **nu** e în repo.

✅ **D5 · Produsul din demo:** fără produs fix. Brandurile și influencerii din demo îi generează AI-ul la întâmplare
(fictivi, fără mărci reale); cifrele le pune codul.
Decizie: ________________________________

---

## 7. Sâmbătă, ora cu ora

| Ora | Andrei (motorul) | Daris (fața) |
|---|---|---|
| **10:00–10:30** | Promptul de pornire → schelet, contract, mock, formula + test, deploy | Structura paginilor, componentele, pornește pe mock |
| 10:30–11:15 | **Generatorul de cifre** (rețeta din `02`, cu sămânță fixă) + testele lui: 30 de creatori, capcanele exact cum le vrem | **Ecranul 2** (firma + brief, „Generează un brand”) și **ecranul 4** (cardurile top 5) pe mock |
| 11:15–12:00 | **P0** (textele creatorilor, ~10 cereri în paralel) + **P7** (amprenta creatorului și etichetele clipurilor, 30 de cereri), salvate în JSON. Din P0b ies cele 8 branduri cu site-urile lor. | Continuă ecranul 4: semaforul, exclușii pliați, combinația în buget |
| 12:00–12:45 | Formula completă, filtrele, „de ce”-ul din șablon, **P1a** (citirea site-ului) + **P1** (amprenta brandului), rutele API | **Ecranul 3** (amprenta brandului, cu „din site / din brief”) |
| 12:15 | **Comandăm mâncarea** (ca să vină la 13:00) | |
| **12:45** | **INTEGRAREA:** brand generat → citire → amprentă → top 5, **pe deploy**, cu date reale în locul mock-ului | idem, împreună |
| 13:00–13:30 | Masa | Masa |
| 13:30–15:00 | **Mentori și juriu**, prin rotație: unul vorbește (pitch-ul de 30 s), celălalt lucrează. Terminăm **nivelul 1** (partea 8): P4 (conceptul de campanie) și cache-ul exemplelor. | Ecranul 6 (conceptul), lustruirea ecranului 4 la zoom 150% |
| **15:00** | **TĂIERE 1:** nivelul 1 merge cap-coadă pe deploy? Dacă nu, nimic nou până merge. | |
| 15:00–18:00 | **Nivelul 2:** „ce îi merge” pe clipuri, costul pe vizualizare, capcanele (reclame slabe, like-uri ascunse → încredere), semnele de integritate + ce am aflat de la mentori | **Ecranul 5** (detaliul creatorului: demografia, integritatea, „ce îi merge”) |
| **18:00** | **DEMO INTERN de 4 minute, cronometrat**, plus `/code-review` și o verificare pe ecran la zoom 150%. Ce nu merge, tăiem. | |
| 18:30 | **Comandăm cina** | |
| 18:00–20:00 | Reparații, **„Reluare” salvată pentru câteva branduri generate**, **nivelul 3** (fișa patronului P8 pe ecranul 3, combinația în buget) | **Nivelul 3:** amprentele care se suprapun, radarul |
| **20:00** | **TĂIERE 2:** nivelul 4 doar dacă tot restul merge | |
| 20:00–21:00 | Nivelul 4 (modul agenție) **sau** finisare | **Slide-urile `/pitch`** (partea 10) |
| **21:00** | **Videoul de rezervă al demo-ului** (60–90 s), înregistrat de pe deploy. Salvat local pe ambele laptopuri. | |
| 21:00–21:30 | Videoul de prezentare, varianta minimă (D8), dacă e cineva liber | |
| **21:30** | **Push, deploy, verificare de pe telefon.** Strângem tot. | |
| **22:00** | **Plecăm cu laptopurile.** | |

**Regula de tăiere:** la 15:00, 18:00 și 20:00 ne uităm unde suntem. Ce nu e gata din nivelul curent se termină
întâi; nivelul următor se taie de jos în sus.

---

## 8. Ce construim: nivelurile MVP

Un nivel începe doar după ce cel de dinainte merge cap-coadă pe deploy.

### Nivelul 1 · Nu se taie niciodată (gata la **15:00**)
- Brandul generat de AI și site-ul lui fictiv (`/site/<id>`) → citirea lui (P1a) → **amprenta brandului** (P1).
- **Top 5**, fiecare cu:
  - scorul din formulă;
  - „de ce”-ul din șablon („70% din public are 18–24 de ani, ca ținta ta”);
  - semaforul cu dovadă (citatul postării).
- **Exclușii**, pliați, cu motivul.
- **Un concept de campanie** (P4), marcat „Generat cu AI”.
- Insignele „Date fictive” și „Generat cu AI”; brandurile generate bine, salvate pentru „Reluare”.

### Nivelul 2 · Ce ne deosebește (gata la **18:00**)
- **„Ce îi merge”** pe clipuri (P7, precalculat): „skiturile fac 2,1× media → cere-i un skit”. Intră și în concept.
- **Costul pe vizualizare** și intervalul de vizualizări (90K–170K).
- **Capcanele:**
  - creatorul mare ale cărui reclame fac 0,4× față de clipurile lui normale;
  - creatorul cu like-urile ascunse: „necunoscut”, încredere medie, interval ±50%, semafor cel mult 🟡.
- **Detaliul creatorului**, cu cele 6 semne de urmăritori neautentici, fiecare cu cifra lui.

### Nivelul 3 · Wow (gata la **20:00**)
🟨 **DE HOTĂRÂT · D7 · Cele 1–2 wow-uri**
Recomand **B + D**:
- **B:** amprentele brandului și creatorului care se suprapun, ca semnătură vizuală (întâi fără View Transitions);
- **D:** demo-ul care rulează în buclă la masă când trece juriul (nu costă nimic).

Opțiuni: **A** clipul TikTok într-un telefon desenat · **C** „după urmăritori” vs. „după AMPRENTA”, cu contorul de
bani pierduți · **E** QR pentru juriu.
Decizie: ________________________________

Tot la nivelul 3: radarul, combinația în buget și fișa patronului (P8) pe ecranul 3.

### Nivelul 4 · Doar dacă merge tot (după 20:00)
🟨 **DE HOTĂRÂT · D10 · Modul agenție** (artistul nostru → ce branduri să sune)
Recomand: cod doar dacă tot restul merge la 20:00 (+12 branduri ușoare, P6). Altfel îl arătăm pe slide-ul 3.
Decizie: ________________________________

Tot la nivelul 4, doar dacă rămâne timp: P3 ca lustruire, mesajul de outreach (P5), un endpoint pentru agenți AI.

---

## 9. Cum funcționează motorul (pe scurt, ca să-l putem explica juriului)

Detaliile sunt în `03_scor.md`, `02_date.md` și `04_prompturi.md`.

1. **Datele:**
   - 30 de creatori fictivi (6 nișe × 5) și 8 branduri cu site-uri fictive.
   - **Cifrele le face codul**, cu un generator cu sămânță fixă, deci ies coerente și cu capcanele exact unde vrem.
   - **AI-ul scrie doar textele** (bio, descrieri, transcrieri, comentarii).
2. **Amprenta creatorului (P7):** o singură dată, sâmbătă dimineață. Fiecare creator primește valori dintr-o
   **listă fixă de 30**, un ton și etichete pe fiecare clip (format, hook, temă, integrarea produsului). Totul se
   salvează în JSON.
3. **Amprenta brandului (P1a + P1):** live, din site și brief. Rezultă publicul, valorile din aceeași listă, tonul,
   liniile roșii și bugetul.
4. **Formula:**
   - Întâi **filtrele dure**: liniile roșii (alcool, pariuri), competitorul recent, bugetul.
   - Apoi 5 componente între 0 și 1, cu ponderile din `03`:
     - **A** = audiența;
     - **V** = valorile comune, numărate pe nume, fără embeddings;
     - **P** = performanța (ER + istoric + credibilitatea la reclame);
     - **I** = integritatea (6 semne);
     - **B** = bugetul.
   - **Testul formulei:** perechea fixă din teste (creatorul c07 × brandul de test) dă **90**; nu apare în demo.
5. **Predicția:** vizualizări cu interval (nu o cifră exactă) și cost pe vizualizare, din reperele fixe pe nișă.
6. **„De ce”-ul:** scris de cod după un șablon. E instant și nu greșește cifrele. AI-ul scrie doar conceptul de
   campanie.

🟨 **DE HOTĂRÂT · D12 · Profilul psihologic** (ce îl mișcă pe public)
Recomand: doar pe card și în „de ce”, **nu în scor** (ca exemplul de 90 să rămână valabil).
Decizie: ________________________________

🟨 **DE HOTĂRÂT · D13 · Analiza pe videouri** („ce îi merge”)
Recomand: **da, la nivelul 2**. Asta ne deosebește de Modash și HypeAuditor.
Decizie: ________________________________

🟨 **DE HOTĂRÂT · D11 · Jev (TypeSafe)** · *redeschisă după discuția de vineri seara*
În discuție a apărut ideea să punem Jev **în locul lui Haiku** la pașii care doar decid (de exemplu comparația),
pentru că răspunde în ~900 ms și costă foarte puțin.
Recomand tot: **nu în MVP**, dacă nu-l testăm azi în Playground pe română. Motivul: la noi pașii care „decid” îi face
deja **formula, în cod**, instant și gratis. Modelul rapid scrie doar texte (P1a, P1, P8, P4), unde Jev nu ajută.
Rămâne „bonus după 20:00” și argument în pitch („în versiunea reală, un model ultrarapid pentru filtrare”).
Decizie: ________________________________

🟨 **DE HOTĂRÂT · D14 · Limba aplicației**
Recomand: **română** (juriul e român); termenii tehnici pot rămâne în engleză.
Decizie: ________________________________

### Decizii noi, din discuția de vineri seara (11.12)

Au ieșit din discuția Andrei + Daris (rezumatul și transcrierile sunt în `_local/conversatii_daris/`). Fiecare
schimbă ceva din plan, deci trebuie alese înainte de 10:00.

🟨 **DE HOTĂRÂT · D21 · Scorul relativ** (cel mai bun găsit apare la 100)
Ideea: brandul nu vede scorul brut. Primul apare la 100, ceilalți proporțional, ca să nu se sperie de un 30–40
când în România nu există o potrivire mai bună.
Ce schimbă: testul „exemplul dă 90” și pitch-ul („scor 90”). Riscul: un 100 afișat peste o potrivire reală de 25
contrazice regula „brandul vede de ce i se recomandă cineva”, iar juriul (care face meseria asta) poate să-l
citească drept înșelător.
Recomand: **păstrăm scorul brut din formulă**, dar primul din listă primește insigna **„Cea mai bună potrivire
găsită”**. Dacă și primul are sub 60, apare mesajul „pentru brandul tău, cea mai bună potrivire din baza noastră e
X; uite de ce”. Așa păstrăm și argumentul lui Andrei (brandul tot face campania), și onestitatea.
Decizie: ________________________________

🟨 **DE HOTĂRÂT · D22 · Un Opus care verifică totul la final**
Ideea: un model puternic ia toate datele la sfârșit și le verifică înainte să ajungă pe ecran.
Ce schimbă: `03_scor.md` spune că nu mai e nevoie de un al doilea model, pentru că cifrele le face codul și
„de ce”-ul e un șablon. În live, un pas în plus înseamnă 20–60 de secunde și cost în plus, chiar în demo.
Recomand: **nu în drumul live.** Îl folosim o singură dată, **sâmbătă dimineață, pe datele generate** (P0, P7):
verifică dacă textele creatorilor se potrivesc cu cifrele lor și cu capcanele plantate. Acolo chiar prinde greșeli.
Decizie: ________________________________

🟨 **DE HOTĂRÂT · D23 · Cine hotărăște să nu recomande pe cineva**
Ideea: dacă un creator are o notă foarte mică la o categorie (de exemplu 12, când media e 22), să nu-l mai
recomandăm deloc, chiar dacă scorul total e bun. În discuție a apărut ca decizie a AI-ului.
Ce schimbă: regula motorului e „AI-ul înțelege, formula decide, AI-ul explică”. Dacă AI-ul decide, rezultatul nu mai
e previzibil și nu mai trece testul.
Recomand: **un prag în formulă, în cod**: o componentă sub 0,25 (audiență, valori sau integritate) îl trece la
🟡 „potrivire dezechilibrată”, cu motivul scris; sub 0,10 îl mută la excluși, cu motivul. AI-ul doar explică.
Decizie: ________________________________

🟨 **DE HOTĂRÂT · D24 · Câte clipuri analizăm**
Ideea: **toate** clipurile din ultimele 4–5 luni, nu un eșantion, dar doar cele apropiate de ce vinde brandul.
Dacă n-a făcut nimic apropiat, nu are rost să-i analizăm clipurile.
Ce schimbă: generatorul, P7 și testele sunt construite pe **10 clipuri pe creator**.
Recomand: **în demo rămân 10 clipuri.** Adăugăm doar relevanța: în „ce îi merge” punem întâi clipurile din
categoria brandului, plus mesajul „n-a făcut niciodată conținut despre X” când nu are niciunul. Varianta cu
4–5 luni o spunem în pitch, ca versiunea reală (prin API-urile oficiale).
Decizie: ________________________________

**Modelele:** unul rapid pentru cererile live (P1a, P1, P8, P4) și unul mai bun pentru generarea datelor (P0, P7).
Răspunsurile vin ca JSON cu schemă (structured outputs). Le alegem la 10:00, din lista curentă a Anthropic.

---

## 10. Sâmbătă, 13:30–15:00: juriul care trece și mentorii

### Pitch-ul de 30 de secunde, la masă
Ecranul e deja pe „Generează un brand”, gata de click. Vorbim amândoi: unul spune, celălalt dă click-urile, apoi
schimbăm la ușa influencerului:

> „Un patron are 8.000 € de dat pe influenceri și alege după numărul de urmăritori. Noi îi luăm site-ul și ce vrea,
> *[click pe Generează un brand]* citim ce vinde și pentru cine, *[click pe Caută creatori]* și îi dăm top 5, fiecare cu
> **de ce**: publicul, valorile, cât îl costă o vizualizare și ce clip să-i ceară. *[arată primul card]*
> Iar pe ăsta *[arată 🔴]* nu-l alege: +200K urmăritori într-o lună, dar vizualizările sunt 2% din urmăritori.
> Pentru label-uri merge și invers: artistul vostru, ce branduri să sune.”

- **Dacă juriul mai are un minut:** detaliul creatorului (radarul, „ce îi merge”) sau conceptul de campanie.
- **Dacă întreabă „e live?”:** rulăm alt exemplu rapid sau scriem o frază în brief.
- **Înainte de 13:30**, fiecare o spune o dată cu voce tare, cronometrat.

### Întrebări pentru mentori
Notăm răspunsurile în `feedback.md` din repo.
1. *(Global Records / Selly)* Când alegeți un creator pentru un brand, ce verificați primul? Ce v-a ars cel mai tare?
2. Cât durează la voi de la brief la lista de creatori? Cine face asta?
3. Ați folosi modul invers (artistul → ce branduri să sune)? Ce ar trebui să scoată ca să-l trimiteți la un brand?
4. Costul pe vizualizare și „ce clip să-i ceri” vă ajută la negociere? Ce cifră v-ar convinge?
5. Ce v-ar face să nu aveți încredere în scor?
6. *(mentorii tehnici)* Exemplele merg din cache și cererile noi live. E în regulă pentru juriu?

### Slide-urile (pagini ale aplicației, la `/pitch`, cu săgeți)
| # | Când | Ce scrie |
|---|---|---|
| 1 | 0:00–0:30 | „8.000 € alese după numărul de urmăritori.” + „Aproape jumătate dintre marketeri spun că cea mai grea parte e să găsească creatorul potrivit.” (EMARKETER) |
| 2 | 0:30–0:45 | Logo + „Amprenta brandului × amprenta creatorului. Potrivim după public, valori și integritate, nu după urmăritori.” |
| – | 0:45–2:45 | **demo live** |
| 3 | 2:45–3:15 | „Nu doar *cine*, ci și *ce clip*.” + modul agenție (dacă nu e construit) |
| 4 | 3:15–3:40 | „121 mil. € / an în România” · „minute, nu săptămâni” · „fraudele prinse înainte de plată” |
| 5 | 3:40–4:00 | Ce urmează (API-urile oficiale, formula care învață din campanii, un pilot cu un roster) + „AMPRENTA: parteneriate alese pe date, nu pe impresii.” + QR |

---

## 11. Sâmbătă seara și noaptea

**Videoul de rezervă al demo-ului:** la 21:00, de pe deploy, 60–90 s. Fără `.env.local` sau cheia pe ecran.

🟨 **DE HOTĂRÂT · D8 · Videoul de prezentare** (povestea patronului)
Recomand: **nu cheltuim credite până nu avem „da” scris de la organizator.** Fără răspuns, facem **varianta
minimă** din `13`:
- ~41 s, făcută cu `/video` din ecranele reale, gratis;
- o face cine e liber după nivelul 2.

În pitch videoul ia cel mult 10–15 s, ca deschidere; întreg merge în buclă la masă și la predare.
Decizie: ________________________________

🟨 **DE HOTĂRÂT · D16 · Lucrul noaptea** (dacă organizatorul spune că e voie)
Recomand: doar lucruri mici și sigure (texte, slide-uri, repetiția pitch-ului). **Minimum 5–6 ore de somn.**
Pitch-ul de duminică valorează mai mult decât încă o funcție.
Decizie: ________________________________

---

## 12. Duminică, 13.12

| Ora | Ce |
|---|---|
| **09:00–09:30** | Intrăm. Deschidem deploy-ul pe internetul lor și încărcăm o dată toate exemplele. Verificăm proiectorul (dacă ne lasă) și sunetul videoului. Pornim și `npm run dev` local, ca rezervă. |
| 09:30–10:00 | **Repetăm pitch-ul cronometrat, de 3 ori.** Patru minute trec foarte repede. |
| **10:15** | **PREDAREA:** linkul la prototip, linkul la repo (acces de citire pentru juriu, dacă e privat), videoul demo, slide-urile `/pitch`, README-ul cu „AI folosit”. Verificăm că linkurile se deschid de pe telefon, fără cont. |
| 11:00–13:00 | **Demo live**, dacă suntem aleși: 4 minute + 3 minute de întrebări. Zoom 125–150%. |
| după | Anunțarea câștigătorilor. |

### Pitch-ul de 4 minute (detalii în `05`)
| Timp | Ce |
|---|---|
| 0:00–0:30 | **Problema, ca poveste:** brandul de energizant cu 8.000 €, ales după urmăritori, cu jumătate din public peste 35 de ani și un creator cu urmăritori cumpărați. Slide 1 (sau 10–15 s din video). |
| 0:30–0:45 | **Soluția într-o frază.** Slide 2. |
| 0:45–2:45 | **DEMO LIVE:** ① „Generează un brand” → ② amprenta → ③ top 5 → ④ exclusul și 🔴 → ⑤ micro-creatorul → ⑥ conceptul de campanie. |
| 2:45–3:15 | „Nu doar cine, ci și ce clip” + modul agenție. Slide 3. |
| 3:15–3:40 | Impactul în cifre. Slide 4. |
| 3:40–4:00 | Ce urmează + fraza de final. Slide 5. |

**Răspunsurile la întrebările probabile** sunt în `05` (tabelul de jos) și în `20` (partea 4). Cele mai probabile:
- „Prin ce diferă de HypeAuditor?”
- „De unde vin datele?”
- „Cum detectați urmăritorii falși?”
- „Cine plătește?”

🟨 **DE HOTĂRÂT · D15 · Cine plătește** (răspunsul pentru juriu)
Recomand: **abonament pentru branduri și agenții** (99–499 €/lună); pentru creatorii mici, **plata la mia de
vizualizări** (ca FARMOS).
Decizie: ________________________________

**Dacă luăm premiu:**
- Trimitem numele, CNP-ul, copia buletinului și IBAN-ul în **7 zile lucrătoare**, altfel pierdem premiul.
- Contestațiile se fac doar în 24h, la hello@hackstage.ai.

**Luni:** rotim cheia API. Deploy-ul rămâne pe cache, iar repo-ul rămâne accesibil 12 luni.

---

## 13. Ce facem dacă pică ceva

| Ce pică | Ce facem |
|---|---|
| Internetul locației | Hotspotul de pe telefon (verificat sâmbătă dimineață) |
| Tot internetul | Aplicația pornită local (`npm run dev`), cu exemplele din cache |
| API-ul Anthropic (lent sau căzut) | Exemplele merg oricum din cache; o cerere nouă arată „AI-ul nu răspunde acum, uite exemplul”. Nu reîncercăm pe scenă. |
| Cheia golită (eroare 401/429) | A doua cheie sau limita mărită, schimbată în `.env` pe VPS în 2 minute |
| Deploy-ul stricat la ultimul push | Pe VPS, înapoi la commitul bun de dinainte și repornim cu pm2 |
| Proiectorul spală culorile închise | Zoom 150% și varianta cu contrast mare (`?contrast=1`) |
| Laptopul care prezintă | Al doilea laptop, cu aplicația deschisă pe deploy și local |
| Demo-ul nu se încarcă în 5 s pe scenă | Pornim **videoul de rezervă**, fără scuze lungi: „uite cum arată” |

**Cheia API, ca să nu ne-o golească nimeni:**
- limita de cheltuială în Console;
- maximum 10 cereri pe oră de pe un IP;
- pe linkul public, cererile noi merg doar cu un cod scurt dat de noi (exemplele merg din cache, fără cod).

---

## 14. Toate deciziile, la un loc

| # | Decizia | Recomandarea | Decizie |
|---:|---|---|---|
| D1 | Cine face motorul, cine face ecranele | Andrei: motorul + integrarea · Daris: ecranele, designul, slide-urile | |
| D2 | Stack-ul | Next.js + TypeScript pe VPS, PostgreSQL, worker, SSE | ✅ |
| D3 | Cine prezintă, cine dă click-urile | Prezentăm amândoi; cine nu vorbește dă click-urile | ✅ |
| D4 | Numele produsului nostru | Rămâne **AMPRENTA** (brand book-ul e gata) | |
| D5 | Produsul din demo | Fără produs fix: AI-ul generează la întâmplare brandurile și influencerii | ✅ |
| D6 | Nivelurile MVP și orele de tăiere | De acord: 15:00, 18:00, 20:00 | |
| D7 | Wow-urile | B (amprentele suprapuse) + D (bucla la masă) | |
| D8 | Videoul cu patronul | Credite doar cu „da” scris; altfel varianta minimă | |
| D9 | Cheia API: cine, ce limită, cine plătește | Andrei, limită de 30 $, cost împărțit | |
| D10 | Modul agenție | Nivelul 4; altfel slide | |
| D11 | Jev (redeschisă: în locul lui Haiku?) | Tot nu în MVP; pașii care decid îi face formula | |
| D12 | Profilul psihologic | Doar pe card și în „de ce” | |
| D13 | Analiza pe videouri | Da, nivelul 2 | |
| D14 | Limba aplicației | Română | |
| D15 | Cine plătește (pentru juriu) | Abonament + plata la mia de vizualizări pentru creatorii mici | |
| D16 | Lucrul noaptea | Doar lucruri mici; 5–6 ore de somn | |
| D17 | Bani și drepturi | Premiul și costurile la jumătate; de acord cu Art. 8 | |
| D18 | Căpitanul (vorbește cu organizatorul) | Andrei | |
| D19 | Cine le cere acordul celor de la Selly / Global Records | Cine vorbește la mentori, între 13:30 și 15:00 | |
| D20 | Ideile din planul lui Daris | (le completăm după ce îl citim) | |
| D21 | Scorul relativ (primul = 100) | Scorul brut + insigna „Cea mai bună potrivire găsită” | |
| D22 | Opus care verifică la final | Nu live; o dată sâmbătă dimineață, pe datele generate | |
| D23 | Cine hotărăște să nu recomande | Un prag în formulă (🟡 sub 0,25, exclus sub 0,10), nu AI-ul | |
| D24 | Câte clipuri analizăm | 10 în demo, cu relevanța pentru brand; 4–5 luni în pitch | |

**După ce completați:** îmi spuneți deciziile, iar eu:
- completez locurile `[…]` din `19_prompt_pornire.md`;
- schimb numele produsului din demo peste tot, dacă e cazul;
- pun deciziile în `22`;
- refac PDF-ul.

Mâine la 10:00 rămâne doar copy-paste.
