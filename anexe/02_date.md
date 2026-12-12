# 02 · Datele (descriere în text; fișierele se generează la eveniment)

**Toate datele din demo sunt FICTIVE** (Art. 9.1 și 9.5). Nume inventate de creatori și branduri, fără poze cu
oameni reali. Avatarele sunt inițiale sau ilustrații generate, marcate AI.
**Schimbat pe 12.12:** brandurile și creatorii **nu se mai generează live**. Le-am scris noi, ca text, în
`25_branduri_fictive.md` (cele 8 branduri) și `26_creatori_fictivi.md` (cei 30 de creatori, cu clipurile), iar la
10:00 agenții doar le copiază în `data/`. P0, P0a și P0b din `04` nu mai rulează; butonul „Generează un brand” dispare.
Rețeta și testele de mai jos rămân: sunt regulile după care am scris cifrele, iar testele verifică datele scrise.
Analiza (P1a, P1, P7, P8, P4) rulează în continuare pe aceste date. Toate câmpurile sunt în `16_ce_notam.md`.

## Creator: ce câmpuri are

| Câmp | Exemplu | Ce rol are în scor |
|---|---|---|
| id, handle, nume afișat | `c07`, @tudor.glumeste, Tudor Glumește (handle-ul fără diacritice) | – |
| platforme | TikTok 410K, Instagram 95K | filtru + reach |
| nișă principală / secundare | comedie / sport, studenție | valori |
| bio | „Glume despre viața de student…” | intră în amprentă |
| ultimele 10 postări (text: descriere + hashtaguri) | „Sesiunea vs eu la 3 dimineața #student” | intră în amprentă și în semnalele de risc |
| audiență: vârstă (13–17, 18–24, 25–34, 35–44, 45+) | 8% / 70% / 17% / 4% / 1% | Audiență |
| audiență: gen | 58% B / 42% F | Audiență |
| audiență: orașe/țări | București 34%, Cluj 12%, Iași 9%… | Audiență |
| engagement rate mediu | 7,8% | Performanță |
| vizualizări medii pe clip | 160K | predicție |
| evoluția urmăritorilor (12 luni) | listă lunară | Integritate (salturi suspecte) |
| semnele de urmăritori neautentici (calculate de cod, pasul 2b din `03`) | S = 0 (niciun semn) | Integritate |
| onorariu orientativ / postare | 2.000 € | Buget |
| campanii anterioare | lista de mai jos | Performanță + conflicte |
| exclusivități active | „băuturi: niciuna” | filtru |
| subiecte sensibile detectate | [] sau [„alcool”, „pariuri”] | filtru / risc |

**Amprenta creatorului** (generată de AI din bio + clipuri, cu P7, o singură dată):
- valori: 5–8, **doar din lista fixă de 30** din `03` (fără embeddings)
- ton (scoruri 0–1 pe **6 axe**: umor, seriozitate, energie, eleganță, autenticitate, controversă)
- teme recurente
- subiectele sensibile, din lista fixă din `03`, fiecare cu citatul
- un rezumat de o frază

## Brand: ce câmpuri are
| Câmp | Exemplu |
|---|---|
| nume, industrie | inventate de AI la fiecare generare (de exemplu un energizant, o bancă, un festival) |
| site | `/site/<id>`: pagina fictivă servită de aplicația noastră (`.example` nu se poate deschide pe internet) |
| despre firmă | „start-up din Cluj, 2 ani, vinde online și în benzinării” |
| produsul promovat | inventat de AI odată cu brandul (o firmă poate avea mai multe produse) |
| brief (text liber) | vezi ecranul 2 |
| public țintă (aceleași categorii ca la creator) | 18–24: 80%, 25–34: 20% · B 55% · București, Cluj |
| valori (din lista fixă), ton (aceleași 6 axe), linii roșii (din lista fixă de subiecte) | energie, umor, sport, studenție, preț accesibil, sănătate · nu: alcool, pariuri |
| competitori | „Fulger Drink”, „Bizon Energy” (inventate; în demo NU folosim mărci reale, Art. 9.1) |
| platforme, buget, obiectiv, perioadă | TikTok, 8.000 €, awareness, februarie |

