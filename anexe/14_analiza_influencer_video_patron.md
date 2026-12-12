# 14 · Cum analizăm influencerul, videourile lui și patronul

Scris pe 2026-12-11, din întrebarea lui Andrei: „cum verificăm fiecare influencer în parte, ce criterii avem și cum
analizăm videourile pe categorii, dar și business owner-ul”.

**Ce nu se schimbă:** formula din [03_scor.md](03_scor.md) rămâne la fel (A 30%, V 25%, P 20%, I 15%, B 10%,
exemplul dă tot 90). Categoriile de mai jos sunt **nota pe care o vede omul** (fișa), iar fiecare are scris în ce
componentă a formulei intră. Așa avem și „cât mai multe detalii” (planul lui Andrei), și un scor care se poate explica.

**Regula de aur:** *codul calculează cifrele, AI-ul citește textele, codul scrie „de ce”-ul din cifre.*
Niciun număr nu e inventat de LLM. **Schimbat pe 11.12:** Jev nu mai e în MVP (`17`, 2.7); tonul vine dintr-o
singură sursă (P7); liniile roșii le compară codul, pe lista fixă de subiecte din `03`.

**Regulament:** în demo totul e pe creatori, clipuri și firme **fictive** (Art. 9.1, 9.5), fără scraping (Art. 9.4).
În pitch spunem că în produsul real datele vin prin API-urile oficiale, cu acordul creatorului (vezi la final).

---

## Partea 1 · Fișa influencerului (13 categorii, note 0–10)

Fiecare categorie primește o notă de la 0 la 10 și **o propoziție de motiv**. Pe card arătăm 5–6 dintre ele; restul
sunt în ecranul de detaliu.

| # | Categoria | Din ce date | Cum se calculează | Cine o face | Intră în |
|---:|---|---|---|---|---|
| 1 | **Reach real** | urmăritori, vizualizări medii | vizualizări medii ÷ urmăritori (raportul de reach) + mărimea, pe trepte micro/mediu/mare | cod | predicție |
| 2 | **Implicare** | like-uri, comentarii, distribuiri, salvări pe clip | ER comparat cu mediana nișei; salvările și distribuirile cântăresc dublu (arată interes real) | cod | **P** |
| 3 | **Urmăritori reali** | evoluția lunară, vizualizări vs. urmăritori, ER, salvări și distribuiri, comentarii | 6 semne (s1–s6) adunate în indicele S, pasul 2b din `03`; nota = 10 × (1 − S) | cod + LLM pe comentarii | **I** |
| 4 | **Consecvență** | datele postărilor, vizualizările pe clip | câte clipuri pe săptămână + cât de stabile sunt vizualizările (trăiește dintr-un singur viral sau nu) | cod | **P** |
| 5 | **Credibilitate la reclame** | clipurile sponsorizate vs. cele organice + comentariile lor | vizualizările reclamelor ÷ vizualizările organice; ce scriu oamenii la reclame („unde găsesc?” vs. „iar reclamă”); câte reclame face din 10 clipuri (saturare) | cod + LLM | **P** |
| 6 | **Istoricul colaborărilor** | campaniile anterioare | rezultat față de media lui, livrat la timp, cu ce industrii a lucrat | cod | **P** + filtru (competitori) |
| 7 | **Siguranța brandului** | descrieri, transcrieri, hashtaguri | subiectele sensibile găsite de P7 (cu citat), comparate de cod cu liniile roșii ale brandului | LLM (P7) + cod | filtru + **I** |
| 8 | **Tonul** | transcrieri, descrieri | 6 axe: umor, seriozitate, energie, eleganță, autenticitate, controversă, între 0 și 1 | LLM (P7) | **V** |
| 9 | **Valori și teme** | bio + clipuri | 5–8 valori din lista fixă din `03`, teme recurente, rezumat de o frază | LLM (P7) | **V** |
| 10 | **Publicul: cine e** | vârstă, gen, orașe | aceleași categorii ca la brand, pentru suprapunere | cod | **A** |
| 11 | **Publicul: ce îl mișcă** (profil psihologic) | teme + comentarii | procente pe 6 motivatori: statut, economie, distracție, siguranță, apartenență, curiozitate | LLM | arătat pe card și în „de ce” *(vezi decizia de mai jos)* |
| 12 | **Ce clip îi iese** | analiza pe clipuri (partea 2) | formatul și tipul de hook care îi aduc cele mai multe vizualizări | cod din etichetele LLM | conceptul de campanie (P4) |
| 13 | **Preț** | onorariu, vizualizări estimate | cost la 1.000 de vizualizări, comparat cu nișa | cod | **B** |

