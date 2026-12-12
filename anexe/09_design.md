# 09 · Designul AMPRENTA: premium, aerisit, „știm ce facem”

Adunat pe 2026-12-09 din ce am învățat în celelalte proiecte:
- **AiAgro:** `AiAgro/aiagro-main/DESIGN.md`;
- **Blitz:** `Chromify/Blitz/REDESIGN.md`, secțiunea Motion;
- **ghidul site-urilor wow:** `Meta Ads/05_Site/GHID_SITE_URI_WOW.md`, §1, §2, §4, §8 și §9;
- **biblioteca de efecte:** `Meta Ads/05_Site/REFERINTE.md`.

Valorile exacte (culori, fonturi, colțuri) rămân în brand book (`brand/amprenta-brand.html`) și în skill-ul `/brand`
din `08_lucru_in_paralel.md`. **Aici sunt regulile de gust**, adică ce face diferența dintre „arată bine” și
„arată ca un produs”.

---

**Schițele ecranelor 3, 4 și 5** (2026-12-09): [canvasul AMPRENTA](https://claude.ai/artifact/AZLhMu8sEmzk1T8bKWpzJh).
Sunt doar schițe, cu date fictive. Sursa e păstrată în `_local/schite/`, dar sâmbătă **nu copiem nimic din ea în cod**; ecranele se scriu de la zero, la eveniment.

## 1. Direcția, într-un rând

**Precis, calm, de scenă.** Ca un reflector pe o scenă întunecată: totul e liniștit, iar lumina (lime) cade doar pe
potrivire. Contrastul: fundal noapte și un singur punct de lumină. **Evităm:** dashboardul aglomerat, gradientul
violet, sticla peste tot și animațiile de umplutură.

Juriul trebuie să simtă în 3 secunde: *„oamenii ăștia știu ce fac”*. Asta vine din **ce lipsește**: puține
elemente, aliniate perfect, cu cifre exacte.

## 2. Cele 8 reguli pe care le-am învățat deja (din proiectele noastre)

| # | Regula | De unde o știm |
|---|---|---|
| 1 | **O singură idee pe ecran.** Restul stă sub „Detalii”. Fiecare idee apare o singură dată. | feedbackul pe AiAgro mobil: „înghesuit, prea mult text, repetitiv” |
| 2 | **Fiecare efect are un motiv.** Dacă nu poți spune în 5 cuvinte ce explică, îl scoți. | Breva, „să nu pară AI slop” |
| 3 | **Bugetul de efecte:** o scenă-semnătură, 2–4 efecte de susținere, apoi doar detalii mici (apăsare, focus). | ghid §3 |
| 4 | **Cifrele în font mono, cu `tabular-nums`**, ca să nu „danseze” când se schimbă. | AiAgro (Geist Mono), la noi DM Mono |
| 5 | **Culorile au roluri fixe.** Lime = potrivire, violet = brand, semafor = doar risc. Nimic decorativ. | AiAgro, „semnificație FIXĂ” |
| 6 | **Introul e un văl, nu o poartă.** Aplicația e gata sub el, iar orice click îl sare. | Blitz `WelcomeOverlay`, Chromify |
| 7 | **Mișcarea explică ceva:** de unde vine un lucru sau ce s-a schimbat. Animăm doar `transform` și `opacity`. | ghid §9 |
| 8 | **Toate stările se desenează:** încărcare, gol, eroare, AI lent. Un ecran gol în demo e mai grav decât un bug. | ghid §8, „Stări” |

**Lista neagră (anti-slop, din AiAgro + ghid §2):** gradient violet-albastru · sfere neclare · grilă de 3 carduri
cu iconițe în cerculețe · totul centrat · aceeași animație pe fiecare secțiune · titluri vagi („Soluții inovatoare”,
„Experiența redefinită”) · emoji în interfață · etichete și coduri decorative · umbre mari · mai mult de 2 fonturi
de text (+ mono pentru cifre).

## 2b. Ce îți place ție și cum apare în AMPRENTA

Lista vine din ghidul site-urilor wow, §1 („Ce îi place lui Andrei”), adaptată la o aplicație care se arată pe scenă.

| Ce îți place | Cum apare aici |
|---|---|
| **Wow, premium și memorabil, dar al nostru** | o singură scenă-semnătură: amprentele care se suprapun. Nu o vedem la niciun concurent |
| **Lux minimalist, cu o singură idee excentrică** | interfața e liniștită; „excentric” e doar amprenta desenată din date |
| **Tranziții fără întreruperi, ca o cameră care trece prin același loc** | amprenta brandului **nu dispare** între ecrane. Din ecranul 3 se micșorează și rămâne sus pe ecranul 4, iar amprentele creatorilor vin spre ea. Se face cu View Transitions (element comun), nu cu tăieturi |
| **Interacțiuni legate de produs și o imagine de salvat și distribuit** (ca „Cine aduce vinul?”) | **cardul de potrivire:** brand × creator, cele două amprente, scorul și „de ce”-ul, exportat ca imagine 9:16 pentru story. Merge și în videoul short-form |
| **Pe telefon: centrat, aerisit, puțin text, fără idei repetate** | demo-ul e pe desktop, dar pagina de QR (wow E) și cardul de potrivire sunt gândite întâi pentru telefon, centrate |
| **Totul ține de același brand** (pagini, erori, previzualizarea linkului) | favicon, titlul tabului, imaginea de previzualizare a linkului (OG), pagina de eroare, README-ul, slide-urile și videoul: toate în aceeași lume |
| **3D, film condus de scroll, realism** | **nu în aplicație.** E un tool de lucru, iar timpul e de 12 ore. Locul lor e în **videoul de prezentare**, unde amprentele pot primi volum și lumină |
| **Mai multe lumi vizuale, alese după brand** | nu aici: rolurile culorilor sunt fixe, ca să se înțeleagă scorul. O singură lume, „scena întunecată” |

## 3. Bugetul nostru de efecte (exact acestea, nimic în plus)

| Rol | Efectul | Ce explică | Unde |
|---|---|---|---|
| **Semnătura** | **Cele două amprente se suprapun:** violet (brand) și hârtie (creator) se apropie, iar zona comună se aprinde lime. Forma fiecărei amprente e desenată din datele ei (SVG). Amprenta brandului trece fără tăietură de pe ecranul 3 pe ecranul 4 (element comun). | „potrivirea e zona comună”, adică ideea produsului | trecerea de la ecranul 3 la 4 și sus pe ecranul 5 |
| Susținere 1 | **Scorul numără 0 → 90** (900 ms, `ease-out`), cu cifre fixe | scorul se calculează, nu e scris de mână | cardul de pe shortlist, o singură dată |
| Susținere 2 | **Barele componentelor se umplu pe rând**, la 60 ms una de alta | scorul are 5 părți | cardul de pe shortlist |
| Susținere 3 | **Pașii AI-ului se bifează în timp ce lucrează:** „Citesc brief-ul → Public → Valori → Linii roșii” | AI-ul chiar face ceva; înlocuiește spinnerul | ecranul 2 → 3 |
| Susținere 4 | **Creatorul exclus se pliază cu motivul vizibil** | filtrele funcționează | sub top 5 |
| Opțional, dacă rămâne timp | **cardul de potrivire de distribuit** (imagine 9:16, vezi §2b) | parteneriatul, într-o imagine pe care brandul o trimite mai departe | butonul „Salvează cardul” pe ecranul 5 |
| Detalii | apăsare `scale(.97)` 120 ms · hover doar pe culoare, 150 ms · focus vizibil | feedback | peste tot |

**Nu facem:** loader, cursor personalizat, particule, scroll fixat (pin), 3D, sunet, insignă rotativă, text
rostogolit pe butoane. Sunt în catalogul nostru, dar aici nu explică nimic.

## 4. Mișcarea: valorile de pornire (din Blitz)

`--ease-out: cubic-bezier(0.23,1,0.32,1)` · `--ease-in-out: cubic-bezier(0.77,0,0.175,1)`

| Ce | Cum | De ce |
|---|---|---|
| Schimbarea ecranului | doar fade, 150–200 ms (excepție: 3 → 4, unde amprenta trece fără tăietură) | se repetă des; mișcarea ar părea lentă |
| Modal / panou detalii | 180 ms, opacity + scale 0.97→1; ieșire 120 ms | apare din centru |
| Apariția cardurilor din top 5 | 40 ms între carduri, 8 px în sus + fade, o singură dată | ordinea contează |
| Scenă-semnătură | 1,2–1,6 s, `cubic-bezier(.19,1,.22,1)` | momentul lent și premium al demo-ului |
| Tastatură, liste | fără animație | acțiunile de tastatură nu se animă |

Totul se reduce la `prefers-reduced-motion`: păstrăm opacitatea, scoatem mișcarea.

## 5. Ecranul pentru scenă (demo-ul e pe un proiector)

- Desenăm pentru **1440 × 900** și verificăm cu zoom de **125% și 150%**. Nimic nu se taie, nimic nu iese pe două rânduri urât.
- Textul are minimum 16 px; scorul și cifrele-cheie au **48–72 px**. Juriul le citește din spatele sălii.
- **Un singur buton lime pe ecran.** Ochiul trebuie să știe unde să se uite.
- Contrastul se verifică pe fundalul închis: `ceata #9A9CB3` doar pentru textul secundar, niciodată pentru cifre.
- Testăm diacriticele „ȘȚĂÎÂ șțăîâ” în Unbounded (titluri), pentru că unele fonturi display taie virgulele.

## 6. Texte

- Butonul spune ce se întâmplă: „Generează amprenta”, „Caută creatori”, „Fă conceptul de campanie”.
- Fiecare scor are un **„de ce” scurt**, într-o frază, cu cifre („78% din public are 18–24 de ani”).
- Cifrele sunt în format românesc: `8.000 €`, `7,8%`, `~0,016 € / vizualizare`.
- Badge-urile „Date fictive pentru demo” și „Generat cu AI” sunt mici, mono, discrete, **dar mereu vizibile**.

## 7. Referințe de deschis înainte (pentru gust, nu de copiat)

Din site-urile noastre preferate, doar ce se potrivește unei aplicații:

| Referința | Ce luăm |
|---|---|
| [Shopify Editions, iarna 2026](https://www.shopify.com/editions/winter2026) | ritm de revistă, cifre mari, liniște între blocuri |
| [Morpho](https://morphowater.com/our-water?lang=en) | titlu subțire + o parte accentuată; ritm lent pe momentul-semnătură |
| [Patike](https://www.patike.ch/shop) | filtre-pastilă cu numărul de rezultate, folosite la filtrele shortlist-ului |
| Paginile de produs Apple | o cifră mare + o explicație scurtă, una pe rând |
| Chromify și AiAgro (ale noastre) | spațiu generos, cifre aliniate, muchie fină de lumină pe un singur panou |

Propunerea mea, în afara listei tale: **Linear, Raycast**. Sunt aplicații întunecate, premium și aerisite,
exact registrul pentru un tool B2B pe scenă. Le deschidem 10 minute înainte de sâmbătă.

## 8. Uneltele de design pe care le avem deja instalate

| Unealta | La ce o folosim sâmbătă |
|---|---|
| **impeccable** (plugin instalat) | după fiecare ecran: `audit` / `critique` pentru detectorul de „AI slop” (61 de reguli), `quieter` dacă e prea încărcat, `polish` la final |
| **ui-ux-pro-max** (plugin instalat) | doar pentru o problemă precisă (de exemplu un grafic radar), nu pentru direcția generală, care e deja aleasă |
| **frontend-design** (Anthropic, în catalog, neinstalat) | opțional; impeccable pornește de la el și e mai complet |
| **skill-ul `/brand`** (îl creăm la 10:00, din `08`) | îl citește orice agent care atinge UI |

## 9. Testul premium (înainte de demo-ul intern de la 18:00 și înainte de predare)

1. Scoate logoul: ar putea fi aplicația oricui? Dacă da, lipsește semnătura (amprentele).
2. Oprește animațiile: mai arată bine? Dacă nu, problema e la compoziție, nu la mișcare.
3. O captură făcută la mijlocul unei tranziții arată intenționat?
4. Un om care n-a văzut aplicația înțelege în 5 secunde ce face ecranul?
5. Pe fiecare ecran există un singur lucru spre care se uită ochiul primul?
6. Merge la 150% zoom, pe proiector, fără nimic tăiat?
7. Încărcarea, eroarea și AI-ul lent au fiecare un ecran desenat?