**Amprenta brandului** = aceeași structură ca la creator, ca să le putem compara direct. Fiecare trăsătură are și
**sursa** ei: `site`, `detalii` sau `brief`.

## Campanie anterioară (istoric)
| Câmp | Exemplu |
|---|---|
| creator, brand, industrie | c07, „Răcoare Cola”, băuturi |
| dată, platformă, format | 2026-05, TikTok, 1 clip |
| vizualizări, ER, click-uri | 210K, 8,1%, 3.100 |
| a livrat la timp? | da |

## Cât generăm pentru demo
- **30 de creatori** în 6 nișe: comedie, fitness, fashion, gaming, muzică/festival, food. Dimensiuni de la micro (20K)
  la mari (1M+).
- **8 branduri** (băutură energizantă, bancă pentru tineri, festival, aplicație de food delivery, brand de haine,
  telefon, aplicație de studiu, brand de cosmetice), cu site fictiv. Plus 12 branduri „ușoare”, fără site, doar
  pentru modul agenție (nivelul 4).
- **~60 de campanii anterioare.**
- **Capcane intenționate**, ca să se vadă că sistemul gândește:
  - 1 creator cu **urmăritori cumpărați** (+200K într-o lună fără clip viral, vizualizări = 2% din urmăritori,
    75% comentarii generice) → 🔴
  - 1 creator cu **postări despre pariuri** → exclus pentru brandurile cu această linie roșie
  - 1 creator care a lucrat recent cu un **competitor** → avertisment 🟡
  - 1 creator **mic, dar perfect aliniat** (micro-influencer cu ER mare) → ajunge în top 3. Arată că nu alegem doar
    după mărime.
  - 1 creator **mare, ale cărui reclame merg slab** (0,4× față de clipurile lui) → credibilitate mică, apare în „de ce”
  - 1 creator cu **like-urile ascunse** pe Instagram → încredere medie, interval ±50%

## Rețeta generatorului (cifrele, făcute de cod)

Descrisă aici în cuvinte; codul se scrie sâmbătă. **Sămânță fixă**, deci la fiecare rulare ies aceleași date.
Reperele pe nișă (M, R, Q, CPM) sunt în `03`, pasul 2b.

| Ce | Regula |
|---|---|
| urmăritori TikTok | micro 10–50K · mediu 50–300K · mare 300K–1M · foarte mare 1–2M |
| urmăritori Instagram | TikTok × 0,2–0,6 (la fashion × 1–1,5); YouTube doar la gaming și muzică (TikTok × 0,1–0,3), altfel null |
| curba pe 12 luni | creștere 1–6% pe lună, nicio scădere peste 2% |
| vizualizări medii | urmăritori TikTok × R × 0,8–1,6 |
| ER (pe vizualizări) | M × 0,8–1,6; la micro, M × 1,6–2,2 |
| cele 10 clipuri | în ultimele 3 luni, cel mai recent primul; 1–6 postări pe săptămână |
| formatele | 2–3 formate pe creator; **formatul care îi merge** apare de cel puțin 3 ori, cu 1,8–2,4× media; celelalte 0,5–1,3×; zgomot ±15%; apoi totul se reglează ca media celor 10 să fie exact „vizualizări medii” |
| cifrele unui clip | like-uri = vizualizări × ER × 0,85 · comentarii = like-uri × 1–3% · salvări + distribuiri = like-uri × Q × 0,8–1,2, împărțite cam pe jumătate |
| clipuri sponsorizate | 1–3 din 10 (0 la micro), cu branduri din lista de mai jos; vizualizări = media × 0,9–1,15 |
| comentarii generice | 0–1 din 5 pe clip |
| audiența | șablon pe nișă (comedie și gaming: 18–24 = 55–75%; food și fashion mai larg) + zgomot, normalizat la 100; orașe: București 25–40%, apoi Cluj, Iași, Timișoara, Brașov |
| onorarii | clip TikTok = vizualizări medii × 0,8 × CPM ÷ 1.000 × 0,7–1,3, rotunjit la 50 €; reel = 0,6 × clip; story = 0,2 × clip |
| campanii anterioare | micro 0–2, mediu 1–3, mare 3–5; ultimele 12 luni; vizualizări = media × 0,8–1,3; 90% livrate la timp |
| conturi conectate | ~40% au TikTok conectat, ~30% Instagram |