**De decis cu Daris:** profilul psihologic (11) intră în scor sau doar pe card? *Propunerea mea:* doar pe card și în
„de ce”, ca să nu stricăm formula și exemplul de 90. E un wow („publicul lui e motivat de economie, la fel ca
clienții tăi”), dar o notă psihologică în scor e greu de apărat în fața juriului.

### Pragurile notelor 0–10 (adăugat pe 11.12)

„Limitat” înseamnă tăiat la 0 și la 10. M, R, Q și CPM sunt reperele pe nișă din `03`, pasul 2b.

| # | Nota = |
|---:|---|
| 1 | 10 × min(1, (vizualizări medii ÷ urmăritori) ÷ R) |
| 2 | 10 × min(1, ER ÷ (2 × M)), adică implicarea din P |
| 3 | 10 × (1 − S), semnele de urmăritori neautentici |
| 4 | 5 × frecvența + 5 × stabilitatea. Frecvența = min(1, postări pe săptămână ÷ 4). Stabilitatea = 1 − min(1, abaterea standard a vizualizărilor ÷ media ÷ 1,5); 0 dacă un singur clip aduce peste jumătate din toate vizualizările („trăiește dintr-un viral”) |
| 5 | 10 × credibilitatea la reclame (formula din `03`, P); „necunoscut” fără clipuri sponsorizate |
| 6 | 10 × istoricul (formula din `03`, P); „necunoscut” fără campanii |
| 7 | 10 fără subiecte sensibile; −3 pentru fiecare subiect „gri”; 0 dacă atinge o linie roșie a brandului |
| 8 | 10 × potrivirea de ton cu brandul (din V) |
| 9 | 10 × valorile comune cu brandul (din V) |
| 10 | 10 × A |
| 11 | fără notă în scor; pe card: suprapunerea motivatorilor cu ai brandului, adunând minimul pe fiecare motivator |
| 12 | fără notă; tabelul „ce îi merge” (formatul și hook-ul cu cea mai mare mediană, din grupurile cu cel puțin 2 clipuri) |
| 13 | 10 × limitat între 0 și 1 de 1 − (cost la 1.000 ÷ CPM − 0,5) ÷ 1,5 (la jumătate din CPM: 10; la CPM: 6,7; la dublu: 0) |

Exemplul de test c07 × brandul de test: 1 → 10 (39% față de 25%) · 2 → 7,8 · 3 → 10 · 5 → 8,5 · 6 → 8,5 · 7 → 10 · 8 → 9,2 ·
9 → 8,3 · 10 → 9,1 · 13 → 6,8 (15,6 € față de 16 €).

### Cum verificăm un influencer, pas cu pas

1. **Filtrele dure** din `03_scor.md` (platformă, linii roșii, competitor recent, buget, țară). Dacă pică, iese din
   listă **cu motivul scris**.
2. **Analiza fiecărui clip** (partea 2), pe ultimele 10 clipuri.
3. **Agregăm** clipurile în categoriile 1–13.
4. **Publicul**: suprapunerea cu ținta brandului (A) și motivatorii (11).
5. **Scorul** cu formula, plus semaforul 🟢 🟡 🔴.
6. **Explicația:** codul scrie „de ce”-ul după șablonul din `03`, pasul 4, doar din cifrele calculate.

**„Aș putea lucra cu @X?”** (pasul 3 din planul lui Andrei): omul scrie un handle și primește fișa completă. În demo
merge doar pe handle-urile fictive din baza noastră. În produs, creatorul își conectează contul și analiza rulează pe
datele lui oficiale.

### Testul că verificarea chiar merge (capcanele din `02_date.md`)

| Creatorul-capcană | Ce trebuie să iasă |
|---|---|
| urmăritori cumpărați (+200K într-o lună fără clip viral, vizualizări = 1,9% din urmăritori) | S ≈ 0,76, categoria 3 = 2/10, I ≈ 0,55 → 🔴, scor × 0,7 |
| postează despre pariuri | exclus pentru brandul generat (pariuri pe liniile roșii), motivul „pariuri: 0,94” |
| campanie luna trecută cu Fulger Drink | 🟡 avertisment de exclusivitate |
| micro-creator, ER 11%, public 18–24 | ajunge în top 3 |
| **nou:** creator mare ale cărui reclame fac 0,4× față de clipurile normale | categoria 5 slabă, apare în „de ce” |

