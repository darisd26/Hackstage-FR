# OVRLAP · Build plan pentru sâmbătă, 12.12 (citește-l întâi)

Căpitanul echipei: **Daris**. Partener: **Andrei**. Lucrăm pe două laptopuri, fiecare cu Claude Code pe **Opus** ca orchestrator.
Acest folder conține doar text: pașii, ora fiecăruia și prompturile exacte. Codul se scrie mâine, de către Opus și agenții lui.

## Cum se folosește
1. Fiecare deschide **doar folderul lui** (`Daris/` sau `Andrei/`). Acolo are tot ce îi trebuie.
2. Urmează pașii în ordine. La fiecare pas: copiază promptul în Opus, așteaptă să termine, verifică „Gata când”, bifează.
3. Nu se sare peste punctele de sincronizare (mai jos). Dacă ai întârziere de peste 20 de minute, îi spui celuilalt și tăiem după regulile de la „Tăieri”.

## Surse de adevăr (Opus le citește, nu le reinventează)
- `anexe/PLAN_DEZVOLTARE.md` (produsul), `anexe/PLAN_FINAL.md` (deciziile luate), `anexe/02` (datele), `anexe/03` (scorul).
- `anexe/18`: contractul dintre motor și interfață (tipuri, evenimente, endpointuri). **Înghețat la 10:30.**
- `anexe/19`: promptul de pornire.
- `anexe/25`: cele 8 branduri ficționale. Fișierul cu cei 35 de creatori (c01–c30 ficționali, ficși; c31–c35 profiluri analizate live).
- `build-plan/*/03_design_ovrlap.md`: identitatea vizuală nouă (înlocuiește brandbook-ul vechi AMPRENTA).

## Reguli comune pentru toți agenții
- Datele creatorilor c01–c30 sunt **fixe și comise în repo**. Nu se generează nimic live pentru ei.
- Doar c31–c35 trec live prin pipeline-ul de analiză (în demo).
- Badge-urile „Date fictive pentru demo” și „Generat cu AI” sunt mereu vizibile.
- Niciun artist real, nicio persoană reală.
- Un agent = o sarcină = un set clar de fișiere. Doi agenți nu ating niciodată același fișier în paralel.

## Alegerea modelului pentru agenții de codare
| Model | Când |
|---|---|
| **Haiku** | date, mockuri, teste după o specificație clară, copiere de texte, componente simple |
| **Sonnet** | logica motorului, pipeline-ul AI, ecranele principale, integrarea, review |
| **Opus** | doar orchestratorul și, la nevoie, un singur debug greu (peste 30 de minute blocat) |

## Programul comun și punctele de sincronizare
| Ora | Ce | Cine |
|---|---|---|
| înainte de 10:00 | Repo GitHub gol creat, Andrei adăugat colaborator; VPS pregătit cu HTTPS și SSH pentru amândoi (`Daris/04_vps_si_deploy.md`) | Daris |
| 10:00 | Primul commit: `anexe/`, `build-plan/`, CLAUDE.md, `.claude/agents/` | Daris |
| **10:30** | **SYNC 1** – contractul (`anexe/18`) și schema înghețate; primul deploy verificat | amândoi |
| **12:45** | **SYNC 2** – integrare: interfața lui Andrei pe datele reale ale lui Daris | amândoi |
| **15:00** | **SYNC 3 / tăiere 1** – ce nu merge cap-coadă se scoate | Daris decide |
| **18:00** | **Demo intern** + testul premium (vezi 03_design) | amândoi |
| **20:00** | **Tăiere 2** – înghețăm funcțiile, doar buguri | Daris decide |
| 21:00 | Video demo | Daris înregistrează, Andrei rulează |
| **21:30** | Push final și predare | Daris |

## Tăieri (în ordinea asta, dacă suntem în urmă)
1. Cardul de potrivire de distribuit (9:16).
2. Radarul pe ecranul creatorului.
3. Re-analiza cu buton (rămâne doar scriptul de reset pentru c32).
4. Ecranul 6 (conceptul de campanie) devine text simplu, fără layout.
**Nu se taie niciodată:** top 5 cu scor și „de ce”, excluderea vizibilă, analiza live a lui c32, badge-urile.

## Testele de acceptare ale demo-ului
Toate testele sunt pe `brand-03` · Ecou Fest, cu valorile fixate în `anexe/25`.
- c04 apare în top 5.
- c03 apare 🟡, cu motivul „a lucrat cu Ritm Fest în ultimele 3 luni”.
- c09 e exclus, cu motivul „pariuri” și citatul din clip vizibile. Se afișează doar primul filtru care pică.
- c13 apare 🔴 în secțiunea „Semnalați 🔴”, sub top 5 (urmăritori cumpărați, I ≈ 0,55).
- Înainte de analiza live, c32 nu are scor și apare la „Profiluri live, neanalizate”.
- După analiza live, c32 urcă primul, înaintea lui c04.
- c35 rămâne 🟢 după analiză (profilul de control).
- Testul formulei: c07 dă S = 0 și I = 1,00; c13 dă S ≈ 0,76 și I ≈ 0,55 (exemplul din `anexe/03`).