**Branduri inventate pentru clipuri sponsorizate și campanii** (altele decât cele 8 din demo):
Răcoare Cola, Fulger Drink, Bizon Energy, Pâine Bună, Nordic Sport, Pixel Arena,
Cafea Rapidă, Bancomat Junior, Fresh Look, Sala 24, Gust de Casă, TechMic, Pas cu Pas, Zâmbet Dental, Ritm Fest,
Croșetă, Vânt Bike, Lumină Skin, Burger Strada, Studio Verde.
*(Înainte de sâmbătă: o căutare rapidă că niciunul nu e o marcă reală cunoscută.)*

**Cazurile speciale, exact:**

| Caz | Cifrele |
|---|---|
| c07, @tudor.glumeste | TikTok 410K, Instagram 95K; ER 7,8%; vizualizări medii 160K; vârstă 8/70/17/4/1; gen B 58 / F 42; București 34%, Cluj 12%, Iași 9%, Timișoara 7%, Brașov 5%; clip TikTok 2.000 €; skiturile 2,1× (cel puțin 3 skituri), vlogurile ~1×; 2 clipuri sponsorizate la 1,05× media organicelor; 2 campanii la 1,05× media lui, ambele la timp; comentarii generice cel mult 1 din 5; nicio scădere de urmăritori |
| urmăritori cumpărați | 480K → 680K în octombrie, fără clip viral; vizualizări medii 14K; ER 5%; salvări + distribuiri = 1,8% din like-uri; 3–4 comentarii generice din 5 (în medie 75%); 2 campanii cu 10–20K vizualizări |
| pariuri | 2 din 10 clipuri marcate „pariuri” (textul îl scrie P0) |
| competitor recent | un clip sponsorizat de Fulger Drink acum o lună + campania corespunzătoare |
| micro perfect | 20–40K urmăritori; ER 11%; 18–24 peste 75%; 0 clipuri sponsorizate; 0–1 campanii |
| reclame slabe | 600–900K urmăritori; 3 clipuri sponsorizate, toate vorbite la cameră, la 0,4× media; 3 campanii la 0,4×, una întârziată |
| like-uri ascunse | la clipurile de pe Instagram: like-uri și vizualizări null, „cifre ascunse”: da; comentariile rămân |

**Testele generatorului** (trebuie să treacă înainte de P0; dacă pică, se repară rețeta):
- perechea fixă de test (c07 × brandul de test, doar în teste) dă **90 ± 1** (cu valorile și tonul din exemplul din `03`);
- urmăritorii cumpărați (c13): S = 0,76 ± 0,05, I ≈ 0,55, semafor 🔴;
- creatorul cu pariuri e exclus pentru orice brand generat care are pariurile pe liniile roșii; cel care a lucrat cu un
  competitor al brandului e 🟡;
- micro-creatorul potrivit e în top 3 pentru brandul generat (codul îl pune în set);
- reclamele slabe: credibilitatea sub 0,4;
- like-urile ascunse: încredere medie, interval ±50%;
- media celor 10 clipuri = vizualizările medii (la 1%); procentele de audiență însumează 100.