Ultimul rând e capcana nouă care arată analiza pe videouri. O adăugăm în P0.

---

## Partea 2 · Analiza pe videouri (fiecare clip primește etichete)

Pentru fiecare clip, AI-ul pune etichetele de text, iar codul calculează cifrele.

| Eticheta | Valori posibile | Cine |
|---|---|---|
| **Tipul** | organic · sponsorizat · colaborare cu alt creator | date |
| **Formatul** | skit · POV · tutorial · review · vlog · trend pe sunet · vorbit la cameră · live/scenă | LLM |
| **Tema** | din lista de nișe (comedie, fitness, fashion, gaming, muzică, food…) | LLM |
| **Hook-ul** (primele 3 s) | întrebare · șoc · promisiune · umor · poveste; notă 1–5 | LLM |
| **Integrarea produsului** (doar la sponsorizate) | naturală · forțată · doar mențiune; în ce secundă apare | LLM |
| **Performanța** | vizualizări ÷ mediana contului (de ex. 2,1×); „viral” dacă peste 3× | cod |
| **Implicarea clipului** | ER, salvări, distribuiri | cod |
| **Comentariile** | pozitive · negative · întrebări despre produs (%) | LLM |
| **Tonul** | cele 6 axe, pe tot contul | LLM (P7) |
| **Siguranța** | subiectele sensibile din lista fixă, cu citat | LLM (P7); comparația cu brandul: cod |

**Ce iese din asta (pe ecranul de detaliu):** un tabel mic „ce îi merge”:

> Skiturile lui fac **2,1×** media. POV-urile 1,3×. Reclamele vorbite la cameră **0,6×**.
> → Pentru brandul tău, cere-i un **skit** cu hook de umor, cu produsul integrat natural, nu o reclamă la cameră.

Asta alimentează direct conceptul de campanie (P4) și răspunde la „cere influencerului scripturi diferite” din planul
lui Andrei. E argumentul cel mai bun pentru Fans & Audience: nu doar *cine*, ci și *ce clip*.

**Ce date fictive ne trebuie pentru asta** (de adăugat în P0, sâmbătă dimineață): la fiecare din cele 10 postări,
pe lângă descriere și hashtaguri:
- formatul și dacă e sponsorizat;
- o **transcriere scurtă** (2–3 fraze, ce spune în clip);
- vizualizări, like-uri, comentarii, distribuiri, salvări;
- 3–5 comentarii fictive.

**Atenție la timp și bani:** 30 creatori × 10 clipuri = 300 de clipuri. Le etichetăm **o singură dată**, sâmbătă
dimineață, și salvăm rezultatul în JSON (cache). În demo nu rulăm nimic live pe clipuri.

---

## Partea 3 · Analiza patronului (brandului)

Același principiu: note 0–10, o propoziție de motiv, **și sursa** fiecărei informații (`site`, `detalii` sau `brief`,
regula din `02_date.md`).

| # | Categoria | Ce urmărim | Cine | Intră în |
|---:|---|---|---|---|
| 1 | **Produsul** | ce e, prețul, cumpărare din impuls sau gândită | LLM | conceptul de campanie |
| 2 | **Cât de ușor se arată într-un clip** | se vede, se gustă, se încearcă în 15 s? (un energizant: da; o asigurare: greu) | LLM | conceptul + formatul recomandat |
| 3 | **Publicul țintă** | vârstă, gen, orașe (aceleași categorii ca la creator) | LLM din brief + editabil | **A** |
| 4 | **Ce îl mișcă pe client** | aceiași 6 motivatori ca la publicul creatorului | LLM | „de ce” |
| 5 | **Tonul și valorile** | aceleași 6 axe + cuvinte-cheie | LLM (P1) | **V** |
| 6 | **Liniile roșii și competitorii** | ce nu vrea lângă brand | din brief | filtre |
| 7 | **Obiectivul** | notorietate · vânzări · lansare | din brief | ce creatori urcă *(vezi mai jos)* |
| 8 | **Bugetul și realismul lui** | câte vizualizări cumpără bugetul, la prețul pieței | cod | **B** + mesaj („cu 8.000 € ajungi la ~500K vizualizări”) |
| 9 | **Pregătirea pentru campanie** | are site bun, ofertă sau cod de reducere, pagină de produs, conturi sociale? | LLM din site | sfat pe ecran |
| 10 | **Povestea** | se poate spune într-o frază? 3 unghiuri de clip | LLM | conceptul de campanie |
| 11 | **Afirmații riscante** | promisiuni de sănătate, „cel mai bun”, prețuri care nu se pot dovedi | LLM (P8); codul verifică că citatul există | „de verificat” pentru brand |

**Obiectivul (7):** ponderile rămân cele din formulă. Doar la sortarea din „combinația recomandată” obiectivul
schimbă accentul: la **notorietate** contează reach-ul (1), la **vânzări** credibilitatea la reclame (5) și
implicarea (2). Dacă vrem mai mult, e sliderul de ponderi (bonus din `03`).

**Momentul din demo:** patronul pune site-ul, câteva rânduri despre firmă și produsul. Ecranul 3 îi arată fișa lui
cu cele 11 categorii, fiecare cu sursa, iar el poate corecta orice înainte de potrivire.

---

## Cum arată potrivirea pe card (ce vede juriul)

> **@tudor.glumeste · 90 🟢**
> Publicul lui e 70% 18–24 din București și Cluj, exact ținta ta. Skiturile lui fac 2,1× media,
> iar reclamele lui anterioare au mers peste media lui. Publicul lui e motivat de distracție și apartenență,
> la fel ca al tău. **Cere-i un skit, nu o reclamă la cameră.**
> ~130K vizualizări/clip (90K–170K) · 0,016 €/vizualizare · Generat cu AI

---

## Când vizualizările sau like-urile sunt ascunse

Pe Instagram, de exemplu, creatorul poate ascunde public like-urile și vizualizările. Regula noastră: **o cifră
ascunsă e „necunoscut”, nu 0 și nu „suspect”.** Altfel l-am pedepsi pe nedrept pe un creator corect.

1. **Prima variantă: creatorul își conectează contul.** Prin API-ul oficial, proprietarul contului vede statisticile
   reale (reach, vizualizări, like-uri, salvări), chiar dacă public sunt ascunse. Creatorul primește insigna
   **„Date verificate”**, iar brandurile îi văd cifrele reale. Asta îl motivează să se conecteze.
2. **Dacă nu se conectează, folosim ce se vede:** numărul și calitatea comentariilor (întrebări despre produs sau
   doar emoji), frecvența postărilor, istoricul campaniilor din platformă și tonul clipurilor.
3. **Opțional, captura de ecran cu statisticile**, trimisă de creator. O marcăm „declarat de creator”, nu „verificat”.
4. **După prima campanie prin platformă** avem cifrele reale ale clipurilor din campanie, iar fișa se completează.

**Ce face scorul când lipsesc cifrele:**
- **Implicarea (2), consecvența (4) și credibilitatea la reclame (5)** se calculează din ce avem. Dacă nu avem nimic,
  categoria apare **„necunoscut”**, iar P folosește doar partea de istoric (dacă nu are nici istoric, valoarea
  neutră 0,5, ca în `03`).
- **Urmăritorii reali (3)** se judecă doar pe evoluția urmăritorilor și pe comentarii, nu pe ER.
- **Predicția** folosește raportul obișnuit de reach al nișei (vizualizări ÷ urmăritori la creatorii cu date
  complete) și afișează un **interval mai larg, ±50% în loc de ±30%**.
- Lângă scor apare **gradul de încredere: ridicat / mediu / scăzut**, după câte categorii au date. Pe card scriem
  direct: „Like-urile sunt ascunse; scor estimat, încredere medie. Cere-i statisticile.”
- Semaforul **nu** devine roșu doar pentru că cifrele sunt ascunse. Cel mult 🟡 „date incomplete”.

**În demo:** punem în P0 un creator fictiv cu like-urile ascunse. Pe card se vede încrederea medie și intervalul mai
larg. Arată juriului că sistemul e cinstit cu ce nu știe.

## În produsul real (pentru pitch și întrebările juriului)

- **Datele creatorului:** creatorul își conectează contul (TikTok, Instagram, YouTube) prin API-urile oficiale. Fără
  scraping. Demografia publicului vine doar așa, cu acordul lui.
- **Videourile:** analiză pe imagine + transcriere audio, nu doar pe text.
- **Urmăritorii reali:** în MVP e euristică pe date fictive; în produs, pe datele oficiale + comentarii.
- **Învățare:** fiecare campanie terminată arată care potriviri au mers, deci notele și ponderile se reglează singure.
